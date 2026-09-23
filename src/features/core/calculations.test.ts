import { describe, expect, it } from 'vitest'
import type { Customer, Transaction } from './types'
import {
  calculateCustomerSummary,
  calculateGlobalSummary,
  filterTransactions,
  roundToCents,
  validateTransactionInput,
} from './calculations'

describe('Core Domain Guardrails (SPEC-CORE-001)', () => {
  const mockCustomerA: Customer = {
    id: 'c1',
    name: 'Sophia Martinez',
    avatarColor: 'bg-emerald-500',
    createdAt: '2026-08-15',
  }

  const mockCustomerB: Customer = {
    id: 'c2',
    name: 'Liam Chen',
    avatarColor: 'bg-indigo-500',
    createdAt: '2026-08-20',
  }

  describe('G-1.2: Floating-point precision guard', () => {
    it('accurately rounds fractional floating-point cents without IEEE 754 drift', () => {
      expect(roundToCents(0.1 + 0.2)).toBe(0.3)
      expect(roundToCents(19.99 + 0.01)).toBe(20.0)
      expect(roundToCents(10.005)).toBe(10.01)
    })
  })

  describe('G-1.1 & G-1.3: Customer Balance & Status Invariants', () => {
    it('calculates balance due when purchases exceed payments', () => {
      const txs: Transaction[] = [
        {
          id: 't1',
          customerId: 'c1',
          customerName: 'Sophia Martinez',
          title: 'Weekly Groceries',
          type: 'purchase',
          amount: 50.0,
          category: 'Groceries',
          date: '2026-09-22',
        },
        {
          id: 't2',
          customerId: 'c1',
          customerName: 'Sophia Martinez',
          title: 'Partial Cash Payment',
          type: 'payment',
          amount: 20.0,
          category: 'Payment',
          date: '2026-09-22',
        },
      ]

      const summary = calculateCustomerSummary(mockCustomerA, txs)
      expect(summary.totalPurchases).toBe(50.0)
      expect(summary.totalPayments).toBe(20.0)
      expect(summary.balance).toBe(30.0)
      expect(summary.status).toBe('due')
      expect(summary.transactionCount).toBe(2)
    })

    it('calculates settled status when purchases exactly equal payments', () => {
      const txs: Transaction[] = [
        {
          id: 't1',
          customerId: 'c1',
          customerName: 'Sophia Martinez',
          title: 'Bakery Order',
          type: 'purchase',
          amount: 25.5,
          category: 'Bakery',
          date: '2026-09-21',
        },
        {
          id: 't2',
          customerId: 'c1',
          customerName: 'Sophia Martinez',
          title: 'Full Payment',
          type: 'payment',
          amount: 25.5,
          category: 'Payment',
          date: '2026-09-22',
        },
      ]

      const summary = calculateCustomerSummary(mockCustomerA, txs)
      expect(summary.balance).toBe(0)
      expect(summary.status).toBe('settled')
    })

    it('calculates overpaid status when payments exceed purchases', () => {
      const txs: Transaction[] = [
        {
          id: 't1',
          customerId: 'c1',
          customerName: 'Sophia Martinez',
          title: 'Pre-payment Deposit',
          type: 'payment',
          amount: 50.0,
          category: 'Payment',
          date: '2026-09-20',
        },
        {
          id: 't2',
          customerId: 'c1',
          customerName: 'Sophia Martinez',
          title: 'Coffee',
          type: 'purchase',
          amount: 15.0,
          category: 'Beverages',
          date: '2026-09-21',
        },
      ]

      const summary = calculateCustomerSummary(mockCustomerA, txs)
      expect(summary.balance).toBe(-35.0)
      expect(summary.status).toBe('overpaid')
    })

    it('isolates transactions and ignores transactions from other customers', () => {
      const txs: Transaction[] = [
        {
          id: 't1',
          customerId: 'c1',
          customerName: 'Sophia Martinez',
          title: 'Sophia Purchase',
          type: 'purchase',
          amount: 40.0,
          category: 'Groceries',
          date: '2026-09-22',
        },
        {
          id: 't2',
          customerId: 'c2',
          customerName: 'Liam Chen',
          title: 'Liam Purchase',
          type: 'purchase',
          amount: 100.0,
          category: 'Groceries',
          date: '2026-09-22',
        },
      ]

      const summary = calculateCustomerSummary(mockCustomerA, txs)
      expect(summary.totalPurchases).toBe(40.0)
      expect(summary.transactionCount).toBe(1)
    })
  })

  describe('G-1.4: Global Summary Aggregation', () => {
    it('aggregates total purchases, payments, active customers, and net balance correctly', () => {
      const customers = [mockCustomerA, mockCustomerB]
      const txs: Transaction[] = [
        // Sophia: 50 purchase - 20 payment = +30 net
        {
          id: 't1',
          customerId: 'c1',
          customerName: 'Sophia Martinez',
          title: 'A1',
          type: 'purchase',
          amount: 50.0,
          category: 'Groceries',
          date: '2026-09-22',
        },
        {
          id: 't2',
          customerId: 'c1',
          customerName: 'Sophia Martinez',
          title: 'A2',
          type: 'payment',
          amount: 20.0,
          category: 'Payment',
          date: '2026-09-22',
        },
        // Liam: 30 purchase - 40 payment = -10 (overpaid)
        {
          id: 't3',
          customerId: 'c2',
          customerName: 'Liam Chen',
          title: 'B1',
          type: 'purchase',
          amount: 30.0,
          category: 'Bakery',
          date: '2026-09-22',
        },
        {
          id: 't4',
          customerId: 'c2',
          customerName: 'Liam Chen',
          title: 'B2',
          type: 'payment',
          amount: 40.0,
          category: 'Payment',
          date: '2026-09-22',
        },
      ]

      const globalSummary = calculateGlobalSummary(customers, txs)
      expect(globalSummary.totalPurchases).toBe(80.0)
      expect(globalSummary.totalPayments).toBe(60.0)
      // totalBalance = totalPurchases - totalPayments globally (80 - 60 = 20)
      expect(globalSummary.totalBalance).toBe(20.0)
      // totalBalanceDue mirrors totalBalance (alias for UI backwards compat)
      expect(globalSummary.totalBalanceDue).toBe(20.0)
      expect(globalSummary.activeCustomerCount).toBe(2)
      expect(globalSummary.totalTransactions).toBe(4)
    })
  })

  describe('G-1.6: Filter and Search Logic', () => {
    const txs: Transaction[] = [
      {
        id: 't1',
        customerId: 'c1',
        customerName: 'Sophia Martinez',
        title: 'Weekly Organic Apples',
        type: 'purchase',
        amount: 25.0,
        category: 'Groceries',
        date: '2026-09-22',
      },
      {
        id: 't2',
        customerId: 'c2',
        customerName: 'Liam Chen',
        title: 'Morning Sourdough Bread',
        type: 'purchase',
        amount: 15.0,
        category: 'Bakery',
        date: '2026-09-21',
      },
      {
        id: 't3',
        customerId: 'c1',
        customerName: 'Sophia Martinez',
        title: 'Counter Cash Payment',
        type: 'payment',
        amount: 25.0,
        category: 'Cash',
        date: '2026-09-22',
      },
    ]

    it('filters by search term matching customer name case-insensitively', () => {
      const results = filterTransactions(txs, { searchQuery: 'sophia' })
      expect(results).toHaveLength(2)
      expect(results.every((t) => t.customerName === 'Sophia Martinez')).toBe(true)
    })

    it('filters by search term matching title case-insensitively', () => {
      const results = filterTransactions(txs, { searchQuery: 'sourdough' })
      expect(results).toHaveLength(1)
      expect(results[0].title).toBe('Morning Sourdough Bread')
    })

    it('filters by type (purchases only or payments only)', () => {
      const purchases = filterTransactions(txs, { typeFilter: 'purchase' })
      expect(purchases).toHaveLength(2)
      expect(purchases.every((t) => t.type === 'purchase')).toBe(true)

      const payments = filterTransactions(txs, { typeFilter: 'payment' })
      expect(payments).toHaveLength(1)
      expect(payments[0].type === 'payment')
    })

    it('filters by category', () => {
      const bakeryTxs = filterTransactions(txs, { categoryFilter: 'Bakery' })
      expect(bakeryTxs).toHaveLength(1)
      expect(bakeryTxs[0].category).toBe('Bakery')
    })
  })

  describe('G-1.7: Input Validation Guard', () => {
    it('rejects empty title or whitespace-only title', () => {
      expect(validateTransactionInput({ title: '', amount: 10 }).isValid).toBe(false)
      expect(validateTransactionInput({ title: '   ', amount: 10 }).isValid).toBe(false)
    })

    it('rejects non-positive amounts (zero or negative)', () => {
      expect(validateTransactionInput({ title: 'Valid', amount: 0 }).isValid).toBe(false)
      expect(validateTransactionInput({ title: 'Valid', amount: -5 }).isValid).toBe(false)
      expect(validateTransactionInput({ title: 'Valid', amount: NaN }).isValid).toBe(false)
    })

    it('accepts valid inputs with trimmed title and positive amount', () => {
      const res = validateTransactionInput({ title: '  Fresh Milk  ', amount: 4.5 })
      expect(res.isValid).toBe(true)
      expect(res.cleanedTitle).toBe('Fresh Milk')
      expect(res.cleanedAmount).toBe(4.5)
    })
  })
})
