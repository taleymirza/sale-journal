import { ArrowLeft, CheckCircle2, Phone, ShoppingCart, Wallet } from 'lucide-react'
import type { Customer, CustomerSummary } from '../core/types'

interface CustomerHeaderProps {
  customer: Customer
  summary: CustomerSummary
  onBack: () => void
}

export function CustomerHeader({ customer, summary, onBack }: CustomerHeaderProps) {
  const isDue = summary.status === 'due'
  const isSettled = summary.status === 'settled'
  const isOverpaid = summary.status === 'overpaid'

  return (
    <div className="space-y-4">
      {/* Back Button */}
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 transition"
      >
        <ArrowLeft className="h-4 w-4 text-slate-500" />
        Back to All Transactions
      </button>

      {/* Profile Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          {/* Customer info */}
          <div className="flex items-center gap-4">
            <div
              className={`flex h-14 w-14 items-center justify-center rounded-2xl text-xl font-bold text-white shadow-xs ${
                customer.avatarColor || 'bg-indigo-500'
              }`}
            >
              {customer.name.charAt(0)}
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">{customer.name}</h1>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                {customer.phone && (
                  <span className="flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    {customer.phone}
                  </span>
                )}
                <span>Customer since {customer.createdAt}</span>
              </div>
            </div>
          </div>

          {/* Balance Status Badge & Totals */}
          <div className="flex flex-col items-start md:items-end gap-3">
            <div>
              {isDue && (
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-bold text-rose-700 shadow-2xs">
                  <Wallet className="h-4 w-4" />
                  Balance Due: ${summary.balance.toFixed(2)}
                </span>
              )}
              {isSettled && (
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700 shadow-2xs">
                  <CheckCircle2 className="h-4 w-4" />
                  Fully Paid ✓
                </span>
              )}
              {isOverpaid && (
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700 shadow-2xs">
                  <CheckCircle2 className="h-4 w-4" />
                  Overpaid: ${Math.abs(summary.balance).toFixed(2)}
                </span>
              )}
            </div>

            {/* Sub-totals */}
            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span className="flex items-center gap-1">
                <ShoppingCart className="h-3.5 w-3.5 text-slate-400" />
                Total Purchases: <strong className="text-slate-900">${summary.totalPurchases.toFixed(2)}</strong>
              </span>
              <span className="text-slate-300">•</span>
              <span>
                Total Payments: <strong className="text-emerald-700">${summary.totalPayments.toFixed(2)}</strong>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
