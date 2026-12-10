import {
  ActionIcon,
  Anchor,
  Badge,
  Box,
  Button,
  Card,
  Checkbox,
  Divider,
  Drawer,
  EmptyState,
  Grid,
  Group,
  Highlight,
  MultiSelect,
  NumberInput,
  Pagination,
  Pill,
  Radio,
  SegmentedControl,
  Select,
  Stack,
  Switch,
  Text,
  TextInput,
  Title,
  Tooltip,
  TreeSelect,
} from '@mantine/core';
import { useState, type ReactNode } from 'react';

import {
  COMPANIES,
  CONTRACTS,
  EXPERIENCE,
  EXTRAS,
  GRADES,
  LANGUAGES,
  LEVELS,
  OCCUPATIONS,
  PLACES,
  POSTED,
  SALARY_PRESETS,
  SCOPES,
  SKILLS,
  SORTS,
  VACANCIES,
  WORK_HOURS,
  WORKPLACES,
  type Option,
  type Vacancy,
} from './data.ts';

export type Filters = {
  q: string;
  scope: string;
  occupations: string[];
  skills: string[];
  skillsMatch: string;
  grades: string[];
  workplaces: string[];
  anywhere: boolean;
  places: string[];
  salaryFrom: number | string;
  salaryOnly: boolean;
  experience: string;
  workHours: string[];
  contracts: string[];
  language: string | null;
  level: string | null;
  companies: string[];
  posted: string;
  extras: string[];
  sort: string;
};

export const INITIAL: Filters = {
  q: 'react typescript',
  scope: 'all',
  occupations: ['frontend', 'fullstack'],
  skills: [],
  skillsMatch: 'all',
  grades: ['middle', 'senior'],
  workplaces: ['remote', 'hybrid'],
  anywhere: false,
  places: [],
  salaryFrom: 4000,
  salaryOnly: false,
  experience: 'any',
  workHours: [],
  contracts: [],
  language: 'en',
  level: 'B2',
  companies: [],
  posted: 'all',
  extras: ['no_agency'],
  sort: 'relevance',
};

export const EMPTY: Filters = {
  ...INITIAL,
  q: '',
  occupations: [],
  grades: [],
  workplaces: [],
  salaryFrom: '',
  language: null,
  level: null,
  extras: [],
  sort: 'date',
};

export const NOTHING_FOUND: Filters = {
  ...INITIAL,
  grades: ['principal'],
  salaryFrom: 12000,
  salaryOnly: true,
  posted: '1',
};

const TOTAL = 1240;
const NOTHING_FOUND_SALARY = 12000;

function SearchIcon(): ReactNode {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function BookmarkIcon(): ReactNode {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 3h12v18l-6-4-6 4z" />
    </svg>
  );
}

function BellIcon(): ReactNode {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  );
}

function labelOf(options: readonly Option[], value: string): string {
  return options.find((option) => option.value === value)?.label ?? value;
}

function placeLabel(value: string): string {
  const item = PLACES.flatMap((group) => group.items).find((place) => place.value === value);
  return item?.label.split(' · ')[0] ?? value;
}

function occupationLabel(value: string): string {
  const node = OCCUPATIONS.flatMap((root) => [root, ...root.children]).find(
    (item) => item.value === value,
  );
  return node?.label.replace(/ \(.*\)$/, '') ?? value;
}

function CountLabel({ label, count }: { label: string; count: number }): ReactNode {
  return (
    <Group gap={6} wrap="nowrap">
      <Text size="sm">{label}</Text>
      <Text size="xs" c="dimmed">
        {count.toLocaleString('ru')}
      </Text>
    </Group>
  );
}

function FilterSection({ title, children }: { title: string; children: ReactNode }): ReactNode {
  return (
    <Stack gap="xs">
      <Text fw={600} size="sm">
        {title}
      </Text>
      {children}
    </Stack>
  );
}

