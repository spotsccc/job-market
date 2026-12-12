# Схема базы: доски вакансий API и вакансия

Вакансии собираются с досок вакансий компаний у провайдеров с открытым API: Greenhouse и
Ashby. Доска хранит расписание опроса и курсор, каждая вакансия доски — сырой элемент
со статусом разбора. Разбор создаёт из неё строку `vacancies`, которую дальше показывает сайт.
Вакансия не ссылается на источник: ссылку держит строка источника (`raw_jobs.vacancy_id`), а
вакансия знает только вид источника, `source`.
Справочники компаний, профессий и гео общие.

## ER-схема

@diagram er.mmd

Каждая вакансия доски даёт одну строку `vacancies`; ссылка идёт от `raw_jobs` к вакансии.
Вакансию и ссылку на неё пишет одна транзакция. Компания вакансии известна из доски.

## Словарь данных

Для каждой таблицы: что значит одна строка, столбцы в порядке `\d` в psql, затем ограничения и
индексы. Перечисления хранятся как `text` с CHECK, а не `enum`: новое значение не требует смены типа.

### Доски

Таблицы домена досок лежат в схеме Postgres `api_boards`; вакансия и справочники — в `public`.
В тексте таблицы домена названы без схемы.

#### `api_boards.boards`

Доска вакансий одной компании у провайдера с открытым API.

| Столбец | Тип | NULL | По умолчанию | Описание |
| --- | --- | --- | --- | --- |
| `id` **PK** | `uuid` | NOT NULL | `gen_random_uuid()` | Id строки. |
| `provider` | `text` | NOT NULL | | Провайдер API: `greenhouse`, `ashby`. При добавлении доски подставляется по домену `url`; у доски на своём домене (`careers.bunq.com`) выбирается вручную. |
| `url` | `text` | NOT NULL | | Публичный адрес доски, как в браузере: `https://boards.greenhouse.io/airbnb`, `https://jobs.ashbyhq.com/ramp`. Хранится нормализованным: нижний регистр, без завершающего `/`, без query и fragment. Адрес запроса к API строит функция провайдера, разбирая `url`. |
| `name` | `text` | NOT NULL | | Название для людей. |
| `company_id` **FK** | `uuid` | NOT NULL | | Компания доски → `companies.id`, `ON DELETE RESTRICT`. Все вакансии доски — её. |
| `enabled` | `boolean` | NOT NULL | `true` | Опрашивать ли доску. Доска с вакансиями не удаляется, а выключается. |
| `interval_minutes` | `integer` | NOT NULL | `1440` | Через сколько минут после опроса опросить снова. |
| `next_run_at` | `timestamptz` | NOT NULL | `now()` | Не раньше какого момента опрос. Планировщик сдвигает его в момент, когда берёт доску, поэтому второй запуск ту же доску не возьмёт. |
| `last_fetched_at` | `timestamptz` | NULL | | Конец последнего опроса, удачного или нет. |
| `last_success_at` | `timestamptz` | NULL | | Конец последнего удачного опроса. |
| `consecutive_failures` | `integer` | NOT NULL | `0` | Сколько опросов подряд упали; задаёт паузу до следующего опроса. |
| `last_error` | `text` | NULL | | Ошибка последнего неудачного опроса. |
| `created_at`, `updated_at` | `timestamptz` | NOT NULL | `now()` | Время создания и последнего изменения. |

| Ограничение | Условие | Смысл |
| --- | --- | --- |
| UNIQUE | `(url)` | Одна доска — одна строка. |
| CHECK | `url = lower(url) AND url !~ '[?#]' AND url !~ '/$'` | Адрес нормализован, поэтому UNIQUE ловит одну доску, записанную по-разному. |
| CHECK | `provider IN ('greenhouse', 'ashby')` | Известные провайдеры. |
| CHECK | `interval_minutes >= 15` | Чаще тика расписания опросить нельзя. |
| CHECK | `consecutive_failures >= 0` | Счётчик не отрицательный. |
| INDEX | `(next_run_at) WHERE enabled` | Поиск досок, которые пора опросить. |

#### `api_boards.raw_jobs`

Вакансия с доски, как её отдал API. Каждая строка — вакансия, классификация не нужна.

