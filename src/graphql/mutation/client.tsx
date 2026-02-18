import { gql } from '@apollo/client'

export const SEND_VERIFICATION_CODE_MUTATION = gql`
  mutation ClientPasswordlessAuthSendVerificationCodeToSms(
    $phoneNumber: String!
    $requestSource: String!
  ) {
    clientPasswordlessAuthSendVerificationCodeToSms(
      input: { phoneNumber: $phoneNumber, requestSource: $requestSource }
    ) {
      obfuscatedPhoneNumber
      requestId
    }
  }
`

export const UPDATE_CART_USER_INFORMATION_MUTATION = gql`
  mutation UpdateCart(
    $id: ID!
    $email: String!
    $firstName: String!
    $lastName: String!
    $phoneNumber: String!
  ) {
    updateCart(
      input: {
        id: $id
        clientInformation: {
          email: $email
          firstName: $firstName
          lastName: $lastName
          phoneNumber: $phoneNumber
        }
      }
    ) {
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
        clientInformation {
          email
          externalId
          firstName
          lastName
          phoneNumber
        }
      }
    }
  }
`

export const SEND_CART_OWNERSHIP_CODE_MUTATION = gql`
  mutation SendCartOwnershipCodeBySms($mobilePhone: String!) {
    sendCartOwnershipCodeBySms(input: { mobilePhone: $mobilePhone }) {
      cartOwnershipCodeId
    }
  }
`

export const CREATE_CLIENT_MUTATION = gql`
  mutation CreateClient(
    $mobilePhone: String!
    $firstName: String!
    $lastName: String!
    $email: String!
  ) {
    createClient(
      input: {
        mobilePhone: $mobilePhone
        firstName: $firstName
        lastName: $lastName
        email: $email
      }
    ) {
      client {
        id
      }
    }
  }
`

export const UPDATE_CART_AND_TAKE_OWNERSHIP = gql`
  mutation UpdateCartAndTakeOwnership(
    $email: String!
    $firstName: String!
    $lastName: String!
    $phoneNumber: String!
    $cartId: String!
    $cartOwnershipCodeId: String!
    $cartOwnershipCodeValue: Int!
  ) {
    updateCart(
      input: {
        clientInformation: {
          email: $email
          firstName: $firstName
          lastName: $lastName
          phoneNumber: $phoneNumber
        }
        id: $cartId
      }
    ) {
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
    takeCartOwnershipByCode(
      input: {
        cartId: $cartId
        cartOwnershipCodeId: $cartOwnershipCodeId
        cartOwnershipCodeValue: $cartOwnershipCodeValue
      }
    ) {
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

export const TAKE_CART_OWNERSHIP = gql`
  mutation TakeCartOwnership($cartId: String!) {
    takeCartOwnership(input: { id: $cartId }) {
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

export const CLIENT_PASSWORDLESS_AUTH_SIGNIN = gql`
  mutation ClientPasswordlessAuthSignIn($code: String!, $requestId: String!) {
    clientPasswordlessAuthSignIn(input: { code: $code, requestId: $requestId }) {
      token
      client {
        dob
        email
        firstName
        id
        insertedAt
        lastName
        mobilePhone
        name
        pronoun
        upcomingAppointmentCount
        updatedAt
      }
    }
  }
`

export const MULTI_CLIENT_PASSWORDLESS_AUTH_SIGNIN = gql`
  mutation ClientPasswordlessAuthMultiClientSignIn($code: String!, $requestId: String!) {
    clientPasswordlessAuthMultiClientSignIn(input: { code: $code, requestId: $requestId }) {
      clients {
        token
        client {
          dob
          email
          firstName
          id
          insertedAt
          lastName
          mobilePhone
          name
          pronoun
          upcomingAppointmentCount
          updatedAt
        }
      }
    }
  }
`

export const TAKE_CART_OWNERSHIP_BY_CODE = gql`
  mutation TakeCartOwnershipByCode(
    $cartId: String!
    $cartOwnershipCodeId: String!
    $cartOwnershipCodeValue: String!
  ) {
    takeCartOwnershipByCode(
      input: {
        cartId: $cartId
        cartOwnershipCodeId: $cartOwnershipCodeId
        cartOwnershipCodeValue: $cartOwnershipCodeValue
      }
    ) {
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

const UPDATE_CART_CLIENT_INFORMATION = gql`
  mutation UpdateCart(
    $id: String!
    $email: String!
    $firstName: String!
    $lastName: String!
    $phoneNumber: String!
  ) {
    updateCart(
      input: {
        id: $id
        clientInformation: {
          email: $email
          firstName: $firstName
          lastName: $lastName
          phoneNumber: $phoneNumber
        }
      }
    ) {
      cart {
        id
      }
    }
  }
`

export const CREATE_CLIENT_NOTE = gql`
  mutation CreateClientNote($text: String!, $type: String!) {
    createClientNote(input: { text: $text, type: $type }) {
      clientNote {
        id
        insertedAt
        text
        type
        updatedAt
      }
    }
  }
`