function CheckboxList({
  options,
  value,
  onChange,
}: {
  options: readonly Option[];
  value: string[];
  onChange: (value: string[]) => void;
}): ReactNode {
  return (
    <Checkbox.Group value={value} onChange={onChange}>
      <Stack gap={8}>
        {options.map((option) => (
          <Checkbox
            key={option.value}
            value={option.value}
            disabled={option.count === 0}
            label={<CountLabel label={option.label} count={option.count} />}
          />
        ))}
      </Stack>
    </Checkbox.Group>
  );
}

function RadioList({
  options,
  value,
  onChange,
}: {
  options: readonly Option[];
  value: string;
  onChange: (value: string) => void;
}): ReactNode {
  return (
    <Radio.Group value={value} onChange={onChange}>
      <Stack gap={8}>
        {options.map((option) => (
          <Radio
            key={option.value}
            value={option.value}
            label={<CountLabel label={option.label} count={option.count} />}
          />
        ))}
      </Stack>
    </Radio.Group>
  );
}

type Setter = <K extends keyof Filters>(key: K, value: Filters[K]) => void;

function FiltersPanel({ filters, set }: { filters: Filters; set: Setter }): ReactNode {
  return (
    <Stack gap="lg">
      <FilterSection title="Профессия">
        <TreeSelect
          mode="checkbox"
          data={OCCUPATIONS}
          value={filters.occupations}
          onChange={(value) => set('occupations', value)}
          placeholder="Например, Frontend"
          searchable
          clearable
          defaultExpandAll
          aria-label="Профессия"
        />
      </FilterSection>

      <FilterSection title="Навыки">
        <MultiSelect
          data={SKILLS.map((skill) => ({ value: skill.value, label: skill.label }))}
          value={filters.skills}
          onChange={(value) => set('skills', value)}
          renderOption={({ option }) => (
            <CountLabel label={option.label} count={labelCount(SKILLS, option.value)} />
          )}
          placeholder="React, Kafka…"
          searchable
          clearable
          aria-label="Навыки"
        />
        <SegmentedControl
          size="xs"
          fullWidth
          value={filters.skillsMatch}
          onChange={(value) => set('skillsMatch', value)}
          data={[
            { value: 'all', label: 'Все выбранные' },
            { value: 'any', label: 'Любой из них' },
          ]}
        />
      </FilterSection>

      <FilterSection title="Грейд">
        <CheckboxList options={GRADES} value={filters.grades} onChange={(value) => set('grades', value)} />
      </FilterSection>

      <FilterSection title="Формат работы">
        <CheckboxList
          options={WORKPLACES}
          value={filters.workplaces}
          onChange={(value) => set('workplaces', value)}
        />
        <Switch
          checked={filters.anywhere}
          onChange={(event) => set('anywhere', event.currentTarget.checked)}
          label={<CountLabel label="Удалённо из любой страны" count={318} />}
        />
      </FilterSection>

      <FilterSection title="Где">
        <MultiSelect
          data={PLACES}
          value={filters.places}
          onChange={(value) => set('places', value)}
          placeholder="Страна, регион или город"
          searchable
          clearable
          aria-label="Где"
        />
      </FilterSection>

      <FilterSection title="Зарплата в месяц">
        <Radio.Group value={String(filters.salaryFrom)} onChange={(value) => set('salaryFrom', Number(value))}>
          <Stack gap={8}>
            {SALARY_PRESETS.map((preset) => (
              <Radio
                key={preset.value}
                value={preset.value}
                label={<CountLabel label={preset.label} count={preset.count} />}
              />
            ))}
          </Stack>
        </Radio.Group>
        <NumberInput
          value={filters.salaryFrom}
          onChange={(value) => set('salaryFrom', value)}
          placeholder="Своя сумма"
          prefix="от "
          suffix=" $"
          thousandSeparator=" "
          min={0}
          step={500}
          aria-label="Зарплата от, долларов в месяц"
        />
        <Checkbox
          checked={filters.salaryOnly}
          onChange={(event) => set('salaryOnly', event.currentTarget.checked)}
          label={<CountLabel label="Только с указанной зарплатой" count={702} />}
        />
      </FilterSection>

      <FilterSection title="Мой опыт">
        <RadioList options={EXPERIENCE} value={filters.experience} onChange={(value) => set('experience', value)} />
      </FilterSection>

      <FilterSection title="Занятость">
        <CheckboxList options={WORK_HOURS} value={filters.workHours} onChange={(value) => set('workHours', value)} />
      </FilterSection>

      <FilterSection title="Форма найма">
        <CheckboxList options={CONTRACTS} value={filters.contracts} onChange={(value) => set('contracts', value)} />
      </FilterSection>

      <FilterSection title="Мой уровень языка">
        <Group gap="xs" grow>
          <Select
            data={LANGUAGES}
            value={filters.language}
            onChange={(value) => set('language', value)}
            placeholder="Язык"
            clearable
            aria-label="Язык"
          />
          <Select
            data={LEVELS}
            value={filters.level}
            onChange={(value) => set('level', value)}
            placeholder="Уровень"
            aria-label="Уровень"
          />
        </Group>
      </FilterSection>

      <FilterSection title="Компания">
        <MultiSelect
          data={COMPANIES.map((company) => ({ value: company.value, label: company.label }))}
          value={filters.companies}
          onChange={(value) => set('companies', value)}
          renderOption={({ option }) => (
            <CountLabel label={option.label} count={labelCount(COMPANIES, option.value)} />
          )}
          placeholder="Название компании"
          searchable
          clearable
          aria-label="Компания"
        />
      </FilterSection>

      <FilterSection title="Опубликована">
        <RadioList options={POSTED} value={filters.posted} onChange={(value) => set('posted', value)} />
      </FilterSection>

      <FilterSection title="Дополнительно">
        <CheckboxList options={EXTRAS} value={filters.extras} onChange={(value) => set('extras', value)} />
      </FilterSection>
    </Stack>
  );
}

