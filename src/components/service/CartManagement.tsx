'use client'

import { useSearchParams } from 'next/navigation'
import { useMutation, useQuery } from '@apollo/client'
import { GET_LOCATION } from '../../graphql/queries/location'
import { GET_CART_QUERY } from '../../graphql/queries/cart'
import { CREATE_CART_MUTATION } from '../../graphql/queries/service'
import { useState, useEffect } from 'react'
import { ADD_CART_SELECTED_BOOKABLE_ITEM_MUTATION } from '../../graphql/queries/AddCartSelectedBookableItem'

export const useHandleCartData = () => {
  const [cartData, setCartData] = useState(null)
  const searchParams = useSearchParams()
  const cartId = localStorage.getItem('cartId')
  // Fetch locations
  const {
    data: locationData,
    loading: locationLoading,
    error: locationError,
  } = useQuery(GET_LOCATION)

  // Create cart mutation
  const [createCart, { data: cartResponse, loading: cartLoading, error: cartError }] =
    useMutation(CREATE_CART_MUTATION)

  const [addCartSelectedBookableItem] = useMutation(ADD_CART_SELECTED_BOOKABLE_ITEM_MUTATION)

  const { refetch } = useQuery(GET_CART_QUERY, {
    variables: { cartId },
    skip: true,
  })

  const handleCart = async () => {
    const cartId = localStorage.getItem('cartId')
    const studio = searchParams.get('location')
    // Prevent duplicate cart creation
    if (cartId) {
      const cartInformation = await refetch({ cartId: cartId })
      return cartInformation
    } else if (!locationData || !studio) {
      return // TODO if Location is not available then we can not create cart so wait dor location to select
    } else {
      const location = locationData.locations.edges.find(
        (x: any) => x.node.name === decodeURIComponent(studio as string),
      )

      if (location) {
        try {
          const createCartData = await createCart({
            variables: { locationId: location.node.id },
          }).then((cartRes) => {
            localStorage.setItem('cartId', cartRes.data.createCart.cart.id)
            return cartRes
          })
          const cartInformation = await refetch({
            cartId: createCartData.data.createCart.cart.id,
          })
          const existingServices = searchParams.get('services')
          if (existingServices) {
            const existingServiceArray = decodeURIComponent(existingServices).split(',')
            const cartAvailableServices = cartInformation.data.cart.availableCategories.find(
              (x: any) => x.name.toLowerCase() === 'services',
            )
            await existingServiceArray.forEach(async (service: string) => {
              const serviceToUpdate = cartAvailableServices.availableItems.find(
                (x: any) => x.name === service,
              )
              if (serviceToUpdate) {
                await addCartSelectedBookableItem({
                  variables: {
                    cartId: localStorage.getItem('cartId'),
                    itemId: serviceToUpdate.id,
                  },
                })
              } else {
                // TODO Update Addons to the cart
              }
            })
          } else {
            return cartInformation
          }
        } catch (err) {
          console.error('Error creating cart:', err)
        }
      }
    }
  }

  return {
    cartData,
    handleCart,
    createCart,
    cartLoading,
    cartError,
  }
}