| Столбец | Тип | NULL | По умолчанию | Описание |
| --- | --- | --- | --- | --- |
| `id` **PK** | `uuid` | NOT NULL | `gen_random_uuid()` | Id строки. |
| `board_id` **FK** | `uuid` | NOT NULL | | Доска → `boards.id`, `ON DELETE RESTRICT`. |
| `external_id` | `text` | NOT NULL | | Id вакансии у провайдера. |
| `url` | `text` | NOT NULL | | Ссылка на вакансию. |
| `title` | `text` | NOT NULL | | Название как в API. |
| `locations` | `text[]` | NOT NULL | `'{}'` | Места как в API, все: `offices[]` Greenhouse, основное и `secondaryLocations` Ashby. |
| `workplace` | `text` | NULL | | `remote`, `hybrid`, `onsite`, если API отдаёт готовым (`workplaceType` Ashby). |
| `salary_min`, `salary_max` | `numeric` | NULL | | Вилка, если API отдаёт готовой (`compensation` Ashby). |
| `salary_currency` | `text` | NULL | | Код ISO 4217. |
| `salary_period` | `text` | NULL | | `hour`, `day`, `week`, `month`, `year`: как у `vacancies.salary_period`. |
| `content` | `text` | NOT NULL | | Описание в Markdown. |
| `published_at` | `timestamptz` | NOT NULL | | Первая публикация у провайдера: `first_published` Greenhouse (не `updated_at`), `publishedAt` Ashby. Идёт в `vacancies.posted_at`, в хеш не входит. |
| `expires_at` | `timestamptz` | NULL | | Срок приёма откликов, если провайдер его даёт: `application_deadline` Greenhouse. В хеш не входит. |
| `raw` | `jsonb` | NOT NULL | | Ответ API по вакансии как есть: переразбор без запроса к провайдеру. Обновляется на каждом опросе, сам повторный разбор не вызывает. |
| `content_hash` | `text` | NOT NULL | | Хеш ровно того, что получает экстрактор: название, места, описание, `workplace`, зарплата, тип занятости. Служебные поля провайдера (`updated_at` Greenhouse, `publishedAt` Ashby, трекинг в ссылках) в хеш не входят. Другой хеш — вакансия изменилась. |
| `closed_at` | `timestamptz` | NULL | | Когда вакансия закрылась: пропала из полного списка доски или API отдал её закрытой. NULL — открыта. |
| `vacancy_id` **FK** | `uuid` | NULL | | Вакансия, созданная разбором → `vacancies.id`, `ON DELETE SET NULL`: удалённая вакансия отвязывается, и строку можно разобрать заново. NULL — ещё не разобрана. |
| `status` | `text` | NOT NULL | `'pending'` | Где вакансия в разборе: `pending`, `done`, `failed`. |
| `attempts` | `integer` | NOT NULL | `0` | Сколько раз очередь доставляла разбор: `deliveryCount` последней попытки. Повторы ведёт очередь, столбец — для наглядности. |
| `processed_at` | `timestamptz` | NULL | | Когда разбор закончился, с любым итогом. |
| `last_error` | `text` | NULL | | Ошибка последнего неудачного разбора. |
| `created_at`, `updated_at` | `timestamptz` | NOT NULL | `now()` | Время записи и последнего изменения. |

| Ограничение | Условие | Смысл |
| --- | --- | --- |
| UNIQUE | `(board_id, external_id)` | Одна вакансия доски — одна строка. |
| UNIQUE | `(vacancy_id)` | У вакансии один источник; индекс служит и для JOIN от вакансии. |
| CHECK | `vacancy_id IS NULL OR status = 'done'` | Ссылка на вакансию есть только у разобранной строки. |
| CHECK | `status IN ('pending', 'done', 'failed')` | Только эти статусы. |
| CHECK | `workplace IN ('remote', 'hybrid', 'onsite')` | Известные форматы. |
| CHECK | `salary_period IN ('hour', 'day', 'week', 'month', 'year')` | Известные периоды. |
| CHECK | `(status = 'failed') = (last_error IS NOT NULL)` | Ошибка есть ровно у упавшего разбора. |
| INDEX | `(board_id) WHERE status = 'pending'` | Неразобранные строки доски: их сообщения отправляются снова при опросе. |
| INDEX | `(board_id) WHERE closed_at IS NULL` | Открытые вакансии доски: сверка при опросе. |

#### `api_boards.fetch_runs`

Один опрос одной доски с итогом. По нему дашборд считает ошибки опросов.

