import { gql } from '@apollo/client'

export const SUMMARY_FIELDS = gql`
  fragment SummaryFields on CartSummary {
    deposit
    depositAmount
    depositFeeAmount
    discountAmount
    feeAmount
    gratuityAmount
    paymentMethodRequired
    roundingAmount
    subtotal
    taxAmount
    total
  }
`

export const CART_FIELDS = gql`
  fragment CartFields on Cart {
    clientMessage
    completedAt
    endTime
    expiresAt
    id
    insertedAt
    updatedAt
    summary {
      ...SummaryFields
    }
  }
  ${SUMMARY_FIELDS}
`
