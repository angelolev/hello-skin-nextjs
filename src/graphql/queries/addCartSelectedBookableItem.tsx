import { gql } from '@apollo/client'

export const ADD_CART_SELECTED_BOOKABLE_ITEM_MUTATION = gql`
  mutation AddCartSelectedBookableItem($cartId: String!, $itemId: String!) {
    addCartSelectedBookableItem(input: { id: $cartId, itemId: $itemId }) {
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
        selectedItems {
          discountAmount
          discountCode
          id
          lineTotal
          price
          taxAmount
          addons {
            description
            disabled
            disabledDescription
            id
            listPrice
            name
            ... on CartAvailableBookableItem {
              description
              disabled
              disabledDescription
              id
              listDuration
              listPrice
              name
              variableDuration
              variablePrice
            }
          }
          item {
            description
            disabled
            disabledDescription
            id
            listPrice
            name
          }
        }
      }
    }
  }
`

export const ADD_CART_SELECTED_PURCHASABLE_ITEM_MUTATION = gql`
  mutation AddCartSelectedPurchasableItem($cartId: String!, $itemId: String!) {
    addCartSelectedPurchasableItem(input: { id: $cartId, itemId: $itemId }) {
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
        selectedItems {
          discountAmount
          discountCode
          id
          lineTotal
          price
          taxAmount
          addons {
            description
            disabled
            disabledDescription
            id
            listPrice
            name
            ... on CartAvailableBookableItem {
              description
              disabled
              disabledDescription
              id
              listDuration
              listPrice
              name
              variableDuration
              variablePrice
            }
          }
          item {
            description
            disabled
            disabledDescription
            id
            listPrice
            name
          }
        }
      }
    }
  }
`
