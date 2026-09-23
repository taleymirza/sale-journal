import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App'

describe('Full Application Flow (App.tsx Integration)', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('navigates seamlessly from Main Journal to Customer Journal and back', () => {
    render(<App />)

    // 1. Initially on Main Journal
    expect(screen.getByText(/customer transaction journal/i)).toBeInTheDocument()
    expect(screen.getByText(/total balance due/i)).toBeInTheDocument()

    // 2. Click on Sophia Martinez
    const sophiaButtons = screen.getAllByRole('button', { name: /sophia martinez/i })
    fireEvent.click(sophiaButtons[0])

    // 3. Now in Sophia's Customer Journal
    expect(screen.getByText(/sophia martinez's journal/i)).toBeInTheDocument()
    expect(screen.getByText(/customer since/i)).toBeInTheDocument()
    expect(screen.getByText(/back to all transactions/i)).toBeInTheDocument()

    // 4. Click Back button
    const backBtn = screen.getByRole('button', { name: /back to all transactions/i })
    fireEvent.click(backBtn)

    // 5. Back on Main Journal
    expect(screen.getByText(/customer transaction journal/i)).toBeInTheDocument()
    expect(screen.getByText(/total balance due/i)).toBeInTheDocument()
  })
})
