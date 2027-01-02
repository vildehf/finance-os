// Definerer gyldige transaksjonstyper i FinanceOS.
export type TransactionType = 'revenue' | 'expense'

// Representerer uvaliderte filterverdier fra URL-en.
export type TransactionSearchParams = {
  type?: string
  month?: string
  search?: string
}

// Representerer filtre med en gyldig transaksjonstype.
export type TransactionFilters = {
  type?: TransactionType
  month?: string
  search?: string
}

// Kontrollerer om en verdi er en gyldig transaksjonstype.
export function isTransactionType(value: unknown): value is TransactionType {
  return value === 'revenue' || value === 'expense'
}