| Столбец | Тип | NULL | По умолчанию | Описание |
| --- | --- | --- | --- | --- |
| `id` **PK** | `uuid` | NOT NULL | `gen_random_uuid()` | Id строки. |
| `board_id` **FK** | `uuid` | NOT NULL | | Доска → `boards.id`, `ON DELETE CASCADE`. |
| `status` | `text` | NOT NULL | | `done` — доска прочитана и сверена, `failed` — сбой опроса. |
| `inserted` | `integer` | NOT NULL | `0` | Сколько новых вакансий записано. |
| `updated` | `integer` | NOT NULL | `0` | Сколько вакансий изменилось. |
| `closed` | `integer` | NOT NULL | `0` | Сколько вакансий пропало с доски. |
| `error` | `text` | NULL | | Ошибка опроса. |
| `started_at` | `timestamptz` | NOT NULL | | Начало опроса. |
| `finished_at` | `timestamptz` | NOT NULL | `now()` | Конец опроса. |

| Ограничение | Условие | Смысл |
| --- | --- | --- |
| CHECK | `status IN ('done', 'failed')` | Только эти итоги. |
| CHECK | `inserted >= 0 AND updated >= 0 AND closed >= 0` | Счётчики не отрицательные. |
| CHECK | `(status = 'failed') = (error IS NOT NULL)` | Ошибка есть ровно у неудачного опроса. |
| INDEX | `(finished_at)` | Период дашборда. |
| INDEX | `(board_id)` | История одной доски. |

### Вакансия

#### `vacancies`

Вакансия, извлечённая из строки источника. Ссылок на источники у неё нет: на неё ссылается
строка источника, а `source` говорит, в какой таблице её искать. Ссылка, дата и название
источника скопированы сюда, поэтому поиск читает только эту таблицу.

| Столбец | Тип | NULL | По умолчанию | Описание |
| --- | --- | --- | --- | --- |
| `id` **PK** | `uuid` | NOT NULL | `gen_random_uuid()` | Id строки. |
| `source` | `text` | NOT NULL | | Вид источника: `api` — строка `raw_jobs` с этим `vacancy_id`. |
| `source_url` | `text` | NOT NULL | | Ссылка на вакансию в источнике. |
| `source_name` | `text` | NOT NULL | | Название источника: доски. |
| `posted_at` | `timestamptz` | NOT NULL | | Первая публикация в источнике. |
| `expires_at` | `timestamptz` | NULL | | Срок от источника, копия из строки источника. |
| `closed_at` | `timestamptz` | NULL | | Когда вакансия закрылась. |
| `closed_reason` | `text` | NULL | | Почему закрылась: `gone` — пропала из источника, `source_closed` — источник отдал её закрытой, `expired` — прошёл `expires_at`, `manual` — закрыли руками. Есть ровно при `closed_at`. |
| `language` | `char(2)` | NOT NULL | | Язык текста объявления, ISO 639-1; определяет экстрактор. |
| `requisition_id` | `text` | NULL | | Id заявки на найм, если API его отдаёт. |
| `fingerprint` | `text` | NOT NULL | | Хеш компании, нормализованного названия и стран: поиск кандидатов в дубли. Считает код. |
| `duplicate_of_id` **FK** | `uuid` | NULL | | Дубль: та же вакансия, сохранённая раньше из другого источника → `vacancies.id`, `ON DELETE SET NULL`. Оригинал — всегда вакансия с NULL, цепочек нет: дубль ссылается прямо на оригинал. Лента показывает только строки с NULL. Дубли не сливаются: у каждого свой источник и свои поля, ошибочную пометку снимает запись NULL. |
| `title` | `text` | NOT NULL | | Название роли. |
| `occupation_id` **FK** | `text` | NOT NULL | | Профессия → `occupations.id`, `ON DELETE RESTRICT`; один лист дерева, `root` — отнести некуда. |
| `suggested_occupation` | `text` | NULL | | Профессия словами модели, если подходящего листа в дереве нет. |
| `seniorities` | `text[]` | NOT NULL | `'{}'` | `intern`, `junior`, `middle`, `senior`, `lead`, `principal`, `head`. «Middle/Senior» — два значения, стажировка — `intern`. |
| `experience_years_min` | `smallint` | NULL | | Минимум лет опыта. |
| `company` | `text` | NULL | | Компания как в тексте. |
| `company_url` | `text` | NULL | | Сайт или страница компании. |
| `company_id` **FK** | `uuid` | NULL | | Компания → `companies.id`, `ON DELETE RESTRICT`. У вакансии с доски — компания доски. |
| `hiring_party` | `text` | NOT NULL | | Кто нанимает: `employer`, `agency`, `unknown`. |
| `workplace` | `text` | NULL | | `remote`, `hybrid`, `onsite`. |
| `is_remote_from_anywhere` | `boolean` | NOT NULL | | Можно работать из любой страны. |
| `locations` | `text[]` | NOT NULL | `'{}'` | `raw` мест по порядку, включая «откуда угодно»: копия для показа. |
| `work_hours` | `text[]` | NOT NULL | `'{}'` | Объём: `full_time`, `part_time`. |
| `contract_types` | `text[]` | NOT NULL | `'{}'` | Форма отношений: `employee` — штат, `contractor` — контракт, B2B, ИП, `freelance` — проект, `temporary` — срочный найм. |
| `salary_min`, `salary_max` | `numeric` | NULL | | Базовая вилка как в источнике; одна граница может отсутствовать. |
| `salary_currency` | `text` | NULL | | Код ISO 4217. |
| `salary_period` | `text` | NULL | | `hour`, `day`, `week`, `month`, `year`. |
| `salary_gross` | `boolean` | NULL | | `true` — до налогов, `false` — на руки. |
| `salary_source` | `text` | NULL | | Откуда вилка: `provider` — из полей API, `text` — из описания. |
| `salary_month_min_usd`, `salary_month_max_usd` | `numeric` | NULL | | Вилка в USD за месяц для фильтра и сортировки. Код считает один раз при записи: период × коэффициент (час — 173, день — 21, неделя — 4,33, год — ÷ 12) × курс из `currency_rates`. |
| `salary_raw` | `text` | NULL | | Зарплата дословно. |
| `equity` | `boolean` | NULL | | Предлагают долю или опционы. |
| `languages` | `jsonb` | NOT NULL | `'[]'` | Языки: `[{code, level}]`, `code` — ISO 639-1, `level` — CEFR или `native`. |
| `relocation` | `boolean` | NULL | | Помогают с переездом. |
| `visa_sponsorship` | `boolean` | NULL | | Спонсируют визу. |
| `apply` | `jsonb` | NOT NULL | | Как откликнуться: `{urls, emails, directMessage}`. |
| `summary` | `text` | NOT NULL | | Одно-два предложения на русском о роли. |
| `responsibilities` | `text[]` | NOT NULL | `'{}'` | Обязанности пунктами. |
| `requirements` | `text[]` | NOT NULL | `'{}'` | Требования пунктами. |
| `benefits` | `text[]` | NOT NULL | `'{}'` | Условия пунктами. |
| `search_vector` | `tsvector` | NOT NULL | | Полнотекстовый поиск; строит код, см. «Поиск». |
| `created_at`, `updated_at` | `timestamptz` | NOT NULL | `now()` | Время извлечения и последнего изменения. |

