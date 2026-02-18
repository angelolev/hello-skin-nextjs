'use client'

import { useSearchParams, useRouter, usePathname } from 'next/navigation'
import clsx from 'clsx'
import { dermalFillerImg, serviceIndividual, wrinkleRelaxerPromo } from '../../utils/images'
import Button from '../button'
import { useDispatch, useSelector } from 'react-redux'
import { RootState } from '../../redux/store/store'
import { useMutation, useQuery } from '@apollo/client'
import { useEffect, useState } from 'react'
import { GET_LOCATION } from '../../graphql/queries/location'
import { CREATE_CART_MUTATION } from '../../graphql/queries/service'
import { setCartId } from '../../redux/reducers/cartReducer'
import { GET_CART_QUERY } from '../../graphql/queries/cart'
import {
  ADD_CART_SELECTED_BOOKABLE_ITEM_MUTATION,
  ADD_CART_SELECTED_PURCHASABLE_ITEM_MUTATION,
} from '../../graphql/queries/addCartSelectedBookableItem'
import { GroupedProducts, GroupedService, ProductNode } from '../../types/product'
import { processProductsByCategory, processServicesByCategory } from './getProduct'
import { ServicePrice } from './servicePrice'
import { trackEventAcrossAnalyticsPlatforms } from '../../utils/helper.ts'
import { REMOVE_CART_SELECTED_ITEM_MUTATION } from '../../graphql/queries/remove.tsx'
import {
  BIO_FILLERS,
  CO2_LASER_SKIN_RESURFACING,
  TIXEL_SKIN_TIGHTENING_RENEWAL,
  WRINKLE_RELAXER,
} from '../../hooks/useCartData.tsx'
import { Spinner } from '@/components/ui'

type ListItem = {
  id: number
  title: string
  image: string
  price: string
  description: string
  overlayValue: boolean
  overlayText: string
}
type ListItemRoutine = {
  id: string
  name: string
}
interface CartAvailableBookableItem {
  __typename: string
  description: string
  disabled: boolean
  disabledDescription: string
  id: string
  listPrice: number
  name: string
}

interface CartAvailableCategory {
  __typename: string
  availableItems: CartAvailableBookableItem[]
  categoryType: string
  description: string | null
  disabled: boolean
  disabledDescription: string
  id: string
  name: string
}

interface Cart {
  selectedItems: any[]
  availableCategories: CartAvailableCategory[]
}

interface FetchedData {
  cart: Cart
}
interface ServiceComponentProps {
  onContinue?: () => void
}

