import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { INITIAL_CUSTOMERS, INITIAL_TRANSACTIONS } from './mockData'
import { useJournal } from './useJournal'

describe('useJournal Persistence & State Guardrails (SPEC-CORE-001)', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('G-4.1: loads initial mock data when localStorage is empty', () => {
    const { result } = renderHook(() => useJournal())

    expect(result.current.customers).toHaveLength(INITIAL_CUSTOMERS.length)
    expect(result.current.transactions).toHaveLength(INITIAL_TRANSACTIONS.length)
  })

  it('G-4.2: persists added transactions to localStorage', () => {
    const { result } = renderHook(() => useJournal())

    act(() => {
      result.current.addTransaction({
        customerId: 'c1',
        title: 'New Cheese Wheel',
        type: 'purchase',
        amount: 35.0,
        category: 'Dairy',
        date: '2026-09-23',
      })
    })

    expect(result.current.transactions[0].title).toBe('New Cheese Wheel')
    const stored = JSON.parse(localStorage.getItem('journal_transactions_v2') || '[]')
    expect(stored[0].title).toBe('New Cheese Wheel')
  })

  it('G-4.3: removes transaction on delete and updates localStorage', () => {
    const { result } = renderHook(() => useJournal())
    const initialCount = result.current.transactions.length
    const idToDelete = result.current.transactions[0].id

    act(() => {
      result.current.deleteTransaction(idToDelete)
    })

    expect(result.current.transactions).toHaveLength(initialCount - 1)
    const stored = JSON.parse(localStorage.getItem('journal_transactions_v2') || '[]')
    expect(stored.find((t: any) => t.id === idToDelete)).toBeUndefined()
  })

  it('G-4.4: resetToDemoData restores original mock data', () => {
    const { result } = renderHook(() => useJournal())

    act(() => {
      result.current.addTransaction({
        customerId: 'c1',
        title: 'Temporary',
        type: 'purchase',
        amount: 10,
        category: 'Misc',
        date: '2026-09-23',
      })
    })

    expect(result.current.transactions.length).toBeGreaterThan(INITIAL_TRANSACTIONS.length)

    act(() => {
      result.current.resetToDemoData()
    })

    expect(result.current.transactions).toHaveLength(INITIAL_TRANSACTIONS.length)
  })
})