function labelCount(options: readonly Option[], value: string): number {
  return options.find((option) => option.value === value)?.count ?? 0;
}

type ActiveFilter = { key: string; label: string; clear: () => void };

function activeFilters(filters: Filters, set: Setter): ActiveFilter[] {
  const fromList = <K extends keyof Filters>(
    key: K,
    values: string[],
    title: string,
    label: (value: string) => string,
  ): ActiveFilter[] =>
    values.map((value) => ({
      key: `${String(key)}:${value}`,
      label: `${title}: ${label(value)}`,
      clear: () => set(key, values.filter((item) => item !== value) as Filters[K]),
    }));

  const result: ActiveFilter[] = [
    ...fromList('occupations', filters.occupations, 'Профессия', occupationLabel),
    ...fromList('skills', filters.skills, 'Навык', (value) => labelOf(SKILLS, value)),
    ...fromList('grades', filters.grades, 'Грейд', (value) => labelOf(GRADES, value)),
    ...fromList('workplaces', filters.workplaces, 'Формат', (value) => labelOf(WORKPLACES, value)),
    ...fromList('places', filters.places, 'Где', placeLabel),
    ...fromList('workHours', filters.workHours, 'Занятость', (value) => labelOf(WORK_HOURS, value)),
    ...fromList('contracts', filters.contracts, 'Найм', (value) => labelOf(CONTRACTS, value)),
    ...fromList('companies', filters.companies, 'Компания', (value) => labelOf(COMPANIES, value)),
    ...fromList('extras', filters.extras, 'Ещё', (value) => labelOf(EXTRAS, value)),
  ];
  if (filters.anywhere) {
    result.push({ key: 'anywhere', label: 'Удалённо из любой страны', clear: () => set('anywhere', false) });
  }
  if (filters.salaryFrom !== '' && Number(filters.salaryFrom) > 0) {
    result.push({
      key: 'salary',
      label: `Зарплата: от ${Number(filters.salaryFrom).toLocaleString('ru')} $`,
      clear: () => set('salaryFrom', ''),
    });
  }
  if (filters.salaryOnly) {
    result.push({ key: 'salaryOnly', label: 'Только с зарплатой', clear: () => set('salaryOnly', false) });
  }
  if (filters.experience !== 'any') {
    result.push({
      key: 'experience',
      label: `Мой опыт: ${labelOf(EXPERIENCE, filters.experience)}`,
      clear: () => set('experience', 'any'),
    });
  }
  if (filters.language !== null) {
    result.push({
      key: 'language',
      label: `${labelOf(LANGUAGES.map((item) => ({ ...item, count: 0 })), filters.language)}: до ${filters.level ?? 'C2'}`,
      clear: () => {
        set('language', null);
        set('level', null);
      },
    });
  }
  if (filters.posted !== 'all') {
    result.push({ key: 'posted', label: labelOf(POSTED, filters.posted), clear: () => set('posted', 'all') });
  }
  return result;
}

