/**
 * Boulevard API Error Handling Utilities
 * Parses and formats error messages from Boulevard API responses
 */

/**
 * Maps HTTP status codes to user-friendly error messages
 * @param status - HTTP status code
 * @param defaultMsg - Default message if status not specifically mapped
 * @returns User-friendly error message
 */
function getHttpStatusMessage(status: number, defaultMsg: string): string {
  switch (status) {
    case 400:
      return 'Invalid card information. Please check your card details.'
    case 402:
      return 'Card declined. Please use a different payment method.'
    case 422:
      return 'Invalid payment information. Please verify your card details.'
    case 500:
    case 502:
    case 503:
      return 'Payment service temporarily unavailable. Please try again in a moment.'
    case 504:
      return 'Request timed out. Please try again.'
    default:
      return defaultMsg
  }
}

/**
 * Parses Boulevard API error responses and returns user-friendly message
 * @param response - Fetch Response object from Boulevard API
 * @param defaultMessage - Fallback message if parsing fails
 * @returns Promise resolving to formatted error message
 */
export async function parseBoulevardError(
  response: Response,
  defaultMessage = 'Payment processing failed',
): Promise<string> {
  // Fall back to HTTP status code mapping (never expose raw API error bodies to users)
  return getHttpStatusMessage(response.status, defaultMessage)
}

/**
 * Formats Boulevard API errors for display in toast notifications
 * @param error - Error object or message
 * @returns Formatted error object with title and description
 */
export function formatBoulevardErrorForToast(error: unknown): {
  title: string
  description: string
} {
  if (error instanceof Error || typeof error === 'string') {
    return {
      title: 'Payment Processing Failed',
      description: 'Please check your payment details and try again.',
    }
  }

  return {
    title: 'Payment Processing Failed',
    description: 'An unexpected error occurred. Please try again.',
  }
}
