import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { validateTransactionInput } from '../core/calculations'
import type { Customer, Transaction, TransactionType } from '../core/types'

interface AddTransactionModalProps {
  isOpen: boolean
  initialType?: TransactionType
  customers: Customer[]
  preselectedCustomerId?: string
  onClose: () => void
  onSubmit: (data: Omit<Transaction, 'id' | 'customerName'>) => void
  onAddCustomer?: (name: string) => Customer
}

export function AddTransactionModal({
  isOpen,
  initialType = 'purchase',
  customers,
  preselectedCustomerId,
  onClose,
  onSubmit,
  onAddCustomer,
}: AddTransactionModalProps) {
  const [type, setType] = useState<TransactionType>(initialType)
  const [customerId, setCustomerId] = useState<string>(
    preselectedCustomerId || (customers.length > 0 ? customers[0].id : ''),
  )
  const [newCustomerName, setNewCustomerName] = useState('')
  const [isAddingNewCustomer, setIsAddingNewCustomer] = useState(false)

  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState(type === 'payment' ? 'Payment' : 'Groceries')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [notes, setNotes] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage('')

    let targetCustomerId = customerId

    // If user clicked add new customer inline
    if (isAddingNewCustomer) {
      if (!newCustomerName.trim()) {
        setErrorMessage('Customer name is required.')
        return
      }
      if (onAddCustomer) {
        const created = onAddCustomer(newCustomerName.trim())
        targetCustomerId = created.id
      }
    }

    if (!targetCustomerId) {
      setErrorMessage('Please select or add a customer.')
      return
    }

    const validation = validateTransactionInput({
      title,
      amount: parseFloat(amount),
    })

    if (!validation.isValid || !validation.cleanedTitle || validation.cleanedAmount === undefined) {
      setErrorMessage(validation.error || 'Please enter valid transaction details.')
      return
    }

    onSubmit({
      customerId: targetCustomerId,
      title: validation.cleanedTitle,
      type,
      amount: validation.cleanedAmount,
      category: category.trim() || 'General',
      date,
      notes: notes.trim() || undefined,
    })

    // Reset form
    setTitle('')
    setAmount('')
    setNotes('')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h2 className="text-lg font-bold text-slate-900">
            {type === 'purchase' ? '🛒 Record Customer Purchase' : '💵 Record Customer Payment'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Type Toggle */}
        <div className="mt-4 flex rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setType('purchase')
              if (category === 'Payment') setCategory('Groceries')
            }}
            className={`flex-1 rounded-md py-1.5 text-sm font-semibold transition ${
              type === 'purchase'
                ? 'bg-white text-rose-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Purchase (Takes Goods)
          </button>
          <button
            type="button"
            onClick={() => {
              setType('payment')
              setCategory('Payment')
            }}
            className={`flex-1 rounded-md py-1.5 text-sm font-semibold transition ${
              type === 'payment'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Payment (Pays Money)
          </button>
        </div>

        {errorMessage && (
          <div className="mt-3 rounded-lg bg-rose-50 p-2.5 text-xs font-medium text-rose-700">
            {errorMessage}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Customer Selection (hidden if locked to preselectedCustomerId) */}
          {!preselectedCustomerId && (
            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Customer
                </label>
                <button
                  type="button"
                  onClick={() => setIsAddingNewCustomer(!isAddingNewCustomer)}
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                >
                  {isAddingNewCustomer ? 'Select Existing' : '+ New Customer'}
                </button>
              </div>

              {isAddingNewCustomer ? (
                <input
                  type="text"
                  value={newCustomerName}
                  onChange={(e) => setNewCustomerName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                />
              ) : (
                <select
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} {c.phone ? `(${c.phone})` : ''}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          {/* Title / Description */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Description / Item
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                type === 'purchase' ? 'e.g. Weekly Groceries, Fresh Produce' : 'e.g. Cash Payment, Venmo'
              }
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {/* Amount & Date Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                Amount ($)
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Category
            </label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. Groceries, Bakery, Beverages, Payment"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Notes (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional notes or receipt details"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {/* Action buttons */}
          <div className="mt-6 flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`flex items-center gap-1.5 rounded-lg px-5 py-2 text-sm font-semibold text-white shadow-xs transition ${
                type === 'purchase'
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              <Plus className="h-4 w-4" />
              Save {type === 'purchase' ? 'Purchase' : 'Payment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
