import { useMemo, useState } from 'react'
import { Plus, RotateCcw, Search, ShoppingCart, Trash2 } from 'lucide-react'
import { filterTransactions } from '../core/calculations'
import type { Customer, GlobalSummary, Transaction, TransactionType } from '../core/types'
import { AddTransactionModal } from './AddTransactionModal'
import { SummaryCards } from './SummaryCards'

export interface MainJournalProps {
  transactions: Transaction[]
  customers: Customer[]
  globalSummary: GlobalSummary
  onSelectCustomer: (customerId: string) => void
  onAddTransaction: (data: Omit<Transaction, 'id' | 'customerName'>) => void
  onDeleteTransaction: (transactionId: string) => void
  onResetData: () => void
  onAddCustomer?: (name: string) => Customer
}

export function MainJournal({
  transactions,
  customers,
  globalSummary,
  onSelectCustomer,
  onAddTransaction,
  onDeleteTransaction,
  onResetData,
  onAddCustomer,
}: MainJournalProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<'all' | 'purchase' | 'payment'>('all')
  const [categoryFilter, setCategoryFilter] = useState('all')

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalType, setModalType] = useState<TransactionType>('purchase')

  // Extract unique categories
  const categories = useMemo(() => {
    const set = new Set<string>()
    for (const tx of transactions) {
      if (tx.category) set.add(tx.category)
    }
    return Array.from(set).sort()
  }, [transactions])

  // Filtered transactions
  const filteredTransactions = useMemo(() => {
    return filterTransactions(transactions, {
      searchQuery,
      typeFilter,
      categoryFilter,
    })
  }, [transactions, searchQuery, typeFilter, categoryFilter])

  const handleOpenModal = (type: TransactionType) => {
    setModalType(type)
    setIsModalOpen(true)
  }

  const handleClearFilters = () => {
    setSearchQuery('')
    setTypeFilter('all')
    setCategoryFilter('all')
  }

  const customerMap = useMemo(() => {
    const map = new Map<string, Customer>()
    for (const c of customers) {
      map.set(c.id, c)
    }
    return map
  }, [customers])

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* 1. Header Bar */}
      <header className="border-b border-slate-200 bg-white shadow-xs sticky top-0 z-20">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📓</span>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900">
                Customer Transaction Journal
              </h1>
              <p className="text-xs text-slate-500">Store Credit & Customer Balances</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onResetData}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition"
              title="Reset Demo Data"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo
            </button>

            <button
              type="button"
              onClick={() => handleOpenModal('purchase')}
              className="flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-rose-700 transition"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              + Add Purchase
            </button>

            <button
              type="button"
              onClick={() => handleOpenModal('payment')}
              className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 transition"
            >
              <Plus className="h-3.5 w-3.5" />
              + Record Payment
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 space-y-6">
        {/* 2. Summary KPI Cards */}
        <SummaryCards summary={globalSummary} />

        {/* 3. Search & Filter Toolbar */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by customer or item..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Type Segmented Control */}
            <div className="flex rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setTypeFilter('all')}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                  typeFilter === 'all'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All Activity
              </button>
              <button
                type="button"
                onClick={() => setTypeFilter('purchase')}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                  typeFilter === 'purchase'
                    ? 'bg-white text-rose-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Purchases Only
              </button>
              <button
                type="button"
                onClick={() => setTypeFilter('payment')}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                  typeFilter === 'payment'
                    ? 'bg-white text-emerald-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Payments Only
              </button>
            </div>

            {/* Category Dropdown */}
            {categories.length > 0 && (
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* 4. Transactions Table / Feed */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="border-b border-slate-100 px-6 py-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-600">
              All Transactions ({filteredTransactions.length})
            </h2>
            <span className="text-xs text-slate-400">Click any customer to open their journal</span>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-medium text-slate-700">No transactions found</p>
              <p className="mt-1 text-xs text-slate-400">
                Try adjusting your search query or filters.
              </p>
              <button
                type="button"
                onClick={handleClearFilters}
                className="mt-4 rounded-lg bg-indigo-50 px-4 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50/70 text-xs uppercase tracking-wider text-slate-500 border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Customer</th>
                    <th className="px-6 py-3">Description</th>
                    <th className="px-6 py-3">Category</th>
                    <th className="px-6 py-3 text-right">Amount</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTransactions.map((tx) => {
                    const customer = customerMap.get(tx.customerId)
                    const isPurchase = tx.type === 'purchase'
                    const avatarColor = customer?.avatarColor || 'bg-slate-400'

                    return (
                      <tr key={tx.id} className="hover:bg-slate-50/50 transition">
                        {/* Date */}
                        <td className="whitespace-nowrap px-6 py-4 text-xs text-slate-500">
                          {tx.date}
                        </td>

                        {/* Customer Link (Clickable!) */}
                        <td className="whitespace-nowrap px-6 py-4">
                          <button
                            type="button"
                            onClick={() => onSelectCustomer(tx.customerId)}
                            className="group flex items-center gap-2.5 text-left focus:outline-hidden"
                            aria-label={tx.customerName}
                          >
                            <span
                              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white shadow-2xs ${avatarColor}`}
                            >
                              {tx.customerName.charAt(0)}
                            </span>
                            <span className="font-semibold text-slate-900 group-hover:text-indigo-600 group-hover:underline transition">
                              {tx.customerName}
                            </span>
                          </button>
                        </td>

                        {/* Description */}
                        <td className="px-6 py-4">
                          <div className="font-medium text-slate-800">{tx.title}</div>
                          {tx.notes && <div className="text-xs text-slate-400 mt-0.5">{tx.notes}</div>}
                        </td>

                        {/* Category */}
                        <td className="whitespace-nowrap px-6 py-4">
                          <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                            {tx.category}
                          </span>
                        </td>

                        {/* Amount */}
                        <td className="whitespace-nowrap px-6 py-4 text-right">
                          <span
                            className={`font-semibold ${
                              isPurchase ? 'text-rose-600' : 'text-emerald-600'
                            }`}
                          >
                            {isPurchase ? `-$${tx.amount.toFixed(2)}` : `+$${tx.amount.toFixed(2)}`}
                          </span>
                        </td>

                        {/* Delete Action */}
                        <td className="whitespace-nowrap px-6 py-4 text-right">
                          <button
                            type="button"
                            title="Delete transaction"
                            onClick={() => onDeleteTransaction(tx.id)}
                            className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Add Transaction Modal */}
      <AddTransactionModal
        isOpen={isModalOpen}
        initialType={modalType}
        customers={customers}
        onClose={() => setIsModalOpen(false)}
        onSubmit={onAddTransaction}
        onAddCustomer={onAddCustomer}
      />
    </div>
  )
}
