'use client'

import { usePathname } from 'next/navigation'
import { useMutation, useQuery } from '@apollo/client'
import { useCallback, useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { ADD_PRODUCT_TO_CART } from '../../graphql/mutation/cart'
import { GET_CART_QUERY } from '../../graphql/queries/cart'
import { GET_LOCATION } from '../../graphql/queries/location'
import { CREATE_CART_MUTATION } from '../../graphql/queries/service'
import { useAppSelector } from '../../hooks/useAppSelector'
import { useUrlParams } from '../../hooks/useUrlParams'
import { setCartId } from '../../redux/reducers/cartReducer'
import { setPromoCode } from '../../redux/reducers/promoCodeReducer'
import { getStateNameByCode } from '../../utils/usState'
import LogoSpinner from '../loading/logoSpinner'
import NavbarComponent from '../navbar'
import ReferralBanner, { REFERRAL_BANNER_HEIGHT } from '../shared/ReferralBanner'
import { treatments } from '../service/treatments'
import { AnimatePresence } from 'framer-motion'
import AnimatedRoute from '../shared/AnimatedRoute'
import ContentWrapper from '../shared/ContentWrapper'

const LayoutComponent = () => {
  const pathname = usePathname()
  const dispatch = useDispatch()
  const { allParams, readParamValues } = useUrlParams()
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
  const { refetch } = useQuery(GET_LOCATION)

  const getLocation = useCallback((data: any, targetState: string, targetName: string) => {
    return data?.locations?.edges
      ?.map((edge: any) => edge.node)
      ?.find(
        (node: any) =>
          getStateNameByCode(node?.address?.state) === targetState && node?.name === targetName,
      )
  }, [])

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
            onCompleted: (data) => {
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

        const treatment = treatments.find((t) => {
          return t.slug === category
        })
        const subcategoryData = treatment?.subCategories?.find((t) => {
          return t.title.toLowerCase() === subcategory?.toLowerCase()
        })
        const userSelectedItem: Array<string> = cartData?.cart?.selectedItems ?? []

        const selectdItem = cartData?.cart?.availableCategories?.find(
          (item) =>
            item.name && item.name.toLowerCase() === subcategory && subcategory.toLowerCase(),
        )

        const totalAvailableItems = []
        cartData.cart.availableCategories.forEach((single) => {
          totalAvailableItems.push(...single.availableItems)
        })

        for (const queryItem of queryItems ?? []) {
          const availableItem = totalAvailableItems?.find(
            (item) => item.name.toLowerCase() === queryItem?.toLowerCase(),
          )
          const isItemAlreadyInCart = userSelectedItem.some(
            (item) => item.item.id === availableItem.id,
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
      // addProductToCart,
      // allParams,
      // createCart,
      // dispatch,
      // getLocation,
      // readParamValues,
      // refetch,
      // refetchCartData,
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
                <ContentWrapper maxWidth="standard">
                  <Outlet />
                </ContentWrapper>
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

export default LayoutComponent
