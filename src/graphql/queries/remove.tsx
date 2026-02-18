import { gql } from '@apollo/client'

export const REMOVE_CART_SELECTED_ITEM_MUTATION = gql`
  mutation RemoveCartSelectedItem($cartId: String!, $itemId: String!) {
    removeCartSelectedItem(input: { id: $cartId, itemId: $itemId }) {
      cart {
        id
        clientMessage
        completedAt
        endTime
        expiresAt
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
          id
          discountAmount
          discountCode
          lineTotal
          price
          taxAmount
          item {
            id
            name
            description
            disabled
            disabledDescription
            listPrice
          }
        }
      }
    }
  }
`
