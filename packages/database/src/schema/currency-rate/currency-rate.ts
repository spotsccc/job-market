import { sql } from 'drizzle-orm';
import {
  check,
  date,
  numeric,
  primaryKey,
  snakeCase,
  text,
} from 'drizzle-orm/pg-core';

export const currencyRates = snakeCase.table(
  'currency_rates',
  {
    date: date({ mode: 'string' }).notNull(),
    currency: text().notNull(),
    usdRate: numeric({ mode: 'number' }).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.date, table.currency] }),
    check('currency_rates_currency_check', sql`"currency" ~ '^[A-Z]{3}$'`),
    check('currency_rates_usd_rate_check', sql`"usd_rate" > 0`),
  ],
);

export type CurrencyRateRow = typeof currencyRates.$inferSelect;
export type NewCurrencyRateRow = typeof currencyRates.$inferInsert;
