import { describe, expect, it } from 'vitest'
import { isAccountingTransaction } from './validate'

describe('isAccountingTransaction', () => {
  it('accepts a valid accounting transaction', () => {
    const transaction = {
      externalId: 'ACC-1001',
      date: '2026-10-03',
      description: 'Customer invoice',
      amount: 48000,
      category: 'Sales',
      type: 'revenue',
    }

    expect(isAccountingTransaction(transaction)).toBe(true)
  })

  it('rejects a transaction with a negative amount', () => {
    const transaction = {
      externalId: 'ACC-1002',
      date: '2026-10-10',
      description: 'Office rent',
      amount: -12000,
      category: 'Office',
      type: 'expense',
    }

    expect(isAccountingTransaction(transaction)).toBe(false)
  })

  it.each(['2026-02-30', '2026-13-01', '2026-00-15', '2026-04-31', '2026-02-29', '03-10-2026', ''])(
    'rejects an invalid date: %s',
    (date) => {
      const transaction = {
        externalId: 'ACC-1003',
        date,
        description: 'Customer invoice',
        amount: 48000,
        category: 'Sales',
        type: 'revenue',
      }

      expect(isAccountingTransaction(transaction)).toBe(false)
    },
  )

  it('accepts a valid leap year date', () => {
    const transaction = {
      externalId: 'ACC-1004',
      date: '2028-02-29',
      description: 'Customer invoice',
      amount: 48000,
      category: 'Sales',
      type: 'revenue',
    }

    expect(isAccountingTransaction(transaction)).toBe(true)
  })

  it.each([0, -1, NaN, Infinity, -Infinity, '48000', null, undefined])(
    'rejects an invalid amount: %s',
    (amount) => {
      const transaction = {
        externalId: 'ACC-1005',
        date: '2026-10-03',
        description: 'Customer invoice',
        amount,
        category: 'Sales',
        type: 'revenue',
      }

      expect(isAccountingTransaction(transaction)).toBe(false)
    },
  )

  it.each([
    { externalId: '' },
    { externalId: '   ' },
    { externalId: null },
    { description: '' },
    { description: '   ' },
    { description: 123 },
    { category: '' },
    { category: '   ' },
    { category: null },
    { type: 'invalid' },
    { type: null },
    { date: null },
  ])('rejects invalid transaction fields: %j', (overrides) => {
    const transaction = {
      externalId: 'ACC-1006',
      date: '2026-10-03',
      description: 'Customer invoice',
      amount: 48000,
      category: 'Sales',
      type: 'revenue',
      ...overrides,
    }

    expect(isAccountingTransaction(transaction)).toBe(false)
  })

  it.each([null, undefined, 42, 'invalid', true, [], {}])(
    'rejects invalid transaction input: %j',
    (value) => {
      expect(isAccountingTransaction(value)).toBe(false)
    },
  )
})
