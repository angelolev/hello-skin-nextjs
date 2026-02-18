import { gql } from '@apollo/client'

export const SERVICE_CATEGORY_FIELDS = gql`
  fragment ServiceCategoryFields on ServiceCategory {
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
`
