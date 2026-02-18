/**
 * Centralized error sanitization utility.
 * Prevents raw GraphQL / API error messages from leaking to end users.
 */

/** Patterns matched against the raw error message (case-insensitive). */
const ERROR_MAP: Array<{ pattern: RegExp; userMessage: string }> = [
  // ── Promo / referral codes ──
  {
    pattern: /first[- ]?time client/i,
    userMessage: 'This code is only available for first-time clients.',
  },
  {
    pattern: /offer.*(not found|invalid|expired|does not exist)/i,
    userMessage: 'This promo code is invalid or has expired.',
  },
  {
    pattern: /referral.*(not found|invalid|expired|does not exist)/i,
    userMessage: 'This referral code is invalid or has expired.',
  },
  {
    pattern: /code.*(not found|invalid|expired|does not exist)/i,
    userMessage: 'The code you entered is invalid or has expired.',
  },

  // ── Payment / checkout ──
  {
    pattern: /card.*(decline|reject)/i,
    userMessage: 'Your card was declined. Please try a different payment method.',
  },
  {
    pattern: /insufficient (funds|balance)/i,
    userMessage: 'Insufficient balance. Please try a different payment method.',
  },
  {
    pattern: /payment method.*(invalid|not found|expired)/i,
    userMessage: 'The selected payment method is no longer valid. Please use a different one.',
  },
  {
    pattern: /checkout.*fail/i,
    userMessage: 'Checkout failed. Please try again.',
  },

  // ── Cart / booking ──
  {
    pattern: /cart.*(not found|expired|invalid)/i,
    userMessage: 'Your session has expired. Please start a new booking.',
  },
  {
    pattern: /time.*no longer available/i,
    userMessage: 'This time slot is no longer available. Please choose another time.',
  },
  {
    pattern: /already (booked|reserved)/i,
    userMessage: 'This slot has already been booked. Please choose another time.',
  },
  {
    pattern: /reserve.*fail/i,
    userMessage: 'Unable to reserve this time slot. Please try again.',
  },

  // ── Auth / OTP ──
  {
    pattern: /verification.*code.*(invalid|incorrect|expired|wrong)/i,
    userMessage: 'The verification code is incorrect or has expired. Please try again.',
  },
  {
    pattern: /no clients returned/i,
    userMessage: 'Verification failed. Please try again.',
  },
  {
    pattern: /unauthorized|unauthenticated|not authenticated/i,
    userMessage: 'Your session has expired. Please sign in again.',
  },

  // ── Client / account ──
  {
    pattern: /phone.*(invalid|number)/i,
    userMessage: 'Please enter a valid phone number.',
  },
  {
    pattern: /email.*(invalid|already|exists|taken)/i,
    userMessage: 'There was an issue with the email provided. Please check and try again.',
  },
  {
    pattern: /client.*(not found|does not exist)/i,
    userMessage: 'Account not found. Please check your information.',
  },

  // ── Network / server ──
  {
    pattern: /network|fetch|ECONNREFUSED|timeout|timed out/i,
    userMessage: 'Connection issue. Please check your internet and try again.',
  },
  {
    pattern: /internal server error|500|502|503|504/i,
    userMessage: 'Something went wrong on our end. Please try again in a moment.',
  },
]

/**
 * Sanitise a raw error into a user-friendly message.
 *
 * @param error  – The caught error (Error, ApolloError, string, or unknown).
 * @param fallback – Fallback message when no pattern matches.
 * @returns A safe, user-facing string.
 */
export function sanitizeErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  const raw = extractRawMessage(error)
  if (!raw) return fallback

  for (const { pattern, userMessage } of ERROR_MAP) {
    if (pattern.test(raw)) return userMessage
  }

  return fallback
}

/**
 * Extract the best available message string from an unknown error value.
 */
function extractRawMessage(error: unknown): string {
  if (!error) return ''

  if (typeof error === 'string') return error

  if (typeof error === 'object' && error !== null) {
    const err = error as Record<string, unknown>

    // Apollo GraphQL errors
    if (Array.isArray(err.graphQLErrors) && err.graphQLErrors.length > 0) {
      const firstError = err.graphQLErrors[0] as Record<string, unknown> | undefined
      return (typeof firstError?.message === 'string' ? firstError.message : '') ?? ''
    }

    // Standard Error / ApolloError
    if (typeof err.message === 'string') return err.message
  }

  return ''
}
