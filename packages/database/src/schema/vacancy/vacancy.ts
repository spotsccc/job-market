import { sql } from 'drizzle-orm';
import {
  boolean,
  char,
  check,
  index,
  jsonb,
  numeric,
  smallint,
  snakeCase,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import type { AnyPgColumn } from 'drizzle-orm/pg-core';

import {
  CONTRACT_TYPES,
  HIRING_PARTIES,
  SALARY_PERIODS,
  SALARY_SOURCES,
  SENIORITIES,
  VACANCY_CLOSED_REASONS,
  VACANCY_SOURCES,
  WORK_HOURS,
  WORKPLACES,
} from '../../values.ts';
import type { VacancyApply, VacancyLanguage } from '../../values.ts';
import { sqlTextList } from '../columns/sql-text-list.ts';
import { tsvector } from '../columns/tsvector.ts';
import { companies } from '../company/company.ts';
import { occupations } from '../occupation/occupation.ts';

const emptyTextArray = sql`'{}'::text[]`;

export const vacancies = snakeCase.table(
  'vacancies',
  {
    id: uuid().primaryKey().defaultRandom(),
    source: text({ enum: VACANCY_SOURCES }).notNull(),
    sourceUrl: text().notNull(),
    sourceName: text().notNull(),
    postedAt: timestamp({ withTimezone: true }).notNull(),
    expiresAt: timestamp({ withTimezone: true }),
    closedAt: timestamp({ withTimezone: true }),
    closedReason: text({ enum: VACANCY_CLOSED_REASONS }),
    language: char({ length: 2 }).notNull(),
    requisitionId: text(),
    fingerprint: text().notNull(),
    duplicateOfId: uuid().references((): AnyPgColumn => vacancies.id, {
      onDelete: 'set null',
    }),
    title: text().notNull(),
    occupationId: text()
      .notNull()
      .references(() => occupations.id, { onDelete: 'restrict' }),
    suggestedOccupation: text(),
    seniorities: text({ enum: SENIORITIES })
      .array()
      .notNull()
      .default(emptyTextArray),
    experienceYearsMin: smallint(),
    company: text(),
    companyUrl: text(),
    companyId: uuid().references(() => companies.id, {
      onDelete: 'restrict',
    }),
    hiringParty: text({ enum: HIRING_PARTIES }).notNull(),
    workplace: text({ enum: WORKPLACES }),
    isRemoteFromAnywhere: boolean().notNull(),
    locations: text().array().notNull().default(emptyTextArray),
    workHours: text({ enum: WORK_HOURS })
      .array()
      .notNull()
      .default(emptyTextArray),
    contractTypes: text({ enum: CONTRACT_TYPES })
      .array()
      .notNull()
      .default(emptyTextArray),
    salaryMin: numeric({ mode: 'number' }),
    salaryMax: numeric({ mode: 'number' }),
    salaryCurrency: text(),
    salaryPeriod: text({ enum: SALARY_PERIODS }),
    salaryGross: boolean(),
    salarySource: text({ enum: SALARY_SOURCES }),
    salaryMonthMinUsd: numeric({ mode: 'number' }),
    salaryMonthMaxUsd: numeric({ mode: 'number' }),
    salaryRaw: text(),
    equity: boolean(),
    languages: jsonb()
      .$type<readonly VacancyLanguage[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    relocation: boolean(),
    visaSponsorship: boolean(),
    apply: jsonb().$type<VacancyApply>().notNull(),
    summary: text().notNull(),
    responsibilities: text().array().notNull().default(emptyTextArray),
    requirements: text().array().notNull().default(emptyTextArray),
    benefits: text().array().notNull().default(emptyTextArray),
    searchVector: tsvector().notNull(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    check(
      'vacancies_source_check',
      sql`"source" IN (${sqlTextList(VACANCY_SOURCES)})`,
    ),
    check(
      'vacancies_closed_reason_presence_check',
      sql`("closed_at" IS NULL) = ("closed_reason" IS NULL)`,
    ),
    check(
      'vacancies_closed_reason_check',
      sql`"closed_reason" IN (${sqlTextList(VACANCY_CLOSED_REASONS)})`,
    ),
    check(
      'vacancies_seniorities_check',
      sql`"seniorities" <@ ARRAY[${sqlTextList(SENIORITIES)}]`,
    ),
    check(
      'vacancies_hiring_party_check',
      sql`"hiring_party" IN (${sqlTextList(HIRING_PARTIES)})`,
    ),
    check(
      'vacancies_workplace_check',
      sql`"workplace" IN (${sqlTextList(WORKPLACES)})`,
    ),
    check(
      'vacancies_work_hours_check',
      sql`"work_hours" <@ ARRAY[${sqlTextList(WORK_HOURS)}]`,
    ),
    check(
      'vacancies_contract_types_check',
      sql`"contract_types" <@ ARRAY[${sqlTextList(CONTRACT_TYPES)}]`,
    ),
    check(
      'vacancies_salary_period_check',
      sql`"salary_period" IN (${sqlTextList(SALARY_PERIODS)})`,
    ),
    check(
      'vacancies_salary_source_check',
      sql`"salary_source" IN (${sqlTextList(SALARY_SOURCES)})`,
    ),
    check(
      'vacancies_experience_years_min_check',
      sql`"experience_years_min" BETWEEN 0 AND 30`,
    ),
    check(
      'vacancies_languages_check',
      sql`jsonb_typeof("languages") = 'array'`,
    ),
    check('vacancies_duplicate_of_id_check', sql`"duplicate_of_id" <> "id"`),
    index('vacancies_search_vector_index').using('gin', table.searchVector),
    index('vacancies_feed_index')
      .on(table.postedAt)
      .where(sql`"duplicate_of_id" IS NULL AND "closed_at" IS NULL`),
    index('vacancies_salary_month_min_usd_index').on(table.salaryMonthMinUsd),
    index('vacancies_salary_month_max_usd_index').on(table.salaryMonthMaxUsd),
    index('vacancies_fingerprint_index').on(table.fingerprint),
    index('vacancies_duplicate_of_id_index')
      .on(table.duplicateOfId)
      .where(sql`"duplicate_of_id" IS NOT NULL`),
    index('vacancies_company_id_index').on(table.companyId),
    index('vacancies_occupation_id_index').on(table.occupationId),
    index('vacancies_source_index').on(table.source),
  ],
);

export type VacancyRow = typeof vacancies.$inferSelect;
export type NewVacancyRow = typeof vacancies.$inferInsert;