function ActiveFilters({ filters, set, reset }: { filters: Filters; set: Setter; reset: () => void }): ReactNode {
  const items = activeFilters(filters, set);
  if (items.length === 0) return null;
  return (
    <Group gap="xs">
      {items.map((item) => (
        <Pill key={item.key} withRemoveButton onRemove={item.clear} size="md">
          {item.label}
        </Pill>
      ))}
      <Button variant="subtle" size="compact-sm" onClick={reset}>
        Сбросить всё
      </Button>
    </Group>
  );
}

function SearchBar({
  filters,
  set,
  compact,
}: {
  filters: Filters;
  set: Setter;
  compact: boolean;
}): ReactNode {
  const [draft, setDraft] = useState(filters.q);
  const input = (
    <TextInput
      flex={1}
      size="md"
      leftSection={<SearchIcon />}
      placeholder="Должность, навык или компания"
      value={draft}
      onChange={(event) => setDraft(event.currentTarget.value)}
      onKeyDown={(event) => {
        if (event.key === 'Enter') set('q', draft);
      }}
      aria-label="Поиск вакансий"
    />
  );
  const scope = (
    <Select
      size="md"
      w={compact ? undefined : 170}
      flex={compact ? 1 : undefined}
      data={SCOPES}
      value={filters.scope}
      onChange={(value) => set('scope', value ?? 'all')}
      allowDeselect={false}
      aria-label="Где искать"
    />
  );
  const submit = (
    <Button size="md" onClick={() => set('q', draft)}>
      Найти
    </Button>
  );
  return (
    <Stack gap={6}>
      {compact ? (
        <Stack gap="xs">
          {input}
          <Group gap="xs" wrap="nowrap">
            {scope}
            {submit}
          </Group>
        </Stack>
      ) : (
        <Group gap="xs" wrap="nowrap" align="flex-start">
          {input}
          {scope}
          {submit}
        </Group>
      )}
      <Text size="xs" c="dimmed">
        "точная фраза" · -исключить · react or vue
      </Text>
    </Stack>
  );
}

function highlightTerms(filters: Filters): string[] {
  return filters.q
    .split(/\s+/)
    .filter((word) => word.length > 1 && !word.startsWith('-'))
    .map((word) => word.replaceAll('"', ''));
}

