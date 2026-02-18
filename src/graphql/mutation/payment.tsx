import { gql } from '@apollo/client'

// Define the GraphQL mutation
export const ADD_CART_CARD_PAYMENT_METHOD = gql`
  mutation AddCartCardPaymentMethod($id: String!, $token: String!, $select: Boolean!) {
    addCartCardPaymentMethod(input: { id: $id, token: $token, select: $select }) {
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
      }
    }
  }
`

export const CREATE_CREDIT_CARD_MUTATION = gql`
  mutation CreateCreditCard($nickname: String!, $vaultToken: String!) {
    createCreditCard(card: { nickname: $nickname, vaultToken: $vaultToken }) {
      creditCard {
        brand
        expMonth
        expYear
        id
        isExpired
        last4
      }
    }
  }
`

export const UPDATE_APPOINTMENT_TAG = gql`
  mutation appointmentAddTags($cartId: String!, $id: String!, $tagIds: [ID!]!) {
    appointmentAddTags(input: { cartId: $cartId, id: $id, tagIds: $tagIds }) {
      success
    }
  }
`
