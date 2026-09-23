import type {
  Customer,
  CustomerBalanceStatus,
  CustomerSummary,
  GlobalSummary,
  Transaction,
  TransactionFilterOptions,
} from './types'

/**
 * Rounds a number to exactly 2 decimal places to avoid IEEE 754 precision drift.
 */
export function roundToCents(val: number): number {
  return Math.round((val + Number.EPSILON) * 100) / 100
}

/**
 * Evaluates the status of a customer balance: 'due', 'settled', or 'overpaid'.
 */
export function getBalanceStatus(balance: number): CustomerBalanceStatus {
  if (balance > 0.004) return 'due'
  if (balance < -0.004) return 'overpaid'
  return 'settled'
}

/**
 * Computes the financial summary and isolated ledger stats for a single customer.
 */
export function calculateCustomerSummary(
  customer: Customer,
  transactions: Transaction[],
): CustomerSummary {
  const customerTxs = transactions.filter((t) => t.customerId === customer.id)

  let totalPurchases = 0
  let totalPayments = 0

  for (const tx of customerTxs) {
    if (tx.type === 'purchase') {
      totalPurchases += tx.amount
    } else if (tx.type === 'payment') {
      totalPayments += tx.amount
    }
  }

  totalPurchases = roundToCents(totalPurchases)
  totalPayments = roundToCents(totalPayments)
  const balance = roundToCents(totalPurchases - totalPayments)
  const status = getBalanceStatus(balance)

  return {
    customer,
    totalPurchases,
    totalPayments,
    balance,
    status,
    transactionCount: customerTxs.length,
  }
}

/**
 * Computes global store-wide totals across all customers.
 */
export function calculateGlobalSummary(
  customers: Customer[],
  transactions: Transaction[],
): GlobalSummary {
  let totalPurchases = 0
  let totalPayments = 0
  const activeCustomerIds = new Set<string>()

  for (const tx of transactions) {
    if (tx.type === 'purchase') {
      totalPurchases += tx.amount
    } else if (tx.type === 'payment') {
      totalPayments += tx.amount
    }
    activeCustomerIds.add(tx.customerId)
  }

  // Calculate total balance due across all customers who owe money
  let totalBalanceDue = 0
  for (const customer of customers) {
    const summary = calculateCustomerSummary(customer, transactions)
    if (summary.balance > 0) {
      totalBalanceDue += summary.balance
    }
  }

  return {
    totalPurchases: roundToCents(totalPurchases),
    totalPayments: roundToCents(totalPayments),
    totalBalanceDue: roundToCents(totalBalanceDue),
    activeCustomerCount: activeCustomerIds.size,
    totalTransactions: transactions.length,
  }
}

/**
 * Pure function to filter transactions based on search query, type, and category.
 */
export function filterTransactions(
  transactions: Transaction[],
  options: TransactionFilterOptions,
): Transaction[] {
  const query = options.searchQuery?.trim().toLowerCase()
  const typeFilter = options.typeFilter && options.typeFilter !== 'all' ? options.typeFilter : null
  const categoryFilter =
    options.categoryFilter && options.categoryFilter !== 'all'
      ? options.categoryFilter.toLowerCase()
      : null

  return transactions.filter((tx) => {
    // 1. Search Query filter (matches customerName or title)
    if (query) {
      const matchName = tx.customerName.toLowerCase().includes(query)
      const matchTitle = tx.title.toLowerCase().includes(query)
      if (!matchName && !matchTitle) return false
    }

    // 2. Type filter
    if (typeFilter && tx.type !== typeFilter) {
      return false
    }

    // 3. Category filter
    if (categoryFilter && tx.category.toLowerCase() !== categoryFilter) {
      return false
    }

    return true
  })
}

/**
 * Validates transaction inputs to guard against invalid amounts and blank titles.
 */
export function validateTransactionInput(input: {
  title?: string
  amount?: number
}): {
  isValid: boolean
  error?: string
  cleanedTitle?: string
  cleanedAmount?: number
} {
  const cleanedTitle = input.title?.trim()
  if (!cleanedTitle) {
    return { isValid: false, error: 'Description is required.' }
  }

  if (typeof input.amount !== 'number' || isNaN(input.amount) || input.amount <= 0) {
    return { isValid: false, error: 'Amount must be greater than 0.' }
  }

  return {
    isValid: true,
    cleanedTitle,
    cleanedAmount: roundToCents(input.amount),
  }
}
