'use client'

import { gql } from '@apollo/client'
// import { CART_FIELDS } from "../fragment/summaryFragment";

// export const MY_CREDIT_CARDS_QUERY = gql`
//   query MyCreditCards($cartId: ID!) {
//     cart(id: $cartId) {
//       ...CartFields
//     }
//   }
//   ${CART_FIELDS}
// `;

// import { gql, useQuery } from "@apollo/client";

export const MyCreditCards = gql`
  query MyCreditCards($id: String!) {
    cart(id: $id) {
      id
      selectedItems {
        addons {
          description
          disabled
          disabledDescription
          id
          listPrice
          name
        }
        ... on CartPurchasableItem {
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
          }
          item {
            description
            disabled
            disabledDescription
            id
            listPrice
            membershipAgreementRequired
            name
          }
        }
        ... on CartBookableItem {
          discountAmount
          discountCode
          guestId
          id
          lineTotal
          price
          taxAmount
          item {
            description
            disabled
            disabledDescription
            listDuration
            listPrice
            name
            variableDuration
            variablePrice
            id
          }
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
        }
      }
      offers {
        applied
        code
        id
        name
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
`

export const MyBookingSummary = gql`
  query MyBookingSummary($id: String!) {
    cart(id: $id) {
      location {
        allowOnlineBooking
        allowOnlineRescheduling
        arrivalInstructions
        avatar
        businessName
        contactEmail
        coordinates
        externalId
        googlePlaceId
        id
        insertedAt
        isRemote
        name
        phoneNumber
        showLocationHours
        showPrepaidUnitPurchasesInOrderEmails
        tz
        updatedAt
        website
        address {
          city
          country
          line1
          line2
          province
          state
          zip
        }
      }
      selectedItems {
        ... on CartPurchasableItem {
          discountAmount
          discountCode
          id
          lineTotal
          price
          taxAmount
          item {
            id
            name
          }
          addons {
            description
            disabled
            disabledDescription
            id
            listPrice
            name
          }
        }
        ... on CartBookableItem {
          discountAmount
          discountCode
          guestId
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
          }
          item {
            description
            disabled
            disabledDescription
            listDuration
            listPrice
            name
            variableDuration
            variablePrice
            id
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
`
