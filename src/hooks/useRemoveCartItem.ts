'use client'

import { useSearchParams } from 'next/navigation'
import { useMutation } from '@apollo/client'
import { useCallback } from 'react'
import { CartBookableItem } from '../types/payment'
import { REMOVE_CART_SELECTED_ITEM_MUTATION } from '../graphql/queries/remove'

interface UseRemoveCartItemProps {
  cartId: string | undefined
  cartSelectedItems: CartBookableItem[]
  refetch: () => Promise<any>
  setSearchParams: (params: any) => void
  setCartSelectedItems: (items: CartBookableItem[]) => void
  setCartSelectedAddons: (addons: CartBookableItem[]) => void
  setisRemoveAddons: (val: boolean) => void
  setIsLoadingAddRemoveService: (val: boolean) => void
  setLoadingAddons: (val: boolean) => void
  setAddonPrice: (price: number) => void
}

export function useRemoveCartItem({
  cartId,
  cartSelectedItems,
  refetch,
  setSearchParams,
  setCartSelectedItems,
  setCartSelectedAddons,
  setisRemoveAddons,
  setIsLoadingAddRemoveService,
  setLoadingAddons,
  setAddonPrice,
}: UseRemoveCartItemProps) {
  const searchParams = useSearchParams()

  const [removeCartItem] = useMutation(REMOVE_CART_SELECTED_ITEM_MUTATION)

  const handleRemoveItem = useCallback(
    async (itemId: string) => {
      setisRemoveAddons(false)
      const findRemoveId = cartSelectedItems.find(
        (list: CartBookableItem) => list.item.id === itemId,
      )

      if (findRemoveId) {
        try {
          const removeCartDetail = await removeCartItem({
            variables: {
              cartId: cartId,
              itemId: findRemoveId?.id,
            },
          })

          if (removeCartDetail) {
            const remainingItems = removeCartDetail.data.removeCartSelectedItem.cart.selectedItems
            const currentParams = Object.fromEntries([...searchParams])

            if (remainingItems.length > 0) {
              const remainingServiceList = remainingItems.map(
                (x: { item: { name: string } }) => x.item.name,
              )
              currentParams['services'] = encodeURIComponent(remainingServiceList.toString())
              setSearchParams(currentParams)
            } else {
              currentParams['services'] = ''
              setSearchParams(currentParams)
            }
          }

          const refetchResponse = await refetch()
          const fetchedData = refetchResponse?.data

          const selectedAddons = fetchedData?.cart?.selectedItems?.filter(
            (list: CartBookableItem) => list.addons.length === 0,
          )

          setCartSelectedAddons(selectedAddons)
          setCartSelectedItems(fetchedData?.cart?.selectedItems)
          setLoadingAddons(false)
          setIsLoadingAddRemoveService(false)
          setAddonPrice(0)
        } catch {
          setLoadingAddons(false)
        }
      } else {
        setLoadingAddons(false)
      }
    },
    [
      cartId,
      cartSelectedItems,
      refetch,
      searchParams,
      removeCartItem,
      setSearchParams,
      setCartSelectedItems,
      setCartSelectedAddons,
      setisRemoveAddons,
      setLoadingAddons,
      setIsLoadingAddRemoveService,
      setAddonPrice,
    ],
  )

  return { handleRemoveItem }
}
