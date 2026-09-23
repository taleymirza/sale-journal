import { DollarSign, ShoppingCart, Users, Wallet } from 'lucide-react'
import type { GlobalSummary } from '../core/types'

interface SummaryCardsProps {
  summary: GlobalSummary
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* 1. Total Balance Due */}
      <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-800">
            Total Balance Due
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
            <Wallet className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl font-bold tracking-tight text-amber-950">
            ${summary.totalBalanceDue.toFixed(2)}
          </span>
          <span className="text-xs text-amber-700">unpaid customer tabs</span>
        </div>
      </div>

      {/* 2. Total Payments Received */}
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
            Total Payments Received
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
            <DollarSign className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl font-bold tracking-tight text-emerald-950">
            ${summary.totalPayments.toFixed(2)}
          </span>
          <span className="text-xs text-emerald-700">cash & transfers</span>
        </div>
      </div>

      {/* 3. Total Purchases */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
            Total Purchases
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            <ShoppingCart className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl font-bold tracking-tight text-slate-900">
            ${summary.totalPurchases.toFixed(2)}
          </span>
          <span className="text-xs text-slate-500">goods sold on account</span>
        </div>
      </div>

      {/* 4. Active Customers */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
            Active Customers
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            <Users className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl font-bold tracking-tight text-slate-900">
            {summary.activeCustomerCount}
          </span>
          <span className="text-xs text-slate-500">with activity</span>
        </div>
      </div>
    </div>
  )
}
