import { gql } from '@apollo/client'

export const GET_CART_BOOKABLE_TIMES = gql`
  query CartBookableTimes($id: String!, $searchDate: String!) {
    cartBookableTimes(id: $id, searchDate: $searchDate) {
      id
      score
      startTime
    }
  }
`
