import { useEffect, useMemo, useState } from 'react'
import {
  calculateCustomerSummary,
  calculateGlobalSummary,
  roundToCents,
} from './calculations'
import { INITIAL_CUSTOMERS, INITIAL_TRANSACTIONS } from './mockData'
import type { Customer, CustomerSummary, GlobalSummary, Transaction } from './types'

const STORAGE_CUSTOMERS_KEY = 'journal_customers_v2'
const STORAGE_TRANSACTIONS_KEY = 'journal_transactions_v2'

const AVATAR_PALETTE = [
  'bg-emerald-500',
  'bg-indigo-500',
  'bg-purple-500',
  'bg-amber-500',
  'bg-rose-500',
  'bg-blue-500',
  'bg-teal-500',
  'bg-orange-500',
]

export function useJournal() {
  const [customers, setCustomers] = useState<Customer[]>(() => {
    try {
      const item = localStorage.getItem(STORAGE_CUSTOMERS_KEY)
      return item ? JSON.parse(item) : INITIAL_CUSTOMERS
    } catch {
      return INITIAL_CUSTOMERS
    }
  })

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const item = localStorage.getItem(STORAGE_TRANSACTIONS_KEY)
      return item ? JSON.parse(item) : INITIAL_TRANSACTIONS
    } catch {
      return INITIAL_TRANSACTIONS
    }
  })

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CUSTOMERS_KEY, JSON.stringify(customers))
    } catch {
      // ignore storage errors
    }
  }, [customers])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TRANSACTIONS_KEY, JSON.stringify(transactions))
    } catch {
      // ignore storage errors
    }
  }, [transactions])

  const globalSummary: GlobalSummary = useMemo(() => {
    return calculateGlobalSummary(customers, transactions)
  }, [customers, transactions])

  const getCustomerSummary = (customerId: string): CustomerSummary | null => {
    const customer = customers.find((c) => c.id === customerId)
    if (!customer) return null
    return calculateCustomerSummary(customer, transactions)
  }

  const addCustomer = (name: string, phone?: string): Customer => {
    const newCustomer: Customer = {
      id: 'c_' + Date.now().toString(36),
      name: name.trim(),
      phone: phone?.trim(),
      avatarColor: AVATAR_PALETTE[customers.length % AVATAR_PALETTE.length],
      createdAt: new Date().toISOString().split('T')[0],
    }
    setCustomers((prev) => [newCustomer, ...prev])
    return newCustomer
  }

  const addTransaction = (data: Omit<Transaction, 'id' | 'customerName'>): Transaction => {
    const customer = customers.find((c) => c.id === data.customerId)
    const newTx: Transaction = {
      id: 'tx_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
      customerId: data.customerId,
      customerName: customer ? customer.name : 'Unknown Customer',
      title: data.title.trim(),
      type: data.type,
      amount: roundToCents(Math.abs(data.amount)),
      category: data.category.trim() || 'General',
      date: data.date,
      notes: data.notes?.trim(),
    }
    setTransactions((prev) => [newTx, ...prev])
    return newTx
  }

  const deleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id))
  }

  const resetToDemoData = () => {
    setCustomers(INITIAL_CUSTOMERS)
    setTransactions(INITIAL_TRANSACTIONS)
  }

  return {
    customers,
    transactions,
    globalSummary,
    getCustomerSummary,
    addCustomer,
    addTransaction,
    deleteTransaction,
    resetToDemoData,
  }
}
