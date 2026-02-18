'use client'

import { render, screen, fireEvent } from '@testing-library/react'
import { vi } from 'vitest'
import PaymentInputComponent from '../paymentInput'

describe('PaymentInputComponent', () => {
  test('renders label and input with given props', () => {
    render(
      <PaymentInputComponent
        id="card-number"
        title="Credit Card Number"
        placeholder="1234 5678 9012 3456"
        value=""
      />,
    )

    const input = screen.getByLabelText(/Credit Card Number/i)

    expect(input).toBeInTheDocument()
    expect(input).toHaveAttribute('id', 'card-number')
    expect(input).toHaveAttribute('placeholder', '1234 5678 9012 3456')
  })

  test('calls onChange when user types', () => {
    const handleChange = vi.fn()

    render(
      <PaymentInputComponent
        id="card-number"
        title="Credit Card Number"
        placeholder="1234 5678 9012 3456"
        value=""
        onChange={handleChange}
      />,
    )

    const input = screen.getByLabelText(/Credit Card Number/i)

    fireEvent.change(input, { target: { value: '1234' } })

    expect(handleChange).toHaveBeenCalledTimes(1)
  })

  test('clears placeholder on focus and restores it on blur', () => {
    render(
      <PaymentInputComponent
        id="card-number"
        title="Credit Card Number"
        placeholder="1234 5678 9012 3456"
        value=""
      />,
    )

    const input = screen.getByLabelText(/Credit Card Number/i)

    // Initial placeholder
    expect(input).toHaveAttribute('placeholder', '1234 5678 9012 3456')

    // On focus, placeholder should be cleared
    fireEvent.focus(input)
    expect(input).toHaveAttribute('placeholder', '')

    // On blur, placeholder should be restored
    fireEvent.blur(input)
    expect(input).toHaveAttribute('placeholder', '1234 5678 9012 3456')
  })

  test('does not render button when showButton is false', () => {
    render(
      <PaymentInputComponent
        id="promo-code"
        title="Promo or Referral Code"
        placeholder="Have Promo or Referral Code?"
        value=""
        showButton={false}
      />,
    )

    const buttons = screen.queryAllByRole('button')
    expect(buttons.length).toBe(0)
  })

  test('renders button when showButton is true and calls buttonClick on click', () => {
    const handleClick = vi.fn()

    render(
      <PaymentInputComponent
        id="promo-code"
        title="Promo or Referral Code"
        placeholder="Have Promo or Referral Code?"
        value=""
        showButton
        buttonClick={handleClick}
        btnDisable={false}
        isNewDesign
      />,
    )

    const button = screen.getByRole('button', { name: /apply/i })

    expect(button).toBeInTheDocument()
    expect(button).not.toBeDisabled()

    fireEvent.click(button)

    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  test('disables button when btnDisable is true', () => {
    const handleClick = vi.fn()

    render(
      <PaymentInputComponent
        id="promo-code"
        title="Promo or Referral Code"
        placeholder="Have Promo or Referral Code?"
        value=""
        showButton
        buttonClick={handleClick}
        btnDisable
        isNewDesign
      />,
    )

    const button = screen.getByRole('button', { name: /apply/i })

    expect(button).toBeDisabled()

    fireEvent.click(button)

    expect(handleClick).not.toHaveBeenCalled()
  })
})
