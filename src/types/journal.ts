export type TransactionType = 'inflow' | 'outflow'

export interface Consumer {
  id: string
  name: string
  phone?: string
  avatarColor: string
  createdAt: string
}

export interface Transaction {
  id: string
  consumerId: string
  consumerName: string
  title: string
  type: TransactionType // 'inflow' = customer payment received; 'outflow' = customer purchase on tab/credit
  amount: number
  category: string
  date: string // YYYY-MM-DD
  notes?: string
}

export interface ConsumerSummary {
  consumer: Consumer
  totalPaid: number
  totalPurchased: number
  netBalance: number // positive = owes money (receivable); negative = credit in customer's favor; 0 = settled
  transactionCount: number
}
