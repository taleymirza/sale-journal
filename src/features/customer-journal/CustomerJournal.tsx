import { useMemo, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { validateTransactionInput } from '../core/calculations'
import type { Customer, CustomerSummary, Transaction, TransactionType } from '../core/types'
import { CustomerHeader } from './CustomerHeader'

export interface CustomerJournalProps {
  customer: Customer
  transactions: Transaction[]
  summary: CustomerSummary
  onBack: () => void
  onAddTransaction: (data: Omit<Transaction, 'id' | 'customerName' | 'customerId'>) => void
  onDeleteTransaction: (transactionId: string) => void
}

export function CustomerJournal({
  customer,
  transactions,
  summary,
  onBack,
  onAddTransaction,
  onDeleteTransaction,
}: CustomerJournalProps) {
  // G-3.1 Data Isolation Guard: Strictly isolate to this customer
  const customerTransactions = useMemo(() => {
    return transactions
      .filter((t) => t.customerId === customer.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [transactions, customer.id])

  // Form State
  const [type, setType] = useState<TransactionType>('purchase')
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('Groceries')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [notes, setNotes] = useState('')
  const [formError, setFormError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')

    const validation = validateTransactionInput({
      title,
      amount: parseFloat(amount),
    })

    if (!validation.isValid || !validation.cleanedTitle || validation.cleanedAmount === undefined) {
      setFormError(validation.error || 'Please enter valid description and positive amount.')
      return
    }

    onAddTransaction({
      title: validation.cleanedTitle,
      type,
      amount: validation.cleanedAmount,
      category: category.trim() || 'General',
      date,
      notes: notes.trim() || undefined,
    })

    // Reset inputs
    setTitle('')
    setAmount('')
    setNotes('')
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="border-b border-slate-200 bg-white shadow-xs sticky top-0 z-20">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <span className="text-2xl">📓</span>
            <span className="font-bold text-slate-900">{customer.name}'s Journal</span>
          </div>
          <span className="text-xs text-slate-400">Customer Tab & History</span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 space-y-6">
        {/* Customer Profile Banner */}
        <CustomerHeader customer={customer} summary={summary} onBack={onBack} />

        {/* Quick Scoped Transaction Entry Form */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-900">
              {type === 'purchase'
                ? `🛒 Add Purchase for ${customer.name}`
                : `💵 Record Payment from ${customer.name}`}
            </h2>

            {/* Type Toggle */}
            <div className="flex rounded-lg bg-slate-100 p-0.5">
              <button
                type="button"
                onClick={() => {
                  setType('purchase')
                  if (category === 'Payment') setCategory('Groceries')
                }}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                  type === 'purchase'
                    ? 'bg-white text-rose-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Purchase
              </button>
              <button
                type="button"
                onClick={() => {
                  setType('payment')
                  setCategory('Payment')
                }}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                  type === 'payment'
                    ? 'bg-white text-emerald-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Record Payment
              </button>
            </div>
          </div>

          {formError && (
            <div className="mt-3 rounded-lg bg-rose-50 p-2 text-xs font-medium text-rose-700">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-5">
            {/* Title / Description */}
            <div className="sm:col-span-2">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Item name or description..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            {/* Amount */}
            <div>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            {/* Date */}
            <div>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            {/* Submit button */}
            <div>
              <button
                type="submit"
                className={`w-full flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold text-white shadow-xs transition ${
                  type === 'purchase'
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                <Plus className="h-3.5 w-3.5" />
                Save to Customer
              </button>
            </div>
          </form>
        </div>

        {/* Customer's Isolated Transaction Feed */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="border-b border-slate-100 px-6 py-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-600">
              Transaction History ({customerTransactions.length})
            </h2>
            <span className="text-xs text-slate-400">Isolated customer statement</span>
          </div>

          {customerTransactions.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              No transactions recorded yet for this customer.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50/70 text-xs uppercase tracking-wider text-slate-500 border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Description</th>
                    <th className="px-6 py-3">Category</th>
                    <th className="px-6 py-3 text-right">Amount</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {customerTransactions.map((tx) => {
                    const isPurchase = tx.type === 'purchase'
                    return (
                      <tr key={tx.id} className="hover:bg-slate-50/50 transition">
                        <td className="whitespace-nowrap px-6 py-4 text-xs text-slate-500">
                          {tx.date}
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-medium text-slate-900">{tx.title}</div>
                          {tx.notes && (
                            <div className="text-xs text-slate-400 mt-0.5">{tx.notes}</div>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-6 py-4">
                          <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                            {tx.category}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-right">
                          <span
                            className={`font-semibold ${
                              isPurchase ? 'text-rose-600' : 'text-emerald-600'
                            }`}
                          >
                            {isPurchase ? `-$${tx.amount.toFixed(2)}` : `+$${tx.amount.toFixed(2)}`}
                          </span>
                        </td>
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
    </div>
  )
}
