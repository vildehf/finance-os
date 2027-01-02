import { isTransactionType, type TransactionType } from '../../types/transaction'

export type AccountingTransaction = {
  externalId: string
  date: string
  description: string
  amount: number
  category: string
  type: TransactionType
}

// Kontrollerer at datoen har riktig format og eksisterer i kalenderen.
function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const date = new Date(`${value}T00:00:00.000Z`)

  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

// Kontrollerer at data fra API-et har riktig struktur.
export function isAccountingTransaction(value: unknown): value is AccountingTransaction {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const transaction = value as Record<string, unknown>

  return (
    typeof transaction.externalId === 'string' &&
    transaction.externalId.trim().length > 0 &&
    typeof transaction.date === 'string' &&
    isValidDate(transaction.date) &&
    typeof transaction.description === 'string' &&
    transaction.description.trim().length > 0 &&
    typeof transaction.amount === 'number' &&
    Number.isFinite(transaction.amount) &&
    transaction.amount > 0 &&
    typeof transaction.category === 'string' &&
    transaction.category.trim().length > 0 &&
    isTransactionType(transaction.type)
  )
}
