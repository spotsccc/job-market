import { snakeCase, text, uuid } from 'drizzle-orm/pg-core';

export const skills = snakeCase.table('skills', {
  id: uuid().primaryKey().defaultRandom(),
  slug: text().notNull().unique('skills_slug_unique'),
  name: text().notNull(),
});

export type SkillRow = typeof skills.$inferSelect;
export type NewSkillRow = typeof skills.$inferInsert;
