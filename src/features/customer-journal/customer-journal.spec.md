# Feature Specification: Customer Journal (Single Customer)

**Document ID:** `SPEC-FEAT-CUST`  
**Location:** `src/features/customer-journal/customer-journal.spec.md`  
**Page Route / View State:** `view = 'customer'`, `selectedCustomerId = string`  
**Parent Core Spec:** [../core/overview.spec.md](../core/overview.spec.md)  
**Status:** Approved  

---

## 1. Feature Purpose

The **Customer Journal** provides a dedicated, isolated ledger for a single customer. It displays their profile, current balance status (`Balance Due`, `Fully Paid`, or `Overpaid`), a quick form to record transactions directly for this customer, and their chronological purchase and payment history.

---

## 2. Layout & UI Hierarchy

1. **Top Navigation Bar:**
   - `← Back to All Transactions` button. Clicking returns immediately to Main Journal.
2. **Customer Profile & Balance Card:**
   - **Left:** Customer avatar with colored initials, Customer Name, Phone number, Joined Date.
   - **Right:** Prominent Balance Badge:
     - If balance $> 0$: `Balance Due: $XX.XX` (Coral / Amber)
     - If balance $= 0$: `Fully Paid ✓` (Emerald / Neutral)
     - If balance $< 0$: `Overpaid: $XX.XX` (Emerald / Blue)
   - **Sub-metrics:** Total Purchases (`$XX.XX`) and Total Payments (`$XX.XX`).
3. **Quick "Add for [Customer Name]" Form:**
   - Pre-fills customer name.
   - Type selector: `[Purchase]` or `[Payment]`.
   - Title / Description input.
   - Amount input ($).
   - Category picker & Date input.
   - `Save Transaction` submit button.
4. **Customer Transaction History:**
   - Displays **only** transactions for this customer, sorted newest first.
   - Each entry shows Date, Title, Category badge, Amount (`+$XX` or `-$XX`), and Delete action.
   - **Empty State:** "No transactions recorded yet for this customer."

---

## 3. Component Contract & Props

```typescript
export interface CustomerJournalProps {
  customer: Customer
  transactions: Transaction[]
  summary: CustomerSummary
  onBack: () => void
  onAddTransaction: (data: Omit<Transaction, 'id' | 'customerName' | 'customerId'>) => void
  onDeleteTransaction: (transactionId: string) => void
}
```

---

## 4. Acceptance Criteria & Test Guardrails

Colocated test suite: `src/features/customer-journal/CustomerJournal.test.tsx`

| Acceptance Criterion | Description | Test Guardrail ID | Test Assertion |
| :--- | :--- | :--- | :--- |
| **AC-2.1** | **Customer Data Isolation Guard** | `G-3.1` | No transactions belonging to other customers appear in the list or calculations. |
| **AC-2.2** | Customer profile & summary metrics | `G-3.2` | Renders customer name, phone, total purchases, and total payments. |
| **AC-2.3** | Balance status badge: `due` | `G-3.3` | Balance $> 0$ renders badge containing `"Balance Due: $XX.XX"`. |
| **AC-2.4** | Balance status badge: `settled` | `G-3.4` | Balance $= 0$ renders badge containing `"Fully Paid"`. |
| **AC-2.5** | Balance status badge: `overpaid` | `G-3.5` | Balance $< 0$ renders badge containing `"Overpaid: $XX.XX"`. |
| **AC-2.6** | Scoped purchase addition | `G-3.6` | Adding a purchase calls `onAddTransaction` with `type: 'purchase'`. |
| **AC-2.7** | Scoped payment addition | `G-3.7` | Adding a payment calls `onAddTransaction` with `type: 'payment'`. |
| **AC-2.8** | Input validation guard | `G-3.8` | Form blocks submission when title is empty or amount is $\le 0$. |
| **AC-2.9** | **Back Navigation Contract** | `G-3.9` | Clicking `← Back to All Transactions` calls `onBack()`. |
