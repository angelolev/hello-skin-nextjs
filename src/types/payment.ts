export type CartAvailableBookableItem = {
  description: string
  disabled: boolean
  disabledDescription: string
  id: string
  listPrice: number
  name: string
  listDuration?: number
  variableDuration?: boolean
  variablePrice?: boolean
}

export type CartBookableItem = {
  addons: CartAvailableBookableItem[]
  discountAmount: number
  discountCode: string | null
  guestId: string | null
  id: string
  item: CartAvailableBookableItem
  lineTotal: number
  price: number
  taxAmount: number
}

export type CartType = {
  clientMessage: string | null
  completedAt: string | null
  endTime: string | null
  expiresAt: string | null
  id: string
  insertedAt: string
  startTime: string | null
  startTimeId: string | null
  updatedAt: string
  selectedItems: CartBookableItem
}
export interface CartAvailableCategory {
  availableItems: CartAvailableBookableItem[]
  categoryType: string
  description: string | null
  disabled: boolean
  disabledDescription: string
  id: string
  name: string
}

/**
 * Payment Type Definitions
 * Types for payment-related functionality
 */

/**
 * Payment information for card transactions
 */
export interface PaymentInfo {
  cardNumber: string
  expDate: string
  cvv: string
  zipCode: string
  id?: string // For saved cards
}

/**
 * Result of a validation operation
 */
export interface ValidationResult {
  isValid: boolean
  error?: string
}

/**
 * Collection of field-specific validation errors
 */
export interface PaymentValidationErrors {
  cardNumber?: string
  expDate?: string
  cvv?: string
  zipCode?: string
}

/**
 * Result of card tokenization operation
 */
export interface CardTokenizationResult {
  success: boolean
  token?: string
  error?: string
}

/**
 * Parameters for tokenizing a card
 */
export interface TokenizeCardParams {
  cardNumber: string
  expDate: string
  cvv: string
  zipCode: string
  cardholderName: string
}

/**
 * Boulevard API error response structure
 */
export interface BoulevardErrorResponse {
  error?: string
  message?: string
  errors?: Array<{
    field: string
    message: string
  }>
}

/**
 * Formatted error for toast notification
 */
export interface FormattedError {
  title: string
  description: string
}
