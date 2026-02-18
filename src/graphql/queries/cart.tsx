import { gql } from '@apollo/client'

export const GET_CART_QUERY = gql`
  query Cart($cartId: String!) {
    cart(id: $cartId) {
      id
      completed_at
      location {
        name
        businessName
        address {
          city
          country
          line1
          line2
          province
          state
        }
      }
      availableCategories {
        categoryType
        description
        disabled
        disabledDescription
        id
        name
        availableItems {
          description
          disabled
          disabledDescription
          id
          listPrice
          name
          ... on CartAvailableBookableItem {
            staffVariants {
              duration
              id
              price
              staff {
                avatar
                bio
                displayName
                firstName
                id
                insertedAt
                lastName
                nickname
                updatedAt
              }
            }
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
      }
      selectedItems {
        discountAmount
        discountCode
        id
        lineTotal
        price
        taxAmount
        item {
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
        addons {
          description
          disabled
          disabledDescription
          id
          listPrice
          name
          ... on CartAvailableBookableItem {
            listDuration
          }
        }
      }
      errors {
        code
        description
        message
      }
    }
  }
`

export const GET_CART_SELECT_ITEM_QUERY = gql`
  query Cart($id: String!) {
    cart(id: $id) {
      clientMessage
      completedAt
      endTime
      expiresAt
      id
      insertedAt
      startTime
      startTimeId
      updatedAt
      location {
        name
        businessName
        address {
          city
          country
          line1
          line2
          province
          state
        }
      }
      selectedItems {
        discountAmount
        discountCode
        id
        lineTotal
        price
        taxAmount
        item {
          description
          disabled
          disabledDescription
          id
          listPrice
          name
          ... on CartAvailableBookableItem {
            staffVariants {
              duration
              id
              price
              staff {
                avatar
                bio
                displayName
                firstName
                id
                insertedAt
                lastName
                nickname
                updatedAt
              }
            }
          }
        }
      }
    }
  }
`
