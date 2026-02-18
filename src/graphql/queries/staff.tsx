import { gql } from '@apollo/client'

export const GET_STAFF_QUERY = gql`
  query Cart($id: ID!, $itemId: ID!) {
    cart(id: $id) {
      __typename
      id
      availableItem(id: $itemId) {
        __typename
        ... on CartAvailableBookableItem {
          staffVariants {
            __typename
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
              role {
                id
                name
              }
            }
          }
        }
      }
    }
  }
`
