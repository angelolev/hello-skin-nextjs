'use client'


import { useLocationState } from '@/hooks/useAppRouter'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useMutation, useQuery } from '@apollo/client'
import Button from '../button'
import React, { useEffect, useMemo, useState } from 'react'
import { ADD_CART_SELECTED_BOOKABLE_ITEM_MUTATION } from '../../graphql/queries/addCartSelectedBookableItem'
import { GET_CART_QUERY } from '../../graphql/queries/cart'
import { REMOVE_CART_SELECTED_ITEM_MUTATION } from '../../graphql/queries/remove.tsx'
import { useAppSelector } from '../../hooks/useAppSelector'
import { usePreservedUrl } from '../../hooks/usePreservedUrl.ts'
import { useUrlParams } from '../../hooks/useUrlParams.ts'
import {
  diamondGlowFacialNew,
  imageTreatment,
  newServiceImage,
  plusIcon,
  recommendedOne,
  recommendedTwo,
  treatmentSingle,
} from '../../utils/images.tsx'
import LogoSpinner from '../loading/logoSpinner.tsx'
import {
  cleanServiceName,
  formatPrice,
  trackEventAcrossAnalyticsPlatforms,
} from '../../utils/helper.ts'
import { setCartId } from '../../redux/reducers/cartReducer.ts'
import { useDispatch } from 'react-redux'
import { CalendarIcon, ClockIcon, DeleteIcon, TitleLabel } from '../shared'
import { Spinner } from '@/components/ui'

