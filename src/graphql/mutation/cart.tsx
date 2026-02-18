import { gql } from '@apollo/client'

export const CHECKOUT_CART_MUTATION = gql`
  mutation CheckoutCart($id: ID!) {
    checkoutCart(input: { id: $id }) {
      cart {
        id
        completedAt
        errors {
          code
          description
          message
        }
      }
      appointments {
        appointmentId
        clientId
        forCartOwner
      }
    }
  }
`

export const ADD_PRODUCT_TO_CART = gql`
  mutation AddCartSelectedBookableItem($cartId: ID!, $itemId: ID!) {
    addCartSelectedBookableItem(input: { id: $cartId, itemId: $itemId }) {
      cart {
        id
        selectedItems {
          discountAmount
          id
          lineTotal
          price
          addons {
            description
            disabled
            disabledDescription
            id
            listPrice
            name
            ... on CartAvailableBookableItem {
              listDurationRange {
                max
                min
                variable
              }
            }
          }
          item {
            description
            id
            listPrice
            name
            disabled
            ... on CartAvailableBookableItem {
              listDurationRange {
                max
                min
                variable
              }
            }
          }
        }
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
      }
    }
  }
`
