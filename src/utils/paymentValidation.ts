/**
 * Payment Validation Utilities
 * Provides comprehensive validation for payment card information
 */

export interface ValidationResult {
  isValid: boolean
  error?: string
}

export interface PaymentInfo {
  cardNumber: string
  expDate: string
  cvv: string
  zipCode: string
  id?: string
}

/**
 * Implements the Luhn algorithm for credit card validation
 * @param cardNumber - Card number string (digits only)
 * @returns true if card number passes Luhn check
 */
function luhnCheck(cardNumber: string): boolean {
  let sum = 0
  let isEven = false

  // Process digits from right to left
  for (let i = cardNumber.length - 1; i >= 0; i--) {
    let digit = parseInt(cardNumber[i])

    if (isEven) {
      digit *= 2
      if (digit > 9) {
        digit -= 9
      }
    }

    sum += digit
    isEven = !isEven
  }

  return sum % 10 === 0
}

/**
 * Validates credit card number format and checksum
 * @param cardNumber - Raw card number (may include spaces/dashes)
 * @returns Validation result with error message if invalid
 */
export function validateCardNumber(cardNumber: string): ValidationResult {
  const cleaned = cardNumber.replace(/\D/g, '')

  // Check if empty
  if (!cleaned) {
    return { isValid: false, error: 'Card number is required' }
  }

  // Check length (13-19 digits for various card types)
  if (cleaned.length < 13 || cleaned.length > 19) {
    return { isValid: false, error: 'Card number must be 13-19 digits' }
  }

  // Luhn algorithm check
  if (!luhnCheck(cleaned)) {
    return { isValid: false, error: 'This card number appears to be invalid' }
  }

  return { isValid: true }
}

/**
 * Validates expiration date format and checks if card is expired
 * @param expDate - Expiration date in MM-YYYY format
 * @returns Validation result with error message if invalid
 */
export function validateExpirationDate(expDate: string): ValidationResult {
  if (!expDate) {
    return { isValid: false, error: 'Expiration date is required' }
  }

  const match = expDate.match(/^(\d{2})-(\d{4})$/)

  if (!match) {
    return { isValid: false, error: 'Please use MM-YYYY format (e.g., 12-2025)' }
  }

  const month = parseInt(match[1])
  const year = parseInt(match[2])

  if (month < 1 || month > 12) {
    return { isValid: false, error: 'Please enter a valid month (01-12)' }
  }

  const now = new Date()
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth() + 1

  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return { isValid: false, error: 'This card has expired' }
  }

  return { isValid: true }
}

/**
 * Validates CVV/CVC security code
 * @param cvv - CVV code (3-4 digits)
 * @returns Validation result with error message if invalid
 */
export function validateCVV(cvv: string): ValidationResult {
  if (!cvv) {
    return { isValid: false, error: 'CVV is required' }
  }

  if (!/^\d{3,4}$/.test(cvv)) {
    return { isValid: false, error: 'CVV must be 3 or 4 digits' }
  }

  return { isValid: true }
}

/**
 * Validates US postal code (ZIP code)
 * @param zipCode - ZIP code (5 digits or 5+4 format)
 * @returns Validation result with error message if invalid
 */
export function validatePostalCode(zipCode: string): ValidationResult {
  if (!zipCode) {
    return { isValid: false, error: 'ZIP code is required' }
  }

  // US ZIP code: 5 digits or 5+4 format
  if (!/^\d{5}(-?\d{4})?$/.test(zipCode.trim())) {
    return { isValid: false, error: 'Please enter a valid 5-digit ZIP code' }
  }

  return { isValid: true }
}

/**
 * Validates complete payment information
 * @param paymentInfo - Payment information object
 * @returns Object with overall validity and field-specific errors
 */
export function validatePaymentInfo(paymentInfo: PaymentInfo): {
  isValid: boolean
  errors: Record<string, string>
} {
  const errors: Record<string, string> = {}

  // Validate card number
  const cardResult = validateCardNumber(paymentInfo.cardNumber)
  if (!cardResult.isValid && cardResult.error) {
    errors.cardNumber = cardResult.error
  }

  // Validate expiration date
  const expResult = validateExpirationDate(paymentInfo.expDate)
  if (!expResult.isValid && expResult.error) {
    errors.expDate = expResult.error
  }

  // Validate CVV
  const cvvResult = validateCVV(paymentInfo.cvv)
  if (!cvvResult.isValid && cvvResult.error) {
    errors.cvv = cvvResult.error
  }

  // Validate postal code
  const zipResult = validatePostalCode(paymentInfo.zipCode)
  if (!zipResult.isValid && zipResult.error) {
    errors.zipCode = zipResult.error
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  }
}