const TreatmentDetails: React.FC = () => {
  const router = useRouter()
  const { setParam, getParam, setParams, readParamValues, appendParam } = useUrlParams()
  const dispatch = useDispatch()
  const cart = useAppSelector((state) => state.cart)
  const [cartItems, setCartItems] = useState([])
  const { data: cartQueryData, refetch } = useQuery(GET_CART_QUERY, {
    variables: {
      cartId: cart.cartId,
    },
    fetchPolicy: 'cache-and-network',
    skip: !cart.cartId,
  })

  useEffect(() => {
    if (cartQueryData) {
      setCartItems(cartQueryData)
    }
  }, [cartQueryData])
  const [addCartSelectedBookableItem] = useMutation(ADD_CART_SELECTED_BOOKABLE_ITEM_MUTATION)
  const [isDisableBtn, setIsDisablebtn] = useState(false)

  const selectedItems = useMemo(() => {
    return cartItems?.cart?.selectedItems || []
  }, [cartItems?.cart?.selectedItems])

  const pathname = usePathname()
  const location = { state: useLocationState() }
  const getPreservedUrl = usePreservedUrl()
  const searchParams = useSearchParams()
  const [isNewToApp] = useState(searchParams.get('newUser') === 'true')
  const [removeCartItem] = useMutation(REMOVE_CART_SELECTED_ITEM_MUTATION)
  const [showLoader, setShowLoader] = useState(true)
  const removeBookableItem = async (treatment) => {
    setShowLoader(true)
    await removeCartItem({
      variables: {
        cartId: cart.cartId,
        itemId: treatment.id,
      },
    })

    if (treatment?.item?.name?.includes('In-Depth Facial Analysis & Consultation')) {
      dispatch(setCartId({ shouldScheduleFreeConsultation: false }))
    }

    // todo find a better way than this, it was giving old data probably because of the race condition.
    // so had to use settimeout in two places.
    setTimeout(async () => {
      const result = await refetch()
      setShowLoader(false)

      const items = readParamValues('items')
      const remainingItem = items
        ?.filter((item) => {
          return item !== treatment.item.name
        })
        .join(';')

      if (remainingItem) {
        setParam('items', remainingItem)
      } else {
        setParam('items', undefined)
      }
      setCartItems(result.data)
      if (result.data.cart.selectedItems.length == 0) {
        addMoreServicesClicked()
      }
    }, 700)
  }

  const addMoreServicesClicked = () => {
    // https://stage.helloskinmed.com/booking?state=Arizona&location=Phoenix+%7C+Biltmore+001&current_page=treatment_page&newUser=true
    const url = getPreservedUrl('/booking', undefined, {
      current_page: 'treatment_page',
      state: getParam('state'),
      location: getParam('location'),
    })

    router.push(url, {
      state: {
        ...location.state,
        newUser: isNewToApp,
      },
    })
  }

  const treatments = useMemo(() => {
    return selectedItems.map((item) => {
      const _item = item
      return {
        ..._item,
        price: _item.item.listPrice / 100,
        avatar: imageTreatment,
      }
    })
  }, [selectedItems])

  const doesAddonExistInSelectedItems = (currentAddon) => {
    return selectedItems
      .map((item) => item?.item)
      .some((singleId) => {
        return singleId.name.includes(currentAddon.name)
      })
  }

  const addOns = useMemo(() => {
    const results = []
    for (const item of selectedItems) {
      const addons = item.addons ?? []
      for (const addon of addons) {
        if (!doesAddonExistInSelectedItems(addon)) {
          results.push({
            ...addon,
            price: addon.listPrice / 100,
            duration: `${addon.listDuration} min`,
            image: recommendedOne,
          })
        }
      }
    }
    return results
  }, [selectedItems])

  const navigateToBookTimePage = () => {
    setIsDisablebtn(true)
    trackEventAcrossAnalyticsPlatforms('navigated_to_book_time_page')
    const url = getPreservedUrl('/book-time')

    router.push(url, {
      state: {
        ...location.state,
        newUser: isNewToApp,
      },
    })
  }

  const addAddons = async (addon) => {
    const items = readParamValues('items') ?? []
    items.push(addon.name)
    appendParam('items', addon.name)
    setShowLoader(true)
    await addCartSelectedBookableItem({
      variables: {
        cartId: cart.cartId,
        itemId: addon.id,
      },
    })

    // todo find a better way than this
    setTimeout(() => {
      refetch().then((data) => {
        setCartItems(data.data)
        setShowLoader(false)
      })
    })
  }

  const uniqueByKey = <T,>(array: T[], key: keyof T): T[] => {
    const seen = new Set<any>()

    return array.filter((item) => {
      const value = item[key]
      if (seen.has(value)) return false
      seen.add(value)
      return true
    })
  }

  const validAddOns = uniqueByKey(
    addOns.filter(
      (item) =>
        !(
          typeof item.name === 'string' &&
          (item.name.toLowerCase().includes('xeomin') ||
            item.name.toLowerCase().includes('daxxify'))
        ),
    ),
    'name',
  )

  useEffect(() => {
    refetch({
      cartId: cart.cartId,
    }).then((data) => {
      const doesCartSelectedItemsHaveFacialAnalysis = data?.data?.cart?.selectedItems?.some(
        (singleItem) => singleItem?.item?.name?.includes('In-Depth Facial Analysis & Consultation'),
      )
      dispatch(
        setCartId({
          shouldScheduleFreeConsultation: doesCartSelectedItemsHaveFacialAnalysis,
        }),
      )
      setCartItems(data.data)
      setShowLoader(false)
    })
  }, [cart.cartId, refetch])

  return showLoader ? (
    <LogoSpinner />
  ) : (
    <div className="mx-auto bg-white pb-10">
      <TitleLabel title="Your treatments" />

      {/* Selected Treatments */}
      <div className="flex flex-col mb-8 lg:mb-4 mt-4">
        {treatments.length === 1 ? (
          <div className="mx-auto w-full">
            <div className="block lg:flex gap-0 lg:gap-12">
              <div className="lg:self-stretch">
                <img
                  src={
                    treatments[0]?.item?.name?.includes('Diamond Glow')
                      ? diamondGlowFacialNew
                      : treatmentSingle
                  }
                  className="w-full lg:w-[236px] h-56 lg:h-full object-cover mx-auto rounded-[10px] lg:rounded-xl block bg-black"
                  alt={treatments[0]?.item?.name}
                />
              </div>

              <div className="flex-1">
                <div className="flex justify-between flex-auto lg:flex-[2] mt-2 lg:mt-0 items-start gap-8">
                  <div>
                    <p className="font-medium text-xl leading-normal text-black">
                      {cleanServiceName(treatments[0]?.item?.name)}
                    </p>
                    <p className="text-[#5D5959] font-medium text-xl leading-normal">
                      {formatPrice(treatments[0]?.price, treatments[0]?.item?.name)}
                    </p>

                    {treatments[0]?.item?.listDuration && (
                      <div className="flex items-center gap-1 mt-4">
                        <ClockIcon />
                        <p className="text-[#5D5959] text-xs max-w-[28rem]">
                          {treatments[0]?.item?.listDuration} minutes
                        </p>
                      </div>
                    )}

                    {treatments[0]?.item?.description && (
                      <div className="flex items-start justify-start mt-2 gap-1">
                        <CalendarIcon />
                        <p
                          className="text-[#5D5959] text-xs"
                          dangerouslySetInnerHTML={{ __html: treatments[0]?.item?.description }}
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <DeleteIcon onClick={() => removeBookableItem(treatments[0])} />
                  </div>
                </div>
              </div>
            </div>

            <hr className="border-[#d8d8d8] border-t mt-6 mb-4" />

            <div className="flex mt-auto lg:mt-0 space-x-2 md:space-x-4 w-full justify-center">
              <Button
                isDisabled={isDisableBtn}
                variant="outline"
                onClick={() => addMoreServicesClicked()}
                noHoverEffect
                className="!px-3"
              >
                Add More Services
              </Button>

              <Button
                className="!px-3"
                isDisabled={isDisableBtn}
                onClick={() => navigateToBookTimePage()}
              >
                Schedule My Service
              </Button>
            </div>
          </div>
        ) : (
          treatments.map((treatment, index) => (
            <div
              key={treatment.id + index}
              className="py-4 flex items-center space-x-3 border-b border-[#d8d8d8]"
            >
              <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                <img
                  src={
                    treatment?.item?.name?.includes('Diamond Glow')
                      ? diamondGlowFacialNew
                      : treatment.avatar
                  }
                  alt={treatment.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="font-medium text-base leading-normal text-black flex-1">
                {cleanServiceName(treatment.item.name)}
              </p>
              <p className="font-medium text-base leading-normal text-black">
                {formatPrice(treatment.price, treatment.item?.name)}
              </p>
              <DeleteIcon onClick={() => removeBookableItem(treatment)} />
            </div>
          ))
        )}
      </div>

      {treatments.length > 1 && (
        <div className="flex mb-8 space-x-2 md:space-x-4 w-full justify-center">
          <Button
            isDisabled={isDisableBtn}
            variant="outline"
            borderColor="#BB8985"
            color="#BB8985"
            borderRadius="50px"
            fontSize={{ base: '0.875rem', lg: '1.25rem' }}
            fontWeight="400"
            padding="12px"
            onClick={() => addMoreServicesClicked()}
            noHoverEffect
            _hover={{ borderColor: '#BB8985', color: '#BB8985' }}
            sx={{ whiteSpace: 'nowrap' }}
          >
            Add More Services
          </Button>

          <Button
            background="#BB8985"
            color="white"
            borderRadius="50px"
            fontSize={{ base: '0.875rem', lg: '1.25rem' }}
            fontWeight="400"
            padding={{ base: '12px 20px', md: '8px 16px' }}
            isDisabled={isDisableBtn}
            onClick={() => navigateToBookTimePage()}
            sx={{ whiteSpace: 'nowrap', flexShrink: 0, flex: 'unset' }}
          >
            {isDisableBtn && (
              <div className="pr-2">
                <Spinner />
              </div>
            )}
            Schedule My Service
          </Button>
        </div>
      )}

      {Boolean(validAddOns.length) && (
        <p className="text-base font-semibold mb-4 text-[#5D5959]">Add ons we'd recommend...</p>
      )}

      {/* 2-Column Grid on ALL screens (including mobile) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 items-start">
        {validAddOns.map((addOn, index) => {
          const imageToUse =
            index === 1
              ? recommendedTwo // second add-on image
              : addOn.image // default
          return (
            <div
              key={addOn.id}
              className="relative rounded-2xl overflow-hidden bg-white hover:shadow-xl transition-shadow duration-200"
            >
              {/* Larger Image */}
              <img
                src={addOn.name.includes('Diamond Glow') ? diamondGlowFacialNew : newServiceImage}
                alt={addOn.name}
                className="h-[19rem] w-full object-cover shadow-lg rounded-[7px]"
              />

              <img
                src={plusIcon}
                alt={addOn.name}
                className="cursor-pointer absolute bottom-[85px] right-[6px] h-8 object-cover"
                onClick={() => addAddons(addOn)}
              />

              {/* Title + Price Below */}
              <div className="mt-3 flex flex-col items-start pb-3">
                <p className="font-normal text-[#3F3F3F] text-left text-sm pl-2">{addOn.name}</p>
                <p className="text-xs pl-2 font-light">
                  ${addOn.price}{' '}
                  <span className="font-normal text-gray-500 text-sm ml-2">{addOn.duration}</span>
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default TreatmentDetails
