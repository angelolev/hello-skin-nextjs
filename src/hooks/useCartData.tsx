'use client'

import { useSearchParams } from 'next/navigation'
import { useQuery } from '@apollo/client'
import { CartAvailableBookableItem, CartBookableItem } from '../types/payment'
import { useAddCartSelectedBookableItem } from './useAddCartSelectedBookableItem '
import { GET_CART_QUERY } from '../graphql/queries/cart'
import { LocationInterface } from '../components/service'
export const WRINKLE_RELAXER_PACKAGE_PART = 'Free Wrinkle Relaxer'

export const WRINKLE_RELAXER = 'Wrinkle Relaxer'
export const XEOMIN = 'Xeomin'
export const DIAMOND_GLOW_FACIAL = 'Diamond Glow Facial'
export const BIO_FILLERS = 'Bio Fillers'
export const TIXEL_SKIN_TIGHTENING_RENEWAL = 'Tixel: Skin Tightening & Renewal'
export const CO2_LASER_SKIN_RESURFACING = 'CO2 Laser Skin Resurfacing'

export function useCartData({
  cartId,
  serviceId,
  toUpdateAddons,
  toggleAddon,
  setCurrectLocation,
  setToUpdateAddons,
  setCartSelectedAddons,
  setCartSelectedItems,
  setSelectMatchedAddons,
  setServiceAddons,
  setStoreServiceSelectedItem,
  setServiceDetailsFilter,
}: {
  cartId?: string
  serviceId?: string
  toUpdateAddons: string[]
  toggleAddon: (addon: any) => void
  setCurrectLocation: (value: LocationInterface | null) => void
  setToUpdateAddons: React.Dispatch<React.SetStateAction<string[]>>
  setCartSelectedAddons: (value: CartBookableItem[]) => void
  setCartSelectedItems: (value: CartBookableItem[]) => void
  setSelectMatchedAddons: (value: CartBookableItem | null) => void
  setServiceAddons: (value: CartBookableItem | null) => void
  setStoreServiceSelectedItem: (value: CartAvailableBookableItem | null) => void
  setServiceDetailsFilter: (value: CartAvailableBookableItem[]) => void
}) {
  const searchParams = useSearchParams()

  const { addCartSelectedBookableItem } = useAddCartSelectedBookableItem({
    toUpdateAddons,
    toggleAddon,
    setCartSelectedItems,
    initialLoad: true,
  })
  // ========= BEGIN ORDER SECTION =========
  const KEYWORDS = [
    'In-Depth Facial Analysis & Consultation', // always first
    'Wrinkle Relaxer',
    'Diamond Glow',
    'Bio Filler',
    'Tixel',
  ] as const

  const getKeywordRank = (name: string): number => {
    const idx = KEYWORDS.findIndex((kw) => name.includes(kw))
    return idx === -1 ? KEYWORDS.length : idx // non‑matches come last
  }

  const sortByPreferredOrder = (a: CartAvailableBookableItem, b: CartAvailableBookableItem) =>
    getKeywordRank(a.name) - getKeywordRank(b.name)
  // =========  END ORDER SECTION  =========

  const { data: ourCartData, refetch } = useQuery(GET_CART_QUERY, {
    fetchPolicy: 'cache-and-network',
    variables: { cartId },
    skip: !cartId,
    onCompleted: async (fetchedData) => {
      const existingServices = decodeURIComponent(searchParams.get('services') as string)

      setCurrectLocation(fetchedData?.cart?.location)
      const selectedAddons = fetchedData.cart.selectedItems?.filter(
        (list: CartBookableItem) => list.addons.length === 0,
      )
      setCartSelectedAddons(selectedAddons)
      setCartSelectedItems(fetchedData.cart.selectedItems)

      /* ---------- handle remaining URL services ---------- */
      if (existingServices) {
        const existingServiceArray = existingServices.split(',')
        let remainingItems: string[] = []

        if (fetchedData?.cart?.selectedItems.length > 0) {
          remainingItems = existingServiceArray.filter(
            (str) =>
              !fetchedData.cart.selectedItems.some(
                (obj: { item: { name: string } }) => obj.item.name === str,
              ),
          )
        } else {
          remainingItems = existingServiceArray
        }
        if (remainingItems.length > 0) {
          for (const service of remainingItems) {
            const cartService = fetchedData.cart.availableCategories?.find(
              (x: { name: string }) => x.name.toLowerCase() === 'services',
            )
            const cartFacialService = fetchedData.cart.availableCategories?.find(
              (x: { name: string }) => x.name.toLowerCase() === 'facial analysis',
            )
            const serviceToUpdate = cartService?.availableItems.find(
              (x: { name: string }) => x.name === service,
            )
            const serviceToFacialUpdate = cartFacialService?.availableItems.find(
              (x: { name: string }) => x.name === service,
            )
            if (serviceToUpdate) {
              await addCartSelectedBookableItem({
                variables: { cartId, itemId: serviceToUpdate.id },
              })
            } else {
              setToUpdateAddons((prev) => [...prev, service])
            }

            if (serviceToFacialUpdate) {
              await addCartSelectedBookableItem({
                variables: { cartId, itemId: serviceToFacialUpdate.id },
              })
            } else {
              setToUpdateAddons((prev) => [...prev, service])
            }
          }
        }
      }

      /* ---------- build & sort available items ---------- */
      const filteredCategories = fetchedData.cart.availableCategories.filter(
        (c: { categoryType: string }) => c.categoryType === 'SERVICE',
      )

      const priorityCategory = filteredCategories.find(
        (c: { availableItems: CartAvailableBookableItem[] }) =>
          c.availableItems.some((item) => item.name === 'In-Depth Facial Analysis & Consultation'),
      )

      let allAvailableItems: CartAvailableBookableItem[] = []
      if (priorityCategory) {
        allAvailableItems = [...priorityCategory.availableItems]
      }

      filteredCategories.forEach((c: { availableItems: CartAvailableBookableItem[] }) => {
        if (c !== priorityCategory) {
          allAvailableItems.push(...c.availableItems)
        }
      })

      // sort using includes‑based ranking
      allAvailableItems.sort(sortByPreferredOrder)

      /* ---------- handle addon/match logic ---------- */
      if (serviceId !== '') {
        const filterAddons = fetchedData.cart.selectedItems.find(
          (list: CartBookableItem) => list.item.id === serviceId,
        )

        const matchedAddons = filterAddons?.addons
          .map(
            (addon: { name: string }) =>
              fetchedData.cart.selectedItems.find(
                (item: CartBookableItem) => item.item.name === addon.name,
              ) || null,
          )
          .filter((item: CartBookableItem | null) => item !== null)

        if (matchedAddons?.length) {
          setSelectMatchedAddons(matchedAddons[0])
        }

        setServiceAddons(filterAddons)
        setStoreServiceSelectedItem(filterAddons?.item)
      }

      /* ---------- expose final list ---------- */
      setServiceDetailsFilter(allAvailableItems)
    },
  })

  return { ourCartData, refetch }
}
