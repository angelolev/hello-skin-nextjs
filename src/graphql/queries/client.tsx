import { gql } from '@apollo/client'

export const MY_CREDIT_CARDS_QUERY = gql`
  query MyCreditCards {
    myCreditCards(first: 100) {
      edges {
        node {
          brand
          expMonth
          expYear
          id
          isExpired
          last4
        }
      }
    }
  }
`

export const GET_MY_REFERRAL_CODES = gql`
  query GetMyReferralCodes {
    me {
      id
      referralCodes {
        id
        code
        active
      }
    }
  }
`