Статус не хранится: открыта — `closed_at IS NULL AND (expires_at IS NULL OR expires_at > now())`.
Закрытая вакансия, которая снова появилась в источнике, получает `closed_at` и `closed_reason` NULL.
Перечисления — `text` с CHECK. Навыков в этой таблице нет: они в `vacancy_skills`.

| Ограничение | Условие | Смысл |
| --- | --- | --- |
| CHECK | `source IN ('api')` | Известные виды источников. |
| CHECK | `(closed_at IS NULL) = (closed_reason IS NULL)` | Причина есть ровно у закрытой вакансии. |
| CHECK | `closed_reason IN ('gone', 'source_closed', 'expired', 'manual')` | Известные причины. |
| CHECK | `seniorities <@ ARRAY['intern', 'junior', 'middle', 'senior', 'lead', 'principal', 'head']` | Известные грейды. |
| CHECK | `work_hours <@ ARRAY['full_time', 'part_time']`, `contract_types <@ ARRAY['employee', 'contractor', 'freelance', 'temporary']` | Известные значения занятости. |
| CHECK | `salary_period IN ('hour', 'day', 'week', 'month', 'year')`, `salary_source IN ('provider', 'text')` | Известные периоды и источники вилки. |
| CHECK | `experience_years_min BETWEEN 0 AND 30` | Больше — ошибка разбора. |
| CHECK | `jsonb_typeof(languages) = 'array'` | Языки — массив. |
| CHECK | `duplicate_of_id <> id` | Вакансия не дубль самой себя. |
| INDEX | GIN `(search_vector)` | Полнотекстовый поиск. |
| INDEX | `(posted_at) WHERE duplicate_of_id IS NULL AND closed_at IS NULL` | Лента открытых вакансий. |
| INDEX | `(salary_month_min_usd)`, `(salary_month_max_usd)` | Фильтр и сортировка по зарплате. |
| INDEX | `(fingerprint)` | Кандидаты в дубли. |
| INDEX | `(duplicate_of_id) WHERE duplicate_of_id IS NOT NULL` | Дубли оригинала: показ «ещё в источниках» и `SET NULL` при удалении оригинала. |
| INDEX | `(company_id)`, `(occupation_id)`, `(source)` | Фильтры по компании, профессии и источнику. |

