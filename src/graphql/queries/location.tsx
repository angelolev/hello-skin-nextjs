import { gql } from '@apollo/client'
import { LOCATION_FIELDS } from '../fragment/locationFragment' // Adjust the path to where your fragment is located

export const GET_LOCATION = gql`
  query Locations {
    locations(first: 100) {
      edges {
        node {
          ...LocationFields
        }
      }
    }
  }
  ${LOCATION_FIELDS}
`
