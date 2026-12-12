import { sql } from 'drizzle-orm';
import { check, index, snakeCase, text, timestamp } from 'drizzle-orm/pg-core';
import type { AnyPgColumn } from 'drizzle-orm/pg-core';

export const occupations = snakeCase.table(
  'occupations',
  {
    id: text().primaryKey(),
    parentId: text().references((): AnyPgColumn => occupations.id, {
      onDelete: 'restrict',
    }),
    name: text().notNull(),
    description: text().notNull(),
    archivedAt: timestamp({ withTimezone: true }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    check('occupations_id_check', sql`"id" ~ '^[a-z][a-z0-9_]*$'`),
    check(
      'occupations_single_root_check',
      sql`("parent_id" IS NULL) = ("id" = 'root')`,
    ),
    index('occupations_parent_id_index')
      .on(table.parentId)
      .where(sql`"parent_id" IS NOT NULL`),
  ],
);

export type OccupationRow = typeof occupations.$inferSelect;
export type NewOccupationRow = typeof occupations.$inferInsert;
