'use client'

import { useSearchParams } from 'next/navigation'
import { useCallback } from 'react'
import { CartBookableItem, CartType } from '../types/payment'
import { useAddCartSelectedBookableItem } from './useAddCartSelectedBookableItem '

interface UseAddItemToCartProps {
  cartId: string | undefined
  toUpdateAddons: string[]
  toggleAddon: (addon: any) => void
  setCartSelectedAddons: (addons: CartBookableItem[]) => void
  setCartSelectedItems: (items: CartBookableItem[]) => void
  setServiceAddons: (item: CartBookableItem | null) => void
  setallCartInfo: (cart: CartType) => void
  setSearchParams: (params: any) => void
  setLoadingAddons: (val: boolean) => void
  setIsLoadingAddRemoveService: (val: boolean) => void
  setAddonPrice: (price: number) => void
  refetch: () => Promise<any>
}

export function useAddItemToCart({
  cartId,
  toUpdateAddons,
  toggleAddon,
  setCartSelectedAddons,
  setCartSelectedItems,
  setServiceAddons,
  setallCartInfo,
  setSearchParams,
  setLoadingAddons,
  setIsLoadingAddRemoveService,
  setAddonPrice,
  refetch,
}: UseAddItemToCartProps) {
  const searchParams = useSearchParams()
  const { addCartSelectedBookableItem } = useAddCartSelectedBookableItem({
    toUpdateAddons,
    toggleAddon,
  })

  const handleAddCartSelectedBookableItem = useCallback(
    async (itemId: string, type: string, name: string) => {
      try {
        const response = await addCartSelectedBookableItem({
          variables: {
            cartId: cartId,
            itemId: itemId,
          },
        })
        refetch()
        if (response) {
          const remainingItems = response.data.addCartSelectedBookableItem.cart.selectedItems
          const currentParams = Object.fromEntries([...searchParams])

          if (remainingItems.length > 0) {
            const remainingServiceList = remainingItems.map(
              (x: { item: { name: string } }) => x.item.name,
            )
            currentParams['services'] = encodeURIComponent(remainingServiceList.toString())
            setSearchParams(currentParams)
          } else {
            delete currentParams['services']
          }
          setIsLoadingAddRemoveService(false)
        }

        const refetchResponse = await refetch()
        const fetchedData = refetchResponse?.data

        const selectedAddons = fetchedData?.cart?.selectedItems?.filter(
          (list: CartBookableItem) => list.addons.length === 0,
        )
        setCartSelectedAddons(selectedAddons)

        const updatedCart = response.data.addCartSelectedBookableItem.cart
        setallCartInfo(updatedCart)
        setCartSelectedItems(fetchedData?.cart?.selectedItems)

        if (type === 'addons') {
          const item = updatedCart.selectedItems
            .sort((a: CartBookableItem, b: CartBookableItem) =>
              b.item.name.localeCompare(a.item.name),
            )
            .find((find: CartBookableItem) => find.item.name === name)
          setAddonPrice(item?.lineTotal)
        } else {
          const filterAddons = updatedCart.selectedItems.find(
            (list: CartBookableItem) => list.item.id === itemId,
          )
          setServiceAddons(filterAddons)
        }

        setLoadingAddons(false)
      } catch {
        setLoadingAddons(false)
      }
    },
    [
      addCartSelectedBookableItem,
      cartId,
      searchParams,
      refetch,
      setSearchParams,
      setIsLoadingAddRemoveService,
      setCartSelectedAddons,
      setCartSelectedItems,
      setServiceAddons,
      setallCartInfo,
      setAddonPrice,
      setLoadingAddons,
    ],
  )

  return { handleAddCartSelectedBookableItem }
}
