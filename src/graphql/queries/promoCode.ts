import { gql } from '@apollo/client'

export const CART_SET_REFERRAL_CODE = gql`
  mutation CartSetReferralCode($id: ID!, $referralCode: String!) {
    cartSetReferralCode(input: { id: $id, referralCode: $referralCode }) {
      offer {
        applied
        code
        id
        name
      }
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
        summary {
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
      }
    }
  }
`

export const ADD_CART_OFFER = gql`
  mutation AddCartOffer($id: ID, $offerCode: String) {
    addCartOffer(input: { id: $id, offerCode: $offerCode }) {
      offer {
        applied
        code
        id
        name
      }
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
        summary {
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
      }
    }
  }
`

export const REMOVE_CART_OFFER = gql`
  mutation RemoveCartOffer($id: ID!, $offerId: String!) {
    removeCartOffer(input: { id: $id, offerId: $offerId }) {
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
        summary {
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
      }
    }
  }
`
