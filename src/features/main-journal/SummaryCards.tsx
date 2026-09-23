import { DollarSign, ShoppingCart, Users, Wallet } from 'lucide-react'
import type { GlobalSummary } from '../core/types'

interface SummaryCardsProps {
  summary: GlobalSummary
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* 1. Total Balance */}
      <div className={`rounded-xl border p-5 shadow-xs ${
        summary.totalBalance > 0
          ? 'border-amber-200 bg-amber-50/50'
          : summary.totalBalance < 0
          ? 'border-blue-200 bg-blue-50/50'
          : 'border-emerald-200 bg-emerald-50/50'
      }`}>
        <div className="flex items-center justify-between">
          <span className={`text-xs font-semibold uppercase tracking-wider ${
            summary.totalBalance > 0
              ? 'text-amber-800'
              : summary.totalBalance < 0
              ? 'text-blue-800'
              : 'text-emerald-800'
          }`}>
            Total Balance
          </span>
          <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${
            summary.totalBalance > 0
              ? 'bg-amber-100 text-amber-700'
              : summary.totalBalance < 0
              ? 'bg-blue-100 text-blue-700'
              : 'bg-emerald-100 text-emerald-700'
          }`}>
            <Wallet className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className={`text-2xl font-bold tracking-tight ${
            summary.totalBalance > 0
              ? 'text-amber-950'
              : summary.totalBalance < 0
              ? 'text-blue-950'
              : 'text-emerald-950'
          }`}>
            {summary.totalBalance < 0
              ? `-$${Math.abs(summary.totalBalance).toFixed(2)}`
              : `$${summary.totalBalance.toFixed(2)}`}
          </span>
          <span className="text-xs text-slate-500">
            {summary.totalBalance > 0
              ? 'unpaid balance'
              : summary.totalBalance < 0
              ? 'net advance / credit'
              : 'all settled'}
          </span>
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
