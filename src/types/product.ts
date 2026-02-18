export type ProductNode = {
  active: boolean
  category?: { id: string; name: string } | null
  id: string
  name: string
  unitPrice: number
  description?: string | null
}
export type ServiceNode = {
  category: {
    active: boolean
    id: string
    name: string
  }
  categoryId: string
  defaultPrice: number
  description: string
  id: string
  name: string
}
export type APIResponse = {
  data: {
    products: {
      edges: { node: ProductNode }[]
    }
  }
}
export type APIResponseService = {
  data: {
    services: {
      edges: { node: ServiceNode }[]
    }
  }
}

export type GroupedProducts = Record<string, ProductNode[]>
export type GroupedService = Record<string, ServiceNode[]>
