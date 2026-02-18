'use client'

import { useRouter, usePathname } from 'next/navigation'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import ConfirmYourAppointment, { PaymentInfo } from '../confirm_your_appointment'

const mockDispatch = vi.fn()
const mockState = {
  cart: {
    cartId: 'cart-123',
    bookedTime: new Date().toISOString(),
    locationTz: 'America/New_York',
    studio: 'Test Studio',
  },
  promoCode: {
    promo_code: '',
  },
}

vi.mock('react-redux', () => ({
  useDispatch: () => mockDispatch,
  useSelector: (selector: any) => selector(mockState),
}))

const mockRouter = { push: vi.fn(), replace: vi.fn(), back: vi.fn() }

vi.mock('next/navigation', () => ({
  useRouter: () => mockRouter,
  usePathname: () => '/v2-confirm-your-appointment',
  useSearchParams: () => new URLSearchParams(),
}))

vi.mock('@apollo/client', async () => {
  const actual = await vi.importActual<typeof import('@apollo/client')>('@apollo/client')

  return {
    ...actual,

    useQuery: () => ({
      data: {
        cart: {
          summary: {},
          offers: [],
          availableCategories: [],
          selectedItems: [],
        },
        myCreditCards: {
          edges: [],
        },
      },
      refetch: vi.fn(),
    }),

    useLazyQuery: () => [
      vi.fn(),
      {
        data: {
          cart: {
            summary: {},
            offers: [],
            availableCategories: [],
            selectedItems: [],
          },
        },
        refetch: vi.fn(),
      },
    ],

    useMutation: () => [vi.fn()],
  }
})

const mockToast = vi.fn()

vi.mock('@/hooks/useToast', () => ({
  useToast: () => mockToast,
}))

describe('ConfirmYourAppointment', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // @ts-expect-error - allow global fetch mock
    global.fetch = vi.fn()
  })

  it('disables Book Appointment when new card fields are empty', () => {
    render(<ConfirmYourAppointment onContinue={() => {}} />)

    const buttons = screen.getAllByRole('button', { name: /book appointment/i })
    expect(buttons[0]).toBeDisabled()
    expect(buttons[1]).toBeDisabled()
  })

  it('does not call fetch when clicking Book Appointment with empty card info', () => {
    render(<ConfirmYourAppointment onContinue={() => {}} />)

    const buttons = screen.getAllByRole('button', { name: /book appointment/i })
    const desktopButton = buttons[0]

    expect(desktopButton).toBeDisabled()

    fireEvent.click(desktopButton)

    expect(global.fetch).not.toHaveBeenCalled()
  })

  it('enables Book Appointment when using a saved card (id present)', () => {
    const savedCardInfo: PaymentInfo = {
      cardNumber: '',
      expDate: '',
      cvv: '',
      zipCode: '',
      id: 'saved-card-id',
    }

    render(<ConfirmYourAppointment onContinue={() => {}} initialPaymentInfo={savedCardInfo} />)

    const buttons = screen.getAllByRole('button', { name: /book appointment/i })
    const desktopButton = buttons[0]

    expect(desktopButton).not.toBeDisabled()
  })
})
