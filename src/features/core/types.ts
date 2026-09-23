export type TransactionType = 'purchase' | 'payment'

export type CustomerBalanceStatus = 'due' | 'settled' | 'overpaid'

export interface Customer {
  id: string
  name: string
  phone?: string
  avatarColor: string
  createdAt: string
}

export interface Transaction {
  id: string
  customerId: string
  customerName: string
  title: string
  type: TransactionType
  amount: number
  category: string
  date: string
  notes?: string
}

export interface CustomerSummary {
  customer: Customer
  totalPurchases: number
  totalPayments: number
  balance: number
  status: CustomerBalanceStatus
  transactionCount: number
}

export interface GlobalSummary {
  totalBalanceDue: number
  totalPayments: number
  totalPurchases: number
  activeCustomerCount: number
  totalTransactions: number
}

export interface TransactionFilterOptions {
  searchQuery?: string
  typeFilter?: 'all' | 'purchase' | 'payment'
  categoryFilter?: string
}