#### `vacancy_skills`

Навык вакансии: как в тексте и, если узнан, ссылка на справочник.

| Столбец | Тип | NULL | По умолчанию | Описание |
| --- | --- | --- | --- | --- |
| `vacancy_id` **PK, FK** | `uuid` | NOT NULL | | Вакансия → `vacancies.id`, `ON DELETE CASCADE`. |
| `position` **PK** | `smallint` | NOT NULL | | Порядок навыка с 0. |
| `raw` | `text` | NOT NULL | | Навык словами текста. |
| `required` | `boolean` | NOT NULL | | `false` — «будет плюсом». |
| `skill_id` **FK** | `uuid` | NULL | | Навык справочника → `skills.id`, `ON DELETE SET NULL`; NULL — пока не узнан, поэтому удалённый навык снова становится неузнанным. |

| Ограничение | Условие | Смысл |
| --- | --- | --- |
| INDEX | `(skill_id) WHERE skill_id IS NOT NULL` | Вакансии с навыком и `SET NULL` при удалении навыка. |

#### Поиск

Код строит `search_vector` в той же транзакции, что пишет вакансию и `vacancy_skills`. Текст
индексируется словарями `russian` и `english` сразу.

| Вес | Что входит |
| --- | --- |
| A | Название. |
| B | Навыки (`raw`), компания. |
| C | Обязанности, требования, условия, `summary`. |
| D | Исходное описание из строки источника. |

Перед индексацией и перед запросом текст проходит одну функцию нормализации: Postgres читает
«React.js» как `react.js`, «ReactJS» как `reactjs`, а C++ и C# — как `c`. Функция добавляет `react` к
`react.js` и превращает `c++` в `cpp`, `c#` в `csharp`. Запрос — `websearch_to_tsquery`, ранжирование
по весам, при равенстве свежие выше.

#### `vacancy_locations`

Одно место вакансии, сведённое к гео-справочнику: регион, страна или город вместе со страной.
Нераспознанное место хранится только текстом.

| Столбец | Тип | NULL | По умолчанию | Описание |
| --- | --- | --- | --- | --- |
| `vacancy_id` **PK, FK** | `uuid` | NOT NULL | | Вакансия → `vacancies.id`, `ON DELETE CASCADE`. |
| `position` **PK** | `smallint` | NOT NULL | | Номер места с 0. |
| `role` | `text` | NOT NULL | | `office` — где офис, `hiring` — откуда можно работать. |
| `resolution` | `text` | NOT NULL | | `resolved`, `partial` (страна без города), `not_found`, `ambiguous`. |
| `region_code` **FK** | `text` | NULL | | Регион → `geo_regions.code`, `ON DELETE RESTRICT`. |
| `country_code` **FK** | `char(2)` | NULL | | Страна; у города — страна города → `geo_countries.code`, `ON DELETE RESTRICT`. |
| `city_id` **FK** | `integer` | NULL | | Город; `(city_id, country_code)` → `geo_cities (id, country_code)`, `ON DELETE RESTRICT`. |
| `raw` | `text` | NOT NULL | | Место словами текста: «Berlin (hybrid)». |

| Ограничение | Условие | Смысл |
| --- | --- | --- |
| CHECK | `region_code IS NULL OR (country_code IS NULL AND city_id IS NULL)` | Регион исключает страну и город. |
| CHECK | `city_id IS NULL OR country_code IS NOT NULL` | У города есть страна. |
| CHECK | `(resolution IN ('not_found', 'ambiguous')) = (ссылок нет)` | У нераспознанного места нет ссылок. |
| CHECK | `raw <> ''` | Текст места не пустой. |
| INDEX | `(country_code) WHERE country_code IS NOT NULL`, `(region_code) WHERE region_code IS NOT NULL`, `(city_id) WHERE city_id IS NOT NULL` | Фильтр вакансий по стране, региону и городу и проверка ссылок при удалении из гео-справочника. |

Города и регионы справочника архивируются, а не удаляются, поэтому ссылки на `geo_*` — `RESTRICT`.

