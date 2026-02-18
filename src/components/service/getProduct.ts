import {
  APIResponse,
  APIResponseService,
  GroupedProducts,
  GroupedService,
} from '../../types/product'

export const processProductsByCategory = (data: APIResponse): GroupedProducts => {
  return data.data.products.edges.reduce((acc: GroupedProducts, item) => {
    // Check if category name is "Wrinkle Relaxers" and change it to "Wrinkle Relaxer"
    const categoryName =
      item.node.category?.name === 'Wrinkle Relaxers'
        ? 'Wrinkle Relaxer'
        : item.node.category?.name || 'Others' // Handle undefined category

    if (!acc[categoryName]) {
      acc[categoryName] = []
    }
    acc[categoryName].push(item.node)
    return acc
  }, {})
}

export const processServicesByCategory = (data: APIResponseService): GroupedService => {
  return data.data.services.edges.reduce((acc: GroupedService, item) => {
    // Check if category name is "Wrinkle Relaxers" and change it to "Wrinkle Relaxer"
    const categoryName =
      item.node.category?.name === 'Wrinkle Relaxers'
        ? 'Wrinkle Relaxer'
        : item.node.category?.name || 'Others' // Handle undefined category

    if (!acc[categoryName]) {
      acc[categoryName] = []
    }
    acc[categoryName].push(item.node)
    return acc
  }, {})
}