function VacancyCard({ vacancy, terms }: { vacancy: Vacancy; terms: string[] }): ReactNode {
  return (
    <Card withBorder padding="lg" radius="md">
      <Stack gap="sm">
        <Group justify="space-between" align="flex-start" wrap="nowrap">
          <Stack gap={4}>
            <Anchor href="#" fw={600} fz="lg" underline="hover">
              <Highlight highlight={terms} component="span" inherit>
                {vacancy.title}
              </Highlight>
            </Anchor>
            {vacancy.salary === undefined ? (
              <Text c="dimmed" size="sm">
                Зарплата не указана
              </Text>
            ) : (
              <Group gap="xs">
                <Text fw={600}>{vacancy.salary}</Text>
                {vacancy.salaryUsd === undefined ? null : (
                  <Text size="sm" c="dimmed">
                    {vacancy.salaryUsd}
                  </Text>
                )}
                {vacancy.salaryNote === undefined ? null : (
                  <Text size="xs" c="dimmed">
                    {vacancy.salaryNote}
                  </Text>
                )}
              </Group>
            )}
          </Stack>
          <Tooltip label="В избранное">
            <ActionIcon variant="subtle" color="gray" aria-label="В избранное">
              <BookmarkIcon />
            </ActionIcon>
          </Tooltip>
        </Group>

        <Stack gap={2}>
          <Group gap="xs">
            <Anchor href="#" size="sm" c="inherit" fw={500}>
              {vacancy.company}
            </Anchor>
            {vacancy.agency === true ? (
              <Badge size="xs" variant="outline" color="gray" tt="none">
                агентство
              </Badge>
            ) : null}
          </Group>
          <Text size="sm" c="dimmed">
            {vacancy.workplace} · {vacancy.places}
          </Text>
        </Stack>

        <Group gap={6}>
          {vacancy.grades.map((grade) => (
            <Badge key={grade} variant="light" tt="none">
              {grade}
            </Badge>
          ))}
          {vacancy.terms.map((term) => (
            <Badge key={term} variant="light" color="gray" tt="none">
              {term}
            </Badge>
          ))}
          {vacancy.flags.map((flag) => (
            <Badge key={flag} variant="light" color="teal" tt="none">
              {flag}
            </Badge>
          ))}
        </Group>

        <Text size="sm" lineClamp={2}>
          {vacancy.summary}
        </Text>

        <Group gap={6}>
          {vacancy.skills.map((skill) => (
            <Badge
              key={skill}
              size="sm"
              radius="sm"
              variant={vacancy.matchedSkills.includes(skill) ? 'filled' : 'default'}
              tt="none"
            >
              {skill}
            </Badge>
          ))}
        </Group>

        <Group justify="space-between">
          <Tooltip label={vacancy.postedExact}>
            <Text size="xs" c="dimmed">
              {vacancy.posted} · {vacancy.source}
            </Text>
          </Tooltip>
          <Group gap="xs">
            <Button variant="default" size="xs">
              Подробнее
            </Button>
            <Button size="xs" component="a" href="#">
              Откликнуться
            </Button>
          </Group>
        </Group>
      </Stack>
    </Card>
  );
}

function NothingFound({ set }: { set: Setter }): ReactNode {
  return (
    <Card withBorder padding="xl" radius="md">
      <EmptyState
        title="По этим условиям вакансий нет"
        description="Чаще всего мешает один фильтр. Снимите его, и вакансии появятся:"
      >
        <Stack gap="xs" align="center">
          <Button variant="light" onClick={() => set('posted', 'all')}>
            Убрать «За сутки» — 9 вакансий
          </Button>
          <Button variant="light" onClick={() => set('salaryFrom', 6000)}>
            Зарплата от 6 000 $ вместо {NOTHING_FOUND_SALARY.toLocaleString('ru')} $ — 4 вакансии
          </Button>
          <Button variant="light" onClick={() => set('grades', ['senior', 'lead', 'principal'])}>
            Добавить грейды Senior и Lead — 3 вакансии
          </Button>
        </Stack>
      </EmptyState>
    </Card>
  );
}

