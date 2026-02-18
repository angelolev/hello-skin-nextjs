import { gql } from '@apollo/client'

export const SELECT_CART_PAYMENT_METHOD = gql`
  mutation SelectCartPaymentMethod($id: String!, $paymentMethodId: String!) {
    selectCartPaymentMethod(input: { id: $id, paymentMethodId: $paymentMethodId }) {
      cart {
        clientMessage
        completedAt
        endTime
        expiresAt
        id
        insertedAt
        startTime
        startTimeId
        updatedAt
        errors {
          code
          description
          message
        }
      }
    }
  }
`