### Справочники

#### `companies` и `company_keys`

Компания-работодатель и признаки, по которым к ней относят вакансии.

| Столбец | Тип | NULL | По умолчанию | Описание |
| --- | --- | --- | --- | --- |
| `companies.id` **PK** | `uuid` | NOT NULL | `gen_random_uuid()` | Id компании. |
| `companies.name` | `text` | NOT NULL | | Название для людей; CHECK `<> ''`. |
| `company_keys.kind` **PK** | `text` | NOT NULL | | Вид ключа: `domain`, `linkedin`, `name`. |
| `company_keys.value` **PK** | `text` | NOT NULL | | Значение ключа в нормальной форме. |
| `company_keys.company_id` **FK** | `uuid` | NOT NULL | | Компания → `companies.id`, `ON DELETE RESTRICT`. |
| `created_at` (обе), `updated_at` (`companies`) | `timestamptz` | NOT NULL | `now()` | Время создания и изменения. |

#### `skills`

Справочник навыков. Минимальный: алиасов пока нет.

| Столбец | Тип | NULL | По умолчанию | Описание |
| --- | --- | --- | --- | --- |
| `id` **PK** | `uuid` | NOT NULL | `gen_random_uuid()` | Id навыка. |
| `slug` | `text` | NOT NULL | | Ключ: `react`, `postgresql`. UNIQUE. |
| `name` | `text` | NOT NULL | | Название для людей: «React». |

#### `currency_rates`

Курс валюты к доллару на день: нужен только для `salary_month_*_usd`.

| Столбец | Тип | NULL | По умолчанию | Описание |
| --- | --- | --- | --- | --- |
| `date` **PK** | `date` | NOT NULL | | День курса. |
| `currency` **PK** | `text` | NOT NULL | | Код ISO 4217. |
| `usd_rate` | `numeric` | NOT NULL | | Сколько USD за единицу валюты. |

| Ограничение | Условие | Смысл |
| --- | --- | --- |
| CHECK | `currency ~ '^[A-Z]{3}$'` | Код ISO 4217. |
| CHECK | `usd_rate > 0` | Курс положительный. |

#### `occupations`

Узел дерева профессий: домен, направление или конкретная профессия. Корень один — `root`.

| Столбец | Тип | NULL | По умолчанию | Описание |
| --- | --- | --- | --- | --- |
| `id` **PK** | `text` | NOT NULL | | Slug узла: `frontend`; CHECK `^[a-z][a-z0-9_]*$`. |
| `parent_id` **FK** | `text` | NULL | | Родитель → `occupations.id`, `ON DELETE RESTRICT`: узлы архивируются, а не удаляются. NULL только у `root`. |
| `name` | `text` | NOT NULL | | Название для карточки. |
| `description` | `text` | NOT NULL | | Определение узла для модели, часть промпта. |
| `archived_at` | `timestamptz` | NULL | | Когда узел архивирован. |
| `created_at`, `updated_at` | `timestamptz` | NOT NULL | `now()` | Время создания и изменения. |

| Ограничение | Условие | Смысл |
| --- | --- | --- |
| CHECK | `id ~ '^[a-z][a-z0-9_]*$'` | Slug узла. |
| CHECK | `(parent_id IS NULL) = (id = 'root')` | Корень один, и это `root`. |
| INDEX | `(parent_id) WHERE parent_id IS NOT NULL` | Дети узла и проверка ссылки при удалении. |

Узел `root` (`name` и `description` — «отнести некуда») есть в базе всегда: `vacancies.occupation_id` NOT NULL, и без корня вакансию не записать.

#### `geo_*`

Гео-справочник из GeoNames и ручных правок.

| Таблица | Ключ | Столбцы | Что хранит |
| --- | --- | --- | --- |
| `geo_countries` | `code char(2)` | `iso3`, `geoname_id`, `continent`, `name_en`, `name_ru`, `population` | страна |
| `geo_regions` | `code text` | `name_en`, `name_ru`, `description`, `archived_at` | регион из нескольких стран: «ЕС» |
| `geo_region_countries` | `(region_code, country_code)` | — | состав региона |
| `geo_cities` | `id integer` | `country_code`, `admin1_code`, `name`, `name_en`, `name_ru`, `lat`, `lng`, `population`, `timezone`, `archived_at` | город |
| `geo_aliases` | `id integer` | `normalized`, `alias`, `lang`, `source`, ровно один из `country_code`, `region_code`, `city_id` | написание места, по которому его узнают |
