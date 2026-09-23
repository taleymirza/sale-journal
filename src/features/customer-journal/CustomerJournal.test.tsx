import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { calculateCustomerSummary } from '../core/calculations'
import type { Customer, Transaction } from '../core/types'
import { CustomerJournal } from './CustomerJournal'

describe('Customer Journal Feature Guardrails (SPEC-FEAT-CUST)', () => {
  const mockCustomer: Customer = {
    id: 'c1',
    name: 'Sophia Martinez',
    phone: '+1 (555) 234-8901',
    avatarColor: 'bg-emerald-500',
    createdAt: '2026-08-15',
  }

  const mockTransactions: Transaction[] = [
    {
      id: 't1',
      customerId: 'c1',
      customerName: 'Sophia Martinez',
      title: 'Weekly Fresh Produce',
      type: 'purchase',
      amount: 42.5,
      category: 'Groceries',
      date: '2026-09-22',
      notes: 'Organic apples and milk',
    },
    {
      id: 't2',
      customerId: 'c1',
      customerName: 'Sophia Martinez',
      title: 'Counter Cash Payment',
      type: 'payment',
      amount: 20.0,
      category: 'Payment',
      date: '2026-09-22',
    },
    // Transaction belonging to another customer to test data isolation
    {
      id: 't_other',
      customerId: 'c2',
      customerName: 'Liam Chen',
      title: 'Liam Sourdough Bread',
      type: 'purchase',
      amount: 15.0,
      category: 'Bakery',
      date: '2026-09-21',
    },
  ]

  const setup = (customTxs = mockTransactions) => {
    const onBack = vi.fn()
    const onAddTransaction = vi.fn()
    const onDeleteTransaction = vi.fn()

    const summary = calculateCustomerSummary(mockCustomer, customTxs)

    const utils = render(
      <CustomerJournal
        customer={mockCustomer}
        transactions={customTxs}
        summary={summary}
        onBack={onBack}
        onAddTransaction={onAddTransaction}
        onDeleteTransaction={onDeleteTransaction}
      />,
    )

    return {
      ...utils,
      summary,
      onBack,
      onAddTransaction,
      onDeleteTransaction,
    }
  }

  describe('G-3.1: AC-2.1 Customer Data Isolation Guard', () => {
    it('only renders transactions for this customer and strictly hides other customer data', () => {
      setup()

      expect(screen.getByText('Weekly Fresh Produce')).toBeInTheDocument()
      expect(screen.getByText('Counter Cash Payment')).toBeInTheDocument()

      // Liam's transaction must NEVER appear
      expect(screen.queryByText('Liam Sourdough Bread')).not.toBeInTheDocument()
    })
  })

  describe('G-3.2 - G-3.5: Profile & Dynamic Status Badges', () => {
    it('displays customer details and "Balance Due" badge when balance > 0', () => {
      setup()

      expect(screen.getAllByText('Sophia Martinez')[0]).toBeInTheDocument()
      expect(screen.getByText('+1 (555) 234-8901')).toBeInTheDocument()

      // Balance = 42.50 - 20.00 = 22.50 due
      expect(screen.getByText(/balance due: \$22\.50/i)).toBeInTheDocument()
      expect(screen.getByText(/total purchases/i)).toBeInTheDocument()
      expect(screen.getAllByText(/\$42\.50/)[0]).toBeInTheDocument()
      expect(screen.getByText(/total payments/i)).toBeInTheDocument()
      expect(screen.getAllByText(/\$20\.00/)[0]).toBeInTheDocument()
    })

    it('renders "Fully Paid" badge when balance is 0', () => {
      const settledTxs: Transaction[] = [
        {
          id: 't1',
          customerId: 'c1',
          customerName: 'Sophia Martinez',
          title: 'Order',
          type: 'purchase',
          amount: 30.0,
          category: 'Bakery',
          date: '2026-09-22',
        },
        {
          id: 't2',
          customerId: 'c1',
          customerName: 'Sophia Martinez',
          title: 'Payment',
          type: 'payment',
          amount: 30.0,
          category: 'Payment',
          date: '2026-09-22',
        },
      ]

      setup(settledTxs)
      expect(screen.getByText(/fully paid/i)).toBeInTheDocument()
    })

    it('renders "Overpaid" badge when balance is negative', () => {
      const overpaidTxs: Transaction[] = [
        {
          id: 't1',
          customerId: 'c1',
          customerName: 'Sophia Martinez',
          title: 'Deposit',
          type: 'payment',
          amount: 50.0,
          category: 'Payment',
          date: '2026-09-20',
        },
      ]

      setup(overpaidTxs)
      expect(screen.getByText(/overpaid: \$50\.00/i)).toBeInTheDocument()
    })
  })

  describe('G-3.6 & G-3.7: Scoped Transaction Form', () => {
    it('submits a new purchase for this customer with valid inputs', () => {
      const { onAddTransaction } = setup()

      const titleInput = screen.getByPlaceholderText(/item name or description/i)
      const amountInput = screen.getByPlaceholderText(/0\.00/i)
      const submitBtn = screen.getByRole('button', { name: /save to customer/i })

      fireEvent.change(titleInput, { target: { value: 'Organic Honey' } })
      fireEvent.change(amountInput, { target: { value: '12.50' } })
      fireEvent.click(submitBtn)

      expect(onAddTransaction).toHaveBeenCalledTimes(1)
      expect(onAddTransaction).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Organic Honey',
          amount: 12.5,
          type: 'purchase',
        }),
      )
    })

    it('submits a new payment when payment toggle is selected', () => {
      const { onAddTransaction } = setup()

      const paymentToggle = screen.getByRole('button', { name: /record payment/i })
      fireEvent.click(paymentToggle)

      const titleInput = screen.getByPlaceholderText(/item name or description/i)
      const amountInput = screen.getByPlaceholderText(/0\.00/i)
      const submitBtn = screen.getByRole('button', { name: /save to customer/i })

      fireEvent.change(titleInput, { target: { value: 'Cash Deposit' } })
      fireEvent.change(amountInput, { target: { value: '50.00' } })
      fireEvent.click(submitBtn)

      expect(onAddTransaction).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Cash Deposit',
          amount: 50.0,
          type: 'payment',
        }),
      )
    })
  })

  describe('G-3.8: Input Validation Guard', () => {
    it('does not submit when title is empty or amount is invalid', () => {
      const { onAddTransaction } = setup()

      const submitBtn = screen.getByRole('button', { name: /save to customer/i })
      fireEvent.click(submitBtn)

      expect(onAddTransaction).not.toHaveBeenCalled()
    })
  })

  describe('G-3.9: AC-2.9 Back Navigation Contract', () => {
    it('calls onBack when clicking "Back to All Transactions"', () => {
      const { onBack } = setup()

      const backBtn = screen.getByRole('button', { name: /back to all transactions/i })
      fireEvent.click(backBtn)

      expect(onBack).toHaveBeenCalledTimes(1)
    })
  })
})
