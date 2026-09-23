# Feature Specification: Main Journal (All Transactions)

**Document ID:** `SPEC-FEAT-MAIN`  
**Location:** `src/features/main-journal/main-journal.spec.md`  
**Page Route / View State:** `view = 'main'`  
**Parent Core Spec:** [../core/overview.spec.md](../core/overview.spec.md)  
**Status:** Approved  

---

## 1. Feature Purpose

The **Main Journal** provides the primary store dashboard displaying aggregate activity, financial totals, and a chronological stream of transactions across all customers. It allows quick filtering and serves as the launchpad into individual customer journals.

---

## 2. Layout & UI Hierarchy

1. **Header Bar:**
   - App Logo & Title: `📓 Customer Transaction Journal`
   - Primary Action Buttons:
     - 🛒 `+ Add Purchase` (Opens modal pre-selected to 'purchase')
     - 💵 `+ Record Payment` (Opens modal pre-selected to 'payment')
     - 🔄 `Reset Demo Data` (Restores initial seed data)
2. **Summary KPI Cards (4 Cards):**
   - **Total Balance:** Net store balance ($\text{Total Purchases} - \text{Total Payments}$). Displays `$XX.XX` (amber, "unpaid balance") when $> 0$, `-$XX.XX` (blue, "net advance / credit") when $< 0$, or `$0.00` (emerald, "all settled") when $= 0$.
   - **Total Payments Received:** Total cash collected (`$XX.XX` in emerald).
   - **Total Purchases:** Total value of goods sold on credit (`$XX.XX`).
   - **Active Customers:** Count of customers with at least one transaction.
3. **Filter & Search Toolbar:**
   - **Search Input:** Real-time text filter matching transaction title or customer name.
   - **Type Segmented Control:** `[All Activity]`, `[Purchases Only]`, `[Payments Only]`.
   - **Category Dropdown:** Dynamic category filter.
4. **Transactions Table / Feed:**
   - Columns:
     - **Date:** Formatted `MMM D, YYYY` (e.g., `Sep 22, 2026`).
     - **Customer Name (Clickable!):** Avatar initials + name. **Clicking navigates to Customer Journal.**
     - **Description:** Transaction title with category tag.
     - **Amount:** Purchases show `- $XX.XX` (coral/red), Payments show `+ $XX.XX` (emerald green).
     - **Actions:** Delete button.
5. **Empty State:**
   - Shown when search or filters return 0 results, includes a "Clear Filters" button.

---

## 3. Component Contract & Props

```typescript
export interface MainJournalProps {
  transactions: Transaction[]
  customers: Customer[]
  globalSummary: GlobalSummary
  onSelectCustomer: (customerId: string) => void
  onAddTransaction: (data: Omit<Transaction, 'id' | 'customerName'>) => void
  onDeleteTransaction: (transactionId: string) => void
  onResetData: () => void
}
```

---

## 4. Acceptance Criteria & Test Guardrails

Colocated test suite: `src/features/main-journal/MainJournal.test.tsx`

| Acceptance Criterion | Description | Test Guardrail ID | Test Assertion |
| :--- | :--- | :--- | :--- |
| **AC-1.1** | KPI Summary cards render accurately | `G-2.1` | Displays exact `totalBalance` (and `totalBalanceDue`), `totalPayments`, `totalPurchases`, and `activeCustomerCount`. |
| **AC-1.2** | Search filters rows live | `G-2.2` | Typing query matches customer name or title case-insensitively. |
| **AC-1.3** | Type filter toggles rows | `G-2.3` | Selecting `purchase` hides payments; selecting `payment` hides purchases. |
| **AC-1.4** | Category dropdown filters rows | `G-2.4` | Selecting category displays only matching items. |
| **AC-1.5** | **Customer Click Navigation Contract** | `G-2.5` | Clicking customer name or avatar calls `onSelectCustomer(customerId)`. |
| **AC-1.6** | Delete button action | `G-2.6` | Clicking delete icon calls `onDeleteTransaction(transactionId)`. |
| **AC-1.7** | Empty state handling | `G-2.7` | Unmatched search query displays empty message and "Clear Filters" button. |
