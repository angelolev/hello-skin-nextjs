'use client'

import { useMutation, useQuery } from '@apollo/client'
import { useCallback, useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { usePathname, useSearchParams } from 'next/navigation'
import { ADD_PRODUCT_TO_CART } from '@/graphql/mutation/cart'
import { GET_CART_QUERY } from '@/graphql/queries/cart'
import { GET_LOCATION } from '@/graphql/queries/location'
import { CREATE_CART_MUTATION } from '@/graphql/queries/service'
import { useAppSelector } from '@/hooks/useAppSelector'
import { setCartId } from '@/redux/reducers/cartReducer'
import { setAllLocation } from '@/redux/reducers/locationReducer'
import { setPromoCode } from '@/redux/reducers/promoCodeReducer'
import { getStateNameByCode } from '@/utils/usState'
import LogoSpinner from '@/components/loading/logoSpinner'
import NavbarComponent from '@/components/navbar'
import ReferralBanner, { REFERRAL_BANNER_HEIGHT } from '@/components/shared/ReferralBanner'
import { treatments } from '@/components/service/treatments'
import { AnimatePresence } from 'framer-motion'
import AnimatedRoute from '@/components/shared/AnimatedRoute'
import ContentWrapper from '@/components/shared/ContentWrapper'

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const dispatch = useDispatch()
  const [canRenderChild, setCanRenderChild] = useState(false)
  const [createCart] = useMutation(CREATE_CART_MUTATION)
  const [addProductToCart] = useMutation(ADD_PRODUCT_TO_CART)
  const cart = useAppSelector((state) => state.cart)
  const promoCode = useAppSelector((state) => state.promoCode.promo_code)
  const { refetch: refetchCartData } = useQuery(GET_CART_QUERY, {
    skip: true,
    variables: {
      cartId: cart.cartId,
    },
  })
  const { data: locationData, loading: locationLoading, refetch } = useQuery(GET_LOCATION)

  // Dispatch all locations to Redux so child components can access them
  useEffect(() => {
    if (!locationLoading && locationData) {
      dispatch(setAllLocation(locationData))
    }
  }, [locationLoading, locationData, dispatch])

  const getLocation = useCallback((data: any, targetState: string, targetName: string) => {
    return data?.locations?.edges
      ?.map((edge: any) => edge.node)
      ?.find(
        (node: any) =>
          getStateNameByCode(node?.address?.state) === targetState && node?.name === targetName,
      )
  }, [])

  // Helper to get all params from searchParams
  const allParams = useCallback(
    (transformer?: (value: string) => string) => {
      const obj: Record<string, string> = {}
      searchParams.forEach((value, key) => {
        obj[key] = transformer ? transformer(value) : value
      })
      return obj
    },
    [searchParams],
  )

  // Helper to read param values split by delimiter
  const readParamValues = useCallback(
    (key: string, delimiter: string = ';', transformer?: (value: string) => string) => {
      const value = searchParams.get(key)
      if (!value || value === 'null') return null
      return value.split(delimiter).map((v) => (transformer ? transformer(v) : v))
    },
    [searchParams],
  )

  useEffect(
    () => {
      async function handler() {
        const locationResponse = await refetch()

        const params = allParams(decodeURIComponent)
        const { state, location, subcategory, category, referral_code } = params

        // Set referral code IMMEDIATELY, before any early returns
        if (referral_code) {
          dispatch(setPromoCode(referral_code))
        }

        const queryItems = readParamValues('items', undefined, decodeURIComponent)

        // State and Location present, create a cart
        if (!state || !location) {
          return
        }

        const fetchedLocation = getLocation(locationResponse.data, state, location)

        if (!fetchedLocation) return

        let cartId = cart.cartId

        if (!cartId) {
          await createCart({
            variables: {
              locationId: fetchedLocation?.id,
            },
            onCompleted: (data: any) => {
              cartId = data.createCart.cart.id
              dispatch(
                setCartId({
                  cartId: data.createCart.cart.id,
                  latitude: String(fetchedLocation.coordinates.latitude),
                  longitude: String(fetchedLocation.coordinates.longitude),
                  state: String(fetchedLocation.name),
                  locationTz: String(fetchedLocation?.tz),
                }),
              )
            },
          })
        }

        if (!cartId) return
        localStorage.setItem('cartId', cartId)

        const { data: cartData } = await refetchCartData({
          cartId,
        })

        const treatment = treatments.find((t: any) => {
          return t.slug === category
        })
        const subcategoryData = treatment?.subCategories?.find((t: any) => {
          return t.title.toLowerCase() === subcategory?.toLowerCase()
        })
        const userSelectedItem: Array<any> = cartData?.cart?.selectedItems ?? []

        const selectdItem = cartData?.cart?.availableCategories?.find(
          (item: any) =>
            item.name && item.name.toLowerCase() === subcategory && subcategory.toLowerCase(),
        )

        const totalAvailableItems: any[] = []
        cartData.cart.availableCategories.forEach((single: any) => {
          totalAvailableItems.push(...single.availableItems)
        })

        for (const queryItem of queryItems ?? []) {
          const availableItem = totalAvailableItems?.find(
            (item: any) => item.name.toLowerCase() === queryItem?.toLowerCase(),
          )
          const isItemAlreadyInCart = userSelectedItem.some(
            (item: any) => item.item.id === availableItem.id,
          )

          if (!isItemAlreadyInCart) {
            if (availableItem?.id)
              await addProductToCart({
                variables: {
                  cartId: cartId,
                  itemId: availableItem.id,
                },
              })
          }
        }

        if (subcategoryData) {
          dispatch(
            setCartId({
              serviceDetailId: subcategoryData.id,
            }),
          )
        } else if (treatment) {
          dispatch(
            setCartId({
              serviceDetailId: treatment.slug,
            }),
          )
        }
      }
      handler().finally(() => setCanRenderChild(true))
    },
    [
      // Dependencies intentionally left empty to match original behavior
    ],
  )

  return (
    <>
      <ReferralBanner />
      <div className="max-w-[1440px] w-full relative px-5 mx-auto">
        <div
          className="overflow-hidden overflow-y-scroll no-scrollbar scrollIphone px-0"
          style={{ height: promoCode ? `calc(100dvh - ${REFERRAL_BANNER_HEIGHT})` : '100dvh' }}
        >
          <NavbarComponent />
          {canRenderChild ? (
            <AnimatePresence mode="wait">
              <AnimatedRoute key={pathname}>
                <ContentWrapper maxWidth="standard">{children}</ContentWrapper>
              </AnimatedRoute>
            </AnimatePresence>
          ) : (
            <div className="w-full h-full flex justify-center items-center max-w-[992px] mx-auto">
              <LogoSpinner isFullHeight />
            </div>
          )}
        </div>
      </div>
    </>
  )
}