const IndividualComponent = () => {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const [selectedService, setSelectedService] = useState<any>()
  const [selectedItems, setSelectedItems] = useState<any>([])
  const dispatch = useDispatch()
  const cartState = useSelector((state: RootState) => state.cart)
  const learnMoreServiceName = searchParams.get('detailsname')
  const [createCart] = useMutation(CREATE_CART_MUTATION)
  const [addCartSelectedBookableItem] = useMutation(ADD_CART_SELECTED_BOOKABLE_ITEM_MUTATION)
  const [addCartSelectedPurchasableItem] = useMutation(ADD_CART_SELECTED_PURCHASABLE_ITEM_MUTATION)
  const promo = searchParams.get('promo')
  const [groupedProducts, setGroupedProducts] = useState<GroupedProducts>({})
  const [filteredProducts, setFilteredProducts] = useState<ProductNode[]>([])
  const [groupedService, setGroupedService] = useState<GroupedService>({})
  const [shouldDisableButton, setShouldDisableButton] = useState(false)
  const [removeCartItem] = useMutation(REMOVE_CART_SELECTED_ITEM_MUTATION)

  const fetchProducts = async () => {
    try {
      const response = await fetch(process.env.NEXT_PUBLIC_API_GRAPHQL_PROXY, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          method: 'rest',
          query_for: 'PRODUCTS_SERVICES_QUERY',
          first: 100,
        }),
      })

      if (!response.ok) {
        throw new Error('Network response was not ok')
      }

      const data = await response.json()
      const groupedData = processProductsByCategory(data)
      setGroupedProducts(groupedData)
      const groupedServiceData = processServicesByCategory(data)
      setGroupedService(groupedServiceData)
    } catch (error) {
      console.error('Error fetching products:', error)
    }
  }
  useEffect(() => {
    fetchProducts()
  }, [])

  const { data } = useQuery(GET_LOCATION, {
    fetchPolicy: 'network-only',
    async onCompleted(data) {
      const cartId = localStorage.getItem('cartId')

      const location = data.locations.edges.find(
        (x: any) => x.node.name === decodeURIComponent(searchParams.get('location') as string),
      )
      dispatch(setCartId({ locationId: location.node.id }))
      if (cartId) {
        cartRefetch()
      } else {
        const response = await createCart({
          variables: {
            locationId: location.node.id,
          },
        })
        localStorage.setItem('cartId', response.data.createCart.cart.id)
        dispatch(
          setCartId({ cartId: response.data.createCart.cart.id, bookedDate: '', bookedTime: '' }),
        )
      }
    },
    onError: () => {},
  })
  const isWrinkleRelaxerPage = selectedService?.name?.includes('Wrinkle Relaxer')
  const [packages, setPackages] = useState([])
  const [currentPackage, setCurrentPackage] = useState(null)
  const [disableHandleAddService, setDisableHandleAddService] = useState(false)

  const {
    refetch: cartRefetch,
    loading,
    data: cartInfo,
  } = useQuery(GET_CART_QUERY, {
    fetchPolicy: 'no-cache',
    variables: { cartId: cartState.cartId },
    skip: groupedProducts.length === 0,
    onCompleted: async (fetchedData) => {
      setSelectedItems(fetchedData.cart.selectedItems)
      const filteredCategories = fetchedData?.cart?.availableCategories.filter(
        (category) => category.categoryType === 'SERVICE',
      )
      const priorityCategory = filteredCategories.find((category) =>
        category.availableItems.some((item) => item.name === 'In-Depth Facial Analysis'),
      )
      let allAvailableItems: CartAvailableBookableItem[] = []
      if (
        promo === 'true' &&
        fetchedData &&
        fetchedData.cart.availableCategories &&
        fetchedData.cart.availableCategories
      ) {
        const allPackages = []
        fetchedData.cart.availableCategories
          .filter((singleAvailableCategory) => singleAvailableCategory.categoryType === 'PACKAGE')
          .forEach((category) =>
            category.availableItems.forEach((element) => allPackages.push(element)),
          )

        setPackages(allPackages)
      }
      if (priorityCategory) {
        allAvailableItems = [...priorityCategory.availableItems]
      }
      filteredCategories.forEach((category) => {
        if (category !== priorityCategory) {
          allAvailableItems = [...allAvailableItems, ...category.availableItems]
        }
      })
      const selectedService = allAvailableItems.find((x) => x.name === learnMoreServiceName)

      setSelectedService(selectedService)
    },
  })

  const getMyCurrentPackage = (data: any[], unitValue: any): any => {
    return data.find((item: any): boolean => item.name === unitValue)
  }

  useEffect(() => {
    if (selectedService?.name && groupedProducts[selectedService?.name]) {
      setFilteredProducts(groupedProducts[selectedService?.name])
    } else {
      setFilteredProducts([])
    }

    if (isWrinkleRelaxerPage) {
      const queryParams = new URLSearchParams(window.location.search)
      const currentSelectedPurchaseUnit = queryParams.get('selected_purchase_unit') || ''
      setPurchaseUnit(currentSelectedPurchaseUnit)
      setShouldShowPurchaseUnit(!!currentSelectedPurchaseUnit)

      if (packages.length && currentSelectedPurchaseUnit) {
        setCurrentPackage(
          getMyCurrentPackage(packages, decodeURIComponent(currentSelectedPurchaseUnit)),
        )
      }
    }
  }, [groupedProducts, selectedService?.name])

  useEffect(() => {
    const localCartId = localStorage.getItem('cartId')
    if (localCartId && cartState.cartId !== localCartId && !cartInfo) {
      dispatch(setCartId({ cartId: localCartId }))
    }
  }, [cartState.cartId])

  useEffect(() => {
    const createNewCart = async () => {
      if (cartInfo?.cart?.completed_at && cartState.locationId) {
        try {
          const response = await createCart({
            variables: {
              locationId: cartState.locationId,
            },
          })

          const newCartId = response.data.createCart.cart.id
          localStorage.setItem('cartId', newCartId)
          dispatch(setCartId({ cartId: newCartId, bookedDate: '', bookedTime: '' }))
          cartRefetch()
        } catch (error) {
          console.error('Error creating new cart:', error)
        }
      }
    }

    createNewCart()
  }, [cartInfo])

  const handleAddService = async () => {
    setShouldDisableButton(true)
    setDisableHandleAddService(true)
    trackEventAcrossAnalyticsPlatforms('service_added', null, true, true)

    if (currentPackage && currentPackage.id) {
      await Promise.all(
        selectedItems
          .filter((single) => single && single.__typename === 'CartPurchasableItem')
          .map((singlePurchasableItem) =>
            removeCartItem({
              variables: {
                cartId: cartState.cartId,
                itemId: singlePurchasableItem.id,
              },
            }),
          ),
      )

      if (packages && currentPackage && currentPackage.name.includes('17 Units') && false) {
        const wrinkleRelaxerDeposit = packages.filter((singlePackage) =>
          singlePackage.name.includes('Wrinkle Relaxer Deposit'),
        )
        if (wrinkleRelaxerDeposit.length) {
          await addCartSelectedPurchasableItem({
            variables: {
              cartId: cartState.cartId,
              itemId: wrinkleRelaxerDeposit[0].id,
            },
          })
        }
      }

      await addCartSelectedPurchasableItem({
        variables: {
          cartId: cartState.cartId,
          itemId: currentPackage.id,
        },
      })
    }

    if (selectedItems?.length > 0) {
      const isAlreadyAdded = selectedItems.find((x) => x.item.name === selectedService.name)
      if (isAlreadyAdded) {
        handleRouteService()
        return
      }
    }

    return addCartSelectedBookableItem({
      variables: {
        cartId: localStorage.getItem('cartId'),
        itemId: selectedService.id,
      },
    }).then((_) => handleRouteService())
  }

  const handleRouteService = () => {
    const currentParams = Object.fromEntries([...searchParams])
    delete currentParams['detailsname']
    currentParams['services'] = encodeURIComponent(selectedService.name)
    router.replace(pathname + '?' + new URLSearchParams(currentParams).toString())
    const serviceThatNeedPopUp = [
      WRINKLE_RELAXER,
      BIO_FILLERS,
      TIXEL_SKIN_TIGHTENING_RENEWAL,
      CO2_LASER_SKIN_RESURFACING,
    ]
    const openModal = serviceThatNeedPopUp.includes(selectedService.name)
    dispatch(
      setCartId({
        serviceId: selectedService.id,
        openModal,
        isModalOpenedFromLearnMorePage: true,
      }),
    )
  }

  const [shouldShowPurchaseUnit, setShouldShowPurchaseUnit] = useState(false)
  const [purchaseUnit, setPurchaseUnit] = useState('')
  const currentImage = isWrinkleRelaxerPage
    ? wrinkleRelaxerPromo
    : selectedService?.name?.includes('Bio Fillers')
      ? dermalFillerImg
      : serviceIndividual

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 h-[calc(100dvh-68px)] lg:h-[calc(100dvh-89px)] overflow-hidden overflow-y-scroll lg:overflow-y-visible no-scrollbar">
      {selectedService && promo === 'true' ? (
        <div className="pr-0 lg:pr-32 overflow-visible lg:overflow-hidden overflow-y-visible lg:overflow-y-scroll no-scrollbar order-1 lg:order-none">
          <div>
            <h1 className="text-4xl lg:text-[65px] leading-[35px] lg:leading-[65px] pb-4 lg:pb-2 font-semibold">
              Take Advantage of Hello Skin's{' '}
              <span className="spanPrimary">Grand Opening Specials</span>
            </h1>
            <p className="my-4 lg:my-8 text-sm lg:text-[25px] leading-4 lg:leading-[25px] font-normal">
              You won't find deals like this anywhere else.
              {shouldShowPurchaseUnit && currentPackage && (
                <div className="mt-9">
                  <hr className="hidden lg:flex h-[2px] bg-card-border" />

                  <p className="mt-4">
                    <strong>{currentPackage.name}</strong>{' '}
                  </p>
                  <p className="mt-4">Price: ${currentPackage.listPrice / 100}</p>
                </div>
              )}
            </p>
            <hr className="hidden lg:flex h-[2px] bg-card-border" />
            <img
              className="flex lg:hidden rounded-tr-[110px] lg:rounded-tr-[245px] rounded-bl-[110px] lg:rounded-bl-[245px] h-[232px] lg:h-[calc(100dvh-89px)] w-full lg:w-max object-cover"
              src={isWrinkleRelaxerPage ? wrinkleRelaxerPromo : serviceIndividual}
              alt="Service"
            />

            {selectedService ? (
              <div key={selectedService.id} className="pb-16 lg:pb-2">
                <h3 className="mt-8 text-base lg:text-[30px] leading-4 lg:leading-[26px] font-semibold">
                  {selectedService.name}
                </h3>
                <div className="flex flex-col mt-4 gap-3 lg:gap-6">
                  <p className="text-sm lg:text-lg leading-[15px] lg:leading-[18px] font-normal text-brand-primary-200">
                    {selectedService.listDuration} minutes
                  </p>

                  {selectedService?.description ? (
                    <div className="font-normal text-base lg:text-lg leading-[22px] lg:leading-7 text-brand-primary-200 text-justify">
                      {selectedService?.description.split('\n').map((line, index) => (
                        <p
                          key={index}
                          className={clsx(
                            'pb-2',
                            line.trim().startsWith('•') ? 'pl-4 lg:pl-8' : 'pl-0',
                          )}
                        >
                          {line}
                        </p>
                      ))}
                    </div>
                  ) : (
                    ''
                  )}
                  {filteredProducts?.length > 0 && (
                    <div className="flex gap-2 text-sm lg:text-base leading-[15px]">
                      <div className="flex flex-row md:flex-row items-start gap-[10px]">
                        <h4 className="font-bold flex-none leading-[27px] hidden">
                          Potential Add-ons:
                        </h4>
                        <div className="hidden flex-row flex-wrap">
                          {filteredProducts?.map((addon, index) => (
                            <p key={index} className="text-blue-500 m-1">
                              {addon.name}
                              {index !== filteredProducts.length - 1 && ','}
                            </p>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                  <ServicePrice
                    selectedService={selectedService}
                    groupedService={groupedService}
                    groupedProducts={groupedProducts}
                  />
                </div>
              </div>
            ) : (
              <>Loading</>
            )}

            <div className="w-full sticky lg:sticky bottom-0 left-0 bg-white py-2 z-20">
              {' '}
              <div className="h-11 lg:h-20 px-4 lg:px-0">
                <Button
                  e2eTitle="addservice"
                  onClick={() => {
                    handleAddService()
                  }}
                  className="testclass"
                  isDisable={shouldDisableButton}
                >
                  {shouldDisableButton && (
                    <div className="pr-4">
                      <Spinner />
                    </div>
                  )}
                  Add Service
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="pr-0 lg:pr-32 h-[calc(100dvh-89px)] overflow-visible lg:overflow-hidden overflow-y-visible lg:overflow-y-scroll no-scrollbar order-1 lg:order-none">
          {selectedService && (
            <div>
              <h1 className="text-4xl lg:text-[65px] leading-[35px] lg:leading-[65px] font-semibold pb-4 lg:pb-2">
                {selectedService?.name}
              </h1>

              <img
                className="flex lg:hidden rounded-tr-[110px] lg:rounded-tr-[245px] rounded-bl-[110px] lg:rounded-bl-[245px] h-[232px] lg:h-[calc(100dvh-89px)] w-full lg:w-max object-cover"
                src={isWrinkleRelaxerPage ? wrinkleRelaxerPromo : serviceIndividual}
                alt="Service"
              />
              <div className="flex flex-col mt-4 gap-3 lg:gap-6 pb-6 pb-[50px]">
                <p className="text-sm lg:text-lg leading-[15px] lg:leading-[18px] font-normal text-brand-primary-200">
                  {selectedService?.listDuration} minutes
                </p>
                {selectedService?.description ? (
                  <div className="font-normal text-base lg:text-lg leading-[22px] lg:leading-7 text-brand-primary-200 text-justify">
                    {selectedService?.description.split('\n').map((line, index) => (
                      <p
                        key={index}
                        className={clsx(
                          'pb-2',
                          line.trim().startsWith('•') ? 'pl-4 lg:pl-8' : 'pl-0',
                        )}
                      >
                        {line}
                      </p>
                    ))}
                  </div>
                ) : (
                  ''
                )}
                {filteredProducts?.length > 0 && (
                  <div className="flex gap-2 text-sm lg:text-base leading-[15px]">
                    <div className="flex flex-row items-start gap-[10px]">
                      <h4 className="font-bold flex-none leading-[27px]">Potential Add-ons:</h4>
                      <div className="flex flex-row flex-wrap">
                        {filteredProducts?.map((addon, index) => (
                          <p key={index} className="text-blue-500 m-1 leading-normal">
                            {addon.name}
                            {index !== filteredProducts.length - 1 && ','}
                          </p>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <ServicePrice
                  selectedService={selectedService}
                  groupedService={groupedService}
                  groupedProducts={groupedProducts}
                />
              </div>

              <div className="w-full sticky lg:sticky bottom-0 left-0 bg-white py-2 z-20">
                {' '}
                <div className="h-11 lg:h-20 px-4 lg:px-0">
                  <Button
                    e2eTitle="addservice"
                    onClick={() => {
                      handleAddService()
                    }}
                    className="testclass"
                    isDisable={shouldDisableButton}
                  >
                    {shouldDisableButton && (
                      <div className="pr-4">
                        <Spinner />
                      </div>
                    )}
                    Add Service
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex order-none lg:order-1 justify-start lg:justify-end h-[232px] lg:h-full hidden lg:flex">
        {selectedService && (
          <img
            className="rounded-tr-[110px] lg:rounded-tr-[245px] rounded-bl-[110px] lg:rounded-bl-[245px] h-[232px] lg:h-[calc(100dvh-89px)] w-full lg:w-max object-cover"
            src={currentImage}
            alt="Service"
          />
        )}
      </div>
    </div>
  )
}

export default IndividualComponent
