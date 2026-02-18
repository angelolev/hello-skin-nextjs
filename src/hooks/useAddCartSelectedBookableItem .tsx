'use client'

import { useMutation } from '@apollo/client'
import { ADD_CART_SELECTED_BOOKABLE_ITEM_MUTATION } from '../graphql/queries/addCartSelectedBookableItem'
import { CartBookableItem } from '../types/payment'

export function useAddCartSelectedBookableItem({
  toUpdateAddons,
  toggleAddon,
  setCartSelectedItems,
  initialLoad = false,
}: {
  toUpdateAddons: string[]
  toggleAddon: (item: any) => void
  setCartSelectedItems?: (value: CartBookableItem[]) => void
  initialLoad?: boolean
}) {
  const [addCartSelectedBookableItem] = useMutation(ADD_CART_SELECTED_BOOKABLE_ITEM_MUTATION, {
    onCompleted(data, clientOptions) {
      const uniqueAddons = [...new Set(toUpdateAddons)]

      if (uniqueAddons.length > 0) {
        uniqueAddons.forEach((addon) => {
          const addonService = data?.addCartSelectedBookableItem?.cart?.selectedItems?.find(
            (x: { item: { id: string } }) => x.item.id === clientOptions?.variables?.itemId,
          )

          const addonItem = addonService?.addons?.find((x: { name: string }) => x.name === addon)

          if (addonItem) {
            toggleAddon(addonItem)
          }
        })
      }
      if (initialLoad) {
        const selectedAddons = data?.addCartSelectedBookableItem?.cart?.selectedItems?.filter(
          (list: CartBookableItem) => list.addons.length === 0,
        )
        if (setCartSelectedItems) {
          setCartSelectedItems(selectedAddons)
        }
      }
    },
  })

  return { addCartSelectedBookableItem }
}
