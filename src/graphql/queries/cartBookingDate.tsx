import { gql } from '@apollo/client'

export const GET_CART_BOOKABLE_DATES = gql`
  query CartBookableDates($id: String!) {
    cartBookableDates(id: $id) {
      date
    }
  }
`
