import { gql } from '@apollo/client'

export const RESERVE_CART_BOOKABLE_ITEMS = gql`
  mutation ReserveCartBookableItems($bookableTimeId: String!, $id: String!) {
    reserveCartBookableItems(input: { bookableTimeId: $bookableTimeId, id: $id }) {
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
        selectedItems {
          discountAmount
          discountCode
          id
          lineTotal
          price
          taxAmount
        }
      }
    }
  }
`
