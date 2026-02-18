import { gql } from '@apollo/client'

export const SERVICE_CATEGORIES_QUERY = gql`
  query Services {
    services(first: 100) {
      edges {
        cursor
        node {
          active
          addon
          categoryId
          createdAt
          defaultDuration
          defaultPrice
          description
          externalId
          id
          name
          sortPath
          updatedAt
          category {
            active
            createdAt
            id
            name
            sortPath
            updatedAt
          }
        }
      }
    }
  }
`

export const CREATE_CART_MUTATION = gql`
  mutation CreateCart($locationId: String!) {
    createCart(input: { locationId: $locationId }) {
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
