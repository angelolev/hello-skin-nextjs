/**
 * Card Tokenization Service
 * Centralized service for tokenizing credit cards via Boulevard's PCI endpoint
 */

import { validatePaymentInfo } from '@/utils/paymentValidation'
import { parseBoulevardError } from '@/utils/boulevardApiErrors'

interface TokenizeCardParams {
  cardNumber: string
  expDate: string
  cvv: string
  zipCode: string
  cardholderName: string
}

interface TokenizeCardResult {
  success: boolean
  token?: string
  error?: string
}

/**
 * Tokenizes a credit card using Boulevard's PCI-compliant endpoint
 * @param params - Card information and cardholder details
 * @returns Result object with success status, token (if successful), or error message
 */
export async function tokenizeCard(params: TokenizeCardParams): Promise<TokenizeCardResult> {
  // Pre-validate card info before making API call
  const validation = validatePaymentInfo({
    cardNumber: params.cardNumber,
    expDate: params.expDate,
    cvv: params.cvv,
    zipCode: params.zipCode,
  })

  if (!validation.isValid) {
    // Return first validation error
    const firstError = Object.values(validation.errors)[0]
    return {
      success: false,
      error: firstError || 'Invalid payment information',
    }
  }

  // Format expiration date
  const [month, year] = params.expDate.split('-')

  // Prepare request payload for Boulevard PCI endpoint
  const payload = {
    card: {
      name: params.cardholderName,
      number: params.cardNumber.replace(/\D/g, ''), // Remove all non-digits
      cvv: params.cvv,
      exp_month: month,
      exp_year: year,
      address_postal_code: params.zipCode,
    },
  }

  try {
    const response = await fetch('https://pci.boulevard.app/cards/tokenize', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })

    // Check HTTP status
    if (!response.ok) {
      const errorMessage = await parseBoulevardError(
        response,
        'Failed to process card. Please check your card details.',
      )
      return {
        success: false,
        error: errorMessage,
      }
    }

    // Parse successful response
    const result = await response.json()

    if (!result.token) {
      return {
        success: false,
        error: 'Invalid response from payment service. Please try again.',
      }
    }

    return {
      success: true,
      token: result.token,
    }
  } catch (error) {
    console.error('Tokenization error:', error)

    // Check for network errors
    if (error instanceof TypeError && error.message.includes('fetch')) {
      return {
        success: false,
        error: 'Connection error. Please check your internet and try again.',
      }
    }

    return {
      success: false,
      error: 'An unexpected error occurred. Please try again.',
    }
  }
}
