import { describe, expect, it } from 'vitest'
import { isTransactionType } from './transaction'

describe('isTransactionType', () => {
  // Godtar gyldige transaksjonstyper.
  it('accepts revenue', () => {
    expect(isTransactionType('revenue')).toBe(true)
  })

  it('accepts expense', () => {
    expect(isTransactionType('expense')).toBe(true)
  })

  // Avviser ugyldige transaksjonstyper.
  it('rejects unknown transaction types', () => {
    expect(isTransactionType('invalid')).toBe(false)
  })

  it('rejects uppercase transaction types', () => {
    expect(isTransactionType('REVENUE')).toBe(false)
  })

  it('rejects empty strings', () => {
    expect(isTransactionType('')).toBe(false)
  })

  it('rejects undefined', () => {
    expect(isTransactionType(undefined)).toBe(false)
  })

  it('rejects null', () => {
    expect(isTransactionType(null)).toBe(false)
  })

  it('rejects numeric values', () => {
    expect(isTransactionType(123)).toBe(false)
  })
})
