import { gql } from '@apollo/client'

export const SERVICE_FIELDS = gql`
  fragment ServiceFields on Service {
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
  }
`
