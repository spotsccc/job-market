import { sql } from 'drizzle-orm';
import {
  boolean,
  index,
  primaryKey,
  smallint,
  snakeCase,
  text,
  uuid,
} from 'drizzle-orm/pg-core';

import { skills } from '../skill/skill.ts';
import { vacancies } from './vacancy.ts';

export const vacancySkills = snakeCase.table(
  'vacancy_skills',
  {
    vacancyId: uuid()
      .notNull()
      .references(() => vacancies.id, { onDelete: 'cascade' }),
    position: smallint().notNull(),
    raw: text().notNull(),
    required: boolean().notNull(),
    skillId: uuid().references(() => skills.id, { onDelete: 'set null' }),
  },
  (table) => [
    primaryKey({ columns: [table.vacancyId, table.position] }),
    index('vacancy_skills_skill_id_index')
      .on(table.skillId)
      .where(sql`"skill_id" IS NOT NULL`),
  ],
);

export type VacancySkillRow = typeof vacancySkills.$inferSelect;
export type NewVacancySkillRow = typeof vacancySkills.$inferInsert;
