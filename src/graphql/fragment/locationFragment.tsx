import { gql } from '@apollo/client'

export const LOCATION_FIELDS = gql`
  fragment LocationFields on Location {
    id
    name
    contactEmail
    phoneNumber
    avatar
    googlePlaceId
    showPrepaidUnitPurchasesInOrderEmails
    coordinates
    tz
    address {
      city
      country
      line1
      line2
      province
      state
      zip
    }
    hours {
      finish {
        hour
        minute
      }
    }
  }
`
