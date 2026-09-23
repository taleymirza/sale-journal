import { useState } from 'react'
import { useJournal } from './features/core/useJournal'
import { CustomerJournal } from './features/customer-journal/CustomerJournal'
import { MainJournal } from './features/main-journal/MainJournal'

export function App() {
  const {
    customers,
    transactions,
    globalSummary,
    getCustomerSummary,
    addCustomer,
    addTransaction,
    deleteTransaction,
    resetToDemoData,
  } = useJournal()

  const [view, setView] = useState<'main' | 'customer'>('main')
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null)

  const handleSelectCustomer = (customerId: string) => {
    setSelectedCustomerId(customerId)
    setView('customer')
  }

  const handleBackToMain = () => {
    setView('main')
    setSelectedCustomerId(null)
  }

  const selectedCustomer = selectedCustomerId
    ? customers.find((c) => c.id === selectedCustomerId)
    : null

  const selectedSummary = selectedCustomerId
    ? getCustomerSummary(selectedCustomerId)
    : null

  if (view === 'customer' && selectedCustomer && selectedSummary) {
    return (
      <CustomerJournal
        customer={selectedCustomer}
        transactions={transactions}
        summary={selectedSummary}
        onBack={handleBackToMain}
        onAddTransaction={(data) =>
          addTransaction({
            ...data,
            customerId: selectedCustomer.id,
          })
        }
        onDeleteTransaction={deleteTransaction}
      />
    )
  }

  return (
    <MainJournal
      customers={customers}
      transactions={transactions}
      globalSummary={globalSummary}
      onSelectCustomer={handleSelectCustomer}
      onAddTransaction={addTransaction}
      onDeleteTransaction={deleteTransaction}
      onResetData={resetToDemoData}
      onAddCustomer={addCustomer}
    />
  )
}

export default App
