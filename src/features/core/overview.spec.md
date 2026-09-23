# Core System Specification: Customer Transaction Journal

**Document ID:** `SPEC-CORE-001`  
**Location:** `src/features/core/overview.spec.md`  
**Status:** Approved  
**Methodology:** Spec-Driven Development (SDD) with TDD Guardrails  

---

## 1. System Overview

The **Customer Transaction Journal** is a lightweight, responsive web application for store owners, service providers, and freelancers to record customer purchases on account and customer payments.

---

## 2. Universal Terminology Standard

All features, components, variables, and documentation must adhere to these plain-English terms:

| Term | Meaning | Mathematical Sign | Color Scheme |
| :--- | :--- | :--- | :--- |
| **Purchase** | Goods or services taken by the customer to pay for later. | Increases balance due. | 🔴 Coral / Red (`- $XX.XX`) |
| **Payment** | Money handed over or transferred by the customer. | Decreases balance due. | 🟢 Emerald Green (`+ $XX.XX`) |
| **Balance** | $\text{Total Purchases} - \text{Total Payments}$. | • $> 0 \to$ `due`<br>• $= 0 \to$ `settled`<br>• $< 0 \to$ `overpaid` | Amber / Gray / Emerald |

---

## 3. Data Schema & Types

```typescript
export type TransactionType = 'purchase' | 'payment'

export type CustomerBalanceStatus = 'due' | 'settled' | 'overpaid'

export interface Customer {
  id: string
  name: string
  phone?: string
  avatarColor: string
  createdAt: string // YYYY-MM-DD
}

export interface Transaction {
  id: string
  customerId: string
  customerName: string
  title: string
  type: TransactionType
  amount: number // Strictly > 0, rounded to 2 decimal places
  category: string
  date: string // YYYY-MM-DD
  notes?: string
}

export interface CustomerSummary {
  customer: Customer
  totalPurchases: number
  totalPayments: number
  balance: number
  status: CustomerBalanceStatus
  transactionCount: number
}

export interface GlobalSummary {
  totalBalance: number        // Total Purchases - Total Payments
  totalBalanceDue: number     // Total Purchases - Total Payments (synonym for totalBalance)
  totalPayments: number       // Sum of all payments across all customers
  totalPurchases: number      // Sum of all purchases across all customers
  activeCustomerCount: number // Unique customers with >= 1 transaction
  totalTransactions: number
}
```

---

## 4. Mathematical Invariants & Precision Rules

1. **Balance Calculation:**
   - **Customer Balance:** $\text{Balance} = \text{Total Purchases} - \text{Total Payments}$
   - **Global Total Balance:** $\text{Total Balance} = \text{Total Purchases} - \text{Total Payments}$ (mirrored in `totalBalanceDue`)
2. **Status Evaluation:**
   - $\text{Balance} > 0.004 \implies \text{status} = \text{'due'}$
   - $\text{Balance} < -0.004 \implies \text{status} = \text{'overpaid'}$
   - $|\text{Balance}| \le 0.004 \implies \text{status} = \text{'settled'}$
3. **Currency Precision Guard:**
   - All dollar amounts must be rounded using `Math.round(val * 100) / 100` before display or storage to avoid IEEE 754 floating-point errors (e.g., $0.10 + $0.20 = $0.30).
4. **Amount Positivity Invariant:**
   - Every transaction `amount` must be strictly positive ($> 0$). Direction is determined solely by `type`.

---

## 5. Feature Folders & Colocation

| Feature | Feature Folder | Colocated Spec |
| :--- | :--- | :--- |
| **Core Domain** | `src/features/core/` | [overview.spec.md](./overview.spec.md) |
| **Main Journal** | `src/features/main-journal/` | [main-journal.spec.md](../main-journal/main-journal.spec.md) |
| **Customer Journal** | `src/features/customer-journal/` | [customer-journal.spec.md](../customer-journal/customer-journal.spec.md) |
