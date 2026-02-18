'use client'

import { useSearchParams } from 'next/navigation'
import { useMutation, useQuery } from '@apollo/client'
import { useDispatch } from 'react-redux'
import { GET_LOCATION } from '../graphql/queries/location'
import { setCartId } from '../redux/reducers/cartReducer'
import { CREATE_CART_MUTATION } from '../graphql/queries/service'

export function useCreateCartOnLocation({
  cartId,
  refetch,
}: {
  cartId: string | undefined
  refetch: () => void
}) {
  const dispatch = useDispatch()
  const searchParams = useSearchParams()
  const [createCart] = useMutation(CREATE_CART_MUTATION)
  const query = useQuery(GET_LOCATION, {
    onCompleted: async (data) => {
      if (!cartId) {
        const location = data.locations.edges.find(
          (x: { node: { name: string } }) =>
            x.node.name === decodeURIComponent(searchParams.get('location') as string),
        )

        if (!location) return

        try {
          const response = await createCart({
            variables: {
              locationId: location.node.id,
            },
          })

          const newCartId = response?.data?.createCart?.cart?.id

          if (newCartId) {
            localStorage.setItem('cartId', newCartId)
            dispatch(setCartId({ cartId: newCartId }))
            refetch()
          }
        } catch (err) {
          console.error('Error creating cart:', err)
        }
      }
    },
    onError: () => {
      // Optional: handle or log error
    },
    skip: !!cartId, // Skip if cartId already exists
    fetchPolicy: 'no-cache',
  })

  return query
}
