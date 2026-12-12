import { sql } from 'drizzle-orm';
import {
  char,
  check,
  foreignKey,
  index,
  integer,
  primaryKey,
  smallint,
  snakeCase,
  text,
  uuid,
} from 'drizzle-orm/pg-core';

import {
  VACANCY_LOCATION_RESOLUTIONS,
  VACANCY_LOCATION_ROLES,
} from '../../values.ts';
import type { VacancyLocationResolution } from '../../values.ts';
import { sqlTextList } from '../columns/sql-text-list.ts';
import { geoCities, geoCountries, geoRegions } from '../geo/geo.ts';
import { vacancies } from './vacancy.ts';

const unresolvedResolutions = [
  'not_found',
  'ambiguous',
] as const satisfies readonly VacancyLocationResolution[];

export const vacancyLocations = snakeCase.table(
  'vacancy_locations',
  {
    vacancyId: uuid()
      .notNull()
      .references(() => vacancies.id, { onDelete: 'cascade' }),
    position: smallint().notNull(),
    role: text({ enum: VACANCY_LOCATION_ROLES }).notNull(),
    resolution: text({ enum: VACANCY_LOCATION_RESOLUTIONS }).notNull(),
    regionCode: text().references(() => geoRegions.code, {
      onDelete: 'restrict',
    }),
    countryCode: char({ length: 2 }).references(() => geoCountries.code, {
      onDelete: 'restrict',
    }),
    cityId: integer(),
    raw: text().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.vacancyId, table.position] }),
    foreignKey({
      name: 'vacancy_locations_city_id_country_code_geo_cities_fkey',
      columns: [table.cityId, table.countryCode],
      foreignColumns: [geoCities.id, geoCities.countryCode],
    }).onDelete('restrict'),
    check(
      'vacancy_locations_role_check',
      sql`"role" IN (${sqlTextList(VACANCY_LOCATION_ROLES)})`,
    ),
    check(
      'vacancy_locations_resolution_check',
      sql`"resolution" IN (${sqlTextList(VACANCY_LOCATION_RESOLUTIONS)})`,
    ),
    check(
      'vacancy_locations_region_exclusive_check',
      sql`"region_code" IS NULL OR ("country_code" IS NULL AND "city_id" IS NULL)`,
    ),
    check(
      'vacancy_locations_city_country_check',
      sql`"city_id" IS NULL OR "country_code" IS NOT NULL`,
    ),
    check(
      'vacancy_locations_unresolved_check',
      sql`("resolution" IN (${sqlTextList(unresolvedResolutions)})) = (num_nonnulls("region_code", "country_code", "city_id") = 0)`,
    ),
    check('vacancy_locations_raw_check', sql`"raw" <> ''`),
    index('vacancy_locations_country_code_index')
      .on(table.countryCode)
      .where(sql`"country_code" IS NOT NULL`),
    index('vacancy_locations_region_code_index')
      .on(table.regionCode)
      .where(sql`"region_code" IS NOT NULL`),
    index('vacancy_locations_city_id_index')
      .on(table.cityId)
      .where(sql`"city_id" IS NOT NULL`),
  ],
);

export type VacancyLocationRow = typeof vacancyLocations.$inferSelect;
export type NewVacancyLocationRow = typeof vacancyLocations.$inferInsert;
