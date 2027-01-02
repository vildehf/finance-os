import { pgTable, serial, text, numeric, date, uniqueIndex, check } from 'drizzle-orm/pg-core'
import { sql } from 'drizzle-orm'

export const transactions = pgTable(
  'transactions',
  {
    id: serial('id').primaryKey(),
    date: date('date').notNull(),
    description: text('description').notNull(),
    amount: numeric('amount').notNull(),
    category: text('category').notNull(),
    type: text('type').notNull(),
    // Identifiserer transaksjoner importert fra eksterne systemer.
    externalId: text('external_id'),
    source: text('source'),
  },
  (table) => [
    uniqueIndex('transactions_source_external_id_unique').on(table.source, table.externalId),

    // Tillater kun gyldige transaksjonstyper.
    check('transactions_type_check', sql`${table.type} IN ('revenue', 'expense')`),

    // Krever positive og endelige transaksjonsbeløp.
    check(
      'transactions_amount_check',
      sql`${table.amount} > 0 AND ${table.amount} < 'Infinity'::numeric`,
    ),
  ],
)

export const budgets = pgTable(
  'budgets',
  {
    id: serial('id').primaryKey(),
    month: date('month').notNull(),
    revenue: numeric('revenue').notNull(),
    expenses: numeric('expenses').notNull(),
  },
  (table) => [
    // Hindrer flere budsjetter for samme måned.
    uniqueIndex('budgets_month_unique').on(table.month),

    // Krever at budsjettmåneden starter på første dag.
    check(
      'budgets_month_check',
      sql`isfinite(${table.month}) AND EXTRACT(DAY FROM ${table.month}) = 1`,
    ),

    // Krever ikke-negative og endelige budsjettbeløp.
    check(
      'budgets_amounts_check',
      sql`${table.revenue} >= 0
        AND ${table.revenue} < 'Infinity'::numeric
        AND ${table.expenses} >= 0
        AND ${table.expenses} < 'Infinity'::numeric`,
    ),
  ],
)