function ResultsHeader({
  filters,
  set,
  total,
  compact,
  onOpenFilters,
  activeCount,
}: {
  filters: Filters;
  set: Setter;
  total: number;
  compact: boolean;
  onOpenFilters: () => void;
  activeCount: number;
}): ReactNode {
  const sort = (
    <Select
      size="sm"
      w={compact ? undefined : 230}
      flex={compact ? 1 : undefined}
      data={filters.q === '' ? SORTS.filter((item) => item.value !== 'relevance') : SORTS}
      value={filters.q === '' && filters.sort === 'relevance' ? 'date' : filters.sort}
      onChange={(value) => set('sort', value ?? 'date')}
      allowDeselect={false}
      aria-label="Сортировка"
    />
  );
  if (compact) {
    return (
      <Stack gap="xs">
        <Group gap="xs" wrap="nowrap">
          <Button variant="default" onClick={onOpenFilters}>
            Фильтры{activeCount > 0 ? ` · ${activeCount}` : ''}
          </Button>
          {sort}
        </Group>
        <Text fw={600}>Найдено {total.toLocaleString('ru')} вакансий</Text>
      </Stack>
    );
  }
  return (
    <Group justify="space-between">
      <Group gap="md">
        <Title order={2} size="h3">
          Найдено {total.toLocaleString('ru')} вакансий
        </Title>
        <Button variant="light" size="xs" leftSection={<BellIcon />}>
          Подписаться на поиск
        </Button>
      </Group>
      {sort}
    </Group>
  );
}

export function SearchPage({
  initial,
  compact,
}: {
  initial: Filters;
  compact: boolean;
}): ReactNode {
  const [filters, setFilters] = useState(initial);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const set: Setter = (key, value) => setFilters((current) => ({ ...current, [key]: value }));
  const nothingFound =
    Number(filters.salaryFrom) >= NOTHING_FOUND_SALARY && filters.posted === '1';
  const total = nothingFound ? 0 : filters === initial ? TOTAL : 1240 - activeFilters(filters, set).length * 97;
  const activeCount = activeFilters(filters, set).length;
  const terms = highlightTerms(filters);
  const vacancies = filters.extras.includes('no_agency')
    ? VACANCIES.filter((vacancy) => vacancy.agency !== true)
    : VACANCIES;
  const reset = (): void => setFilters({ ...EMPTY, q: filters.q, scope: filters.scope });

  const results = (
    <Stack gap="md">
      <ResultsHeader
        filters={filters}
        set={set}
        total={total}
        compact={compact}
        onOpenFilters={() => setDrawerOpen(true)}
        activeCount={activeCount}
      />
      {compact ? null : <ActiveFilters filters={filters} set={set} reset={reset} />}
      {nothingFound ? (
        <NothingFound set={set} />
      ) : (
        <>
          {vacancies.map((vacancy) => (
            <VacancyCard key={vacancy.id} vacancy={vacancy} terms={terms} />
          ))}
          <Group justify="center" py="md">
            <Pagination total={62} defaultValue={1} siblings={compact ? 0 : 1} size={compact ? 'sm' : 'md'} />
          </Group>
        </>
      )}
    </Stack>
  );

  if (compact) {
    return (
      <Stack gap="md" p="md">
        <Title order={1} size="h3">
          Вакансии
        </Title>
        <SearchBar filters={filters} set={set} compact />
        {results}
        <Drawer
          opened={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          title="Фильтры"
          position="bottom"
          size="90%"
        >
          <Stack gap="md" pb="xl">
            <ActiveFilters filters={filters} set={set} reset={reset} />
            <FiltersPanel filters={filters} set={set} />
            <Box pos="sticky" bottom={0} bg="var(--mantine-color-body)" py="sm">
              <Button fullWidth size="md" onClick={() => setDrawerOpen(false)}>
                Показать {total.toLocaleString('ru')} вакансий
              </Button>
            </Box>
          </Stack>
        </Drawer>
      </Stack>
    );
  }

  return (
    <Stack gap="lg" p="xl">
      <Title order={1} size="h2">
        Вакансии
      </Title>
      <SearchBar filters={filters} set={set} compact={false} />
      <Divider />
      <Grid gutter="xl">
        <Grid.Col span={3}>
          <FiltersPanel filters={filters} set={set} />
        </Grid.Col>
        <Grid.Col span={9}>{results}</Grid.Col>
      </Grid>
    </Stack>
  );
}
