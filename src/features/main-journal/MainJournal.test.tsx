import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { calculateGlobalSummary } from '../core/calculations'
import type { Customer, Transaction } from '../core/types'
import { MainJournal } from './MainJournal'

describe('Main Journal Feature Guardrails (SPEC-FEAT-MAIN)', () => {
  const mockCustomers: Customer[] = [
    {
      id: 'c1',
      name: 'Sophia Martinez',
      phone: '555-1234',
      avatarColor: 'bg-emerald-500',
      createdAt: '2026-08-01',
    },
    {
      id: 'c2',
      name: 'Liam Chen',
      phone: '555-5678',
      avatarColor: 'bg-indigo-500',
      createdAt: '2026-08-05',
    },
  ]

  const mockTransactions: Transaction[] = [
    {
      id: 't1',
      customerId: 'c1',
      customerName: 'Sophia Martinez',
      title: 'Weekly Groceries',
      type: 'purchase',
      amount: 42.5,
      category: 'Groceries',
      date: '2026-09-22',
    },
    {
      id: 't2',
      customerId: 'c1',
      customerName: 'Sophia Martinez',
      title: 'Cash Payment',
      type: 'payment',
      amount: 20.0,
      category: 'Payment',
      date: '2026-09-22',
    },
    {
      id: 't3',
      customerId: 'c2',
      customerName: 'Liam Chen',
      title: 'Espresso Beans',
      type: 'purchase',
      amount: 15.0,
      category: 'Beverages',
      date: '2026-09-21',
    },
  ]

  const mockGlobalSummary = calculateGlobalSummary(mockCustomers, mockTransactions)

  const setup = (customProps = {}) => {
    const onSelectCustomer = vi.fn()
    const onAddTransaction = vi.fn()
    const onDeleteTransaction = vi.fn()
    const onResetData = vi.fn()

    const utils = render(
      <MainJournal
        customers={mockCustomers}
        transactions={mockTransactions}
        globalSummary={mockGlobalSummary}
        onSelectCustomer={onSelectCustomer}
        onAddTransaction={onAddTransaction}
        onDeleteTransaction={onDeleteTransaction}
        onResetData={onResetData}
        {...customProps}
      />,
    )

    return {
      ...utils,
      onSelectCustomer,
      onAddTransaction,
      onDeleteTransaction,
      onResetData,
    }
  }

  describe('G-2.1: AC-1.1 KPI Summary Cards Render', () => {
    it('displays the 4 key summary cards with correct values', () => {
      setup()

      // Total Balance = totalPurchases (42.5+15=57.5) - totalPayments (20) = 37.5
      const balanceCard = screen.getByText(/^total balance$/i).closest('.rounded-xl') as HTMLElement
      expect(within(balanceCard).getByText(/\$37\.50/)).toBeInTheDocument()

      // Total Payments: $20.00
      const paymentCard = screen.getByText(/total payments received/i).closest('.rounded-xl') as HTMLElement
      expect(within(paymentCard).getByText(/\$20\.00/)).toBeInTheDocument()

      // Total Purchases: 42.5 + 15 = 57.50
      const purchaseCard = screen.getByText(/total purchases/i).closest('.rounded-xl') as HTMLElement
      expect(within(purchaseCard).getByText(/\$57\.50/)).toBeInTheDocument()

      // Active Customers: 2
      const customerCard = screen.getByText(/active customers/i).closest('.rounded-xl') as HTMLElement
      expect(within(customerCard).getByText('2')).toBeInTheDocument()
    })
  })

  describe('G-2.2: AC-1.2 Search Filtering', () => {
    it('filters rows live when user types into the search box', () => {
      setup()

      expect(screen.getByText('Weekly Groceries')).toBeInTheDocument()
      expect(screen.getByText('Espresso Beans')).toBeInTheDocument()

      const searchInput = screen.getByPlaceholderText(/search by customer or item/i)
      fireEvent.change(searchInput, { target: { value: 'Liam' } })

      expect(screen.queryByText('Weekly Groceries')).not.toBeInTheDocument()
      expect(screen.getByText('Espresso Beans')).toBeInTheDocument()
    })
  })

  describe('G-2.3: AC-1.3 Type Filter Toggles', () => {
    it('filters rows by Purchases and Payments', () => {
      setup()

      const purchasesTab = screen.getByRole('button', { name: /purchases only/i })
      fireEvent.click(purchasesTab)

      expect(screen.getByText('Weekly Groceries')).toBeInTheDocument()
      expect(screen.getByText('Espresso Beans')).toBeInTheDocument()
      expect(screen.queryByText('Cash Payment')).not.toBeInTheDocument()

      const paymentsTab = screen.getByRole('button', { name: /payments only/i })
      fireEvent.click(paymentsTab)

      expect(screen.queryByText('Weekly Groceries')).not.toBeInTheDocument()
      expect(screen.getByText('Cash Payment')).toBeInTheDocument()
    })
  })

  describe('G-2.5: AC-1.5 Customer Click Navigation Contract', () => {
    it('triggers onSelectCustomer with customerId when customer name/badge is clicked', () => {
      const { onSelectCustomer } = setup()

      // Click on Sophia Martinez
      const customerButtons = screen.getAllByRole('button', { name: /sophia martinez/i })
      fireEvent.click(customerButtons[0])

      expect(onSelectCustomer).toHaveBeenCalledTimes(1)
      expect(onSelectCustomer).toHaveBeenCalledWith('c1')
    })
  })

  describe('G-2.6: AC-1.6 Delete Button Action', () => {
    it('triggers onDeleteTransaction with transaction ID when delete is clicked', () => {
      const { onDeleteTransaction } = setup()

      const deleteButtons = screen.getAllByTitle(/delete transaction/i)
      fireEvent.click(deleteButtons[0])

      expect(onDeleteTransaction).toHaveBeenCalledWith('t1')
    })
  })

  describe('G-2.7: AC-1.7 Empty Search State & Clear Filters', () => {
    it('renders empty state message and clears filters on click', () => {
      setup()

      const searchInput = screen.getByPlaceholderText(/search by customer or item/i)
      fireEvent.change(searchInput, { target: { value: 'NonExistentItem123' } })

      expect(screen.getByText(/no transactions found/i)).toBeInTheDocument()
      const clearBtn = screen.getByRole('button', { name: /clear filters/i })
      fireEvent.click(clearBtn)

      expect(screen.getByText('Weekly Groceries')).toBeInTheDocument()
    })
  })
})
