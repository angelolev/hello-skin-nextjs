'use client'

import { useSearchParams, useRouter, usePathname } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { HiMinus, HiPlus } from 'react-icons/hi'
import clsx from 'clsx'
import { serviceMainmage } from '../../utils/images'
import { Button } from '../button'
import ModalComponent from '../modal'
import { useMutation, useQuery } from '@apollo/client'
import styles from './service.module.scss'
import { useDispatch, useSelector } from 'react-redux'
import { addAddons, removeAddons } from '../../redux/reducers/addonReducer'
import { getImageByName } from './getImage'
import { RootState } from '../../redux/store/store'
import { CREATE_CART_MUTATION } from '../../graphql/queries/service'
import { setCartId } from '../../redux/reducers/cartReducer'
import { GET_LOCATION } from '../../graphql/queries/location'
import TixelConsentMain from './tixelConsentMain'
import LogoSpinner from '../loading/logoSpinner'
import { GroupedProducts, GroupedService } from '../../types/product'
import { processProductsByCategory, processServicesByCategory } from './getProduct'
import TixelAddonSelector from './tixelDesign'
import ServiceAddonsSection from './addonsDesign'
import {
  CartAvailableBookableItem,
  CartAvailableCategory,
  CartBookableItem,
} from '../../types/payment'
import { CartType } from '../../types/payment'
import SectionHeader from '../location/Heading'
import { ADD_CART_SELECTED_BOOKABLE_ITEM_MUTATION } from '../../graphql/queries/addCartSelectedBookableItem'
import { REMOVE_CART_SELECTED_ITEM_MUTATION } from '../../graphql/queries/remove'
import { GET_CART_QUERY } from '../../graphql/queries/cart'
import { trackEventAcrossAnalyticsPlatforms } from '../../utils/helper.ts'
import { trackMixPanelEvent } from '../../utils/mixpanel.ts'
import { XEOMIN } from '../../hooks/useCartData.tsx'
import { Checkbox } from '@/components/ui'
import { Spinner } from '@/components/ui'

type ListItemRoutine = {
  id: string
  name: string
}
interface ServiceComponentProps {
  onContinue?: () => void
}
const tixelData = [
  {
    name: 'Standard',
    id: 'Standard',
  },
  {
    name: 'Enhanced',
    id: 'Enhanced',
  },
]
export interface LocationInterface {
  address: {
    line1: string
    city: string
    state: string
    zip: string
  }
}
interface Cart {
  selectedItems: any[]
  availableCategories: CartAvailableCategory[]
}

interface FetchedData {
  cart: Cart
}
const ServiceComponent = ({ onContinue }: ServiceComponentProps) => {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const dispatch = useDispatch()

  const [currectLocation, setCurrectLocation] = useState<LocationInterface | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedAddons, setSelectedAddons] = useState<CartAvailableBookableItem[]>([])
  const {
    cartId,
    isNewClient,
    serviceId,
    openModal,
    tixelName,
    tixelNameId,
    isModalOpenedFromLearnMorePage,
  } = useSelector((state: RootState) => state.cart)
  const [hasTiexel, setHasTiexel] = useState<string>('INIT')
  const addOnsReduxData = useSelector((state: RootState) => state.addOns.addOns)
  const [serviceDetailsFilter, setServiceDetailsFilter] = useState<CartAvailableBookableItem[]>([])
  const [serviceAddons, setServiceAddons] = useState<CartBookableItem | null>(null)

  const [allCartInfo, setallCartInfo] = useState<CartType | null>(null)
  const [cartSelectedItems, setCartSelectedItems] = useState<CartBookableItem[]>([])
  const [cartSelectedAddons, setCartSelectedAddons] = useState<CartBookableItem[]>([])
  const [storeServiceSelectedItem, setStoreServiceSelectedItem] =
    useState<CartAvailableBookableItem | null>(null)
  const [toUpdateAddons, setToUpdateAddons] = useState<string[]>([])
  const [createCart] = useMutation(CREATE_CART_MUTATION)
  const [isRemoveAddons, setisRemoveAddons] = useState(false)
  const [loadingAddons, setLoadingAddons] = useState(false)
  const [disableAddService, setDisableAddService] = useState(true)
  const [addonPrice, setAddonPrice] = useState(0)
  const [selectMatchedAddons, setSelectMatchedAddons] = useState<CartBookableItem | null>(null)
  const promo = searchParams.get('promo')
  const newUser = searchParams.get('newUser')
  const [groupedProducts, setGroupedProducts] = useState<GroupedProducts>({})
  const [groupedService, setGroupedService] = useState<GroupedService>({})
  const leftColumnRef = useRef<HTMLDivElement>(null)
  const rightColumnRef = useRef<HTMLDivElement>(null)
  const [isLoadingAddRemoveService, setIsLoadingAddRemoveService] = useState(false)
  useEffect(() => {
    setIsModalOpen(openModal)
  }, [openModal])
  useQuery(GET_LOCATION, {
    async onCompleted(data) {
      if (!cartId) {
        const location = data.locations.edges.find(
          (x: { node: { name: string } }) =>
            x.node.name === decodeURIComponent(searchParams.get('location') as string),
        )
        const response = await createCart({
          variables: {
            locationId: location.node.id,
          },
        })
        localStorage.setItem('cartId', response.data.createCart.cart.id)
        dispatch(setCartId({ cartId: response.data.createCart.cart.id }))
        refetch()
      }
    },
    onError: () => {},
  })
  const fetchProductsSkill = async () => {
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
    fetchProductsSkill()
  }, [])
  const toggleAddon = async (item: CartAvailableBookableItem) => {
    if (isModalOpenedFromLearnMorePage && item.name.includes(XEOMIN)) {
      setForceShowLoader(true)
    }
    setLoadingAddons(true)
    const prevSelected = selectedAddons
    setisRemoveAddons(false)
    const listSelectedItems = allCartInfo?.selectedItems ? allCartInfo : ourCartData.cart
    if (prevSelected.length > 0) {
      const prevItem = prevSelected[0]
      const findRemoveItem = listSelectedItems?.selectedItems?.find(
        (list: CartBookableItem) => list.item.name === prevItem?.name,
      )
      dispatch(removeAddons(prevItem.id))
      await handleRemoveItem(findRemoveItem?.item?.id)
      setLoadingAddons(true)
      if (prevItem.id === item?.id) {
        setSelectedAddons([])
        setLoadingAddons(false)
        return
      }
    }

    setSelectedAddons([item])
    dispatch(addAddons(item))
    const isXeomin = item.name.includes(XEOMIN)
    const xeominAlreadyAdded = listSelectedItems.selectedItems.some(
      (s: CartAvailableBookableItem) => s?.item?.name === XEOMIN,
    )

    const isCurrentItemXeominAndIsNotAdded = !(
      item.name.includes(XEOMIN) &&
      listSelectedItems.selectedItems.some(
        (singleSelectedItem: CartAvailableBookableItem) =>
          singleSelectedItem?.item?.name === XEOMIN,
      )
    )

    if (isCurrentItemXeominAndIsNotAdded) {
      await handleAddCartSelectedBookableItem(item?.id, 'addons', item?.name)
    }
    setLoadingAddons(false)
    if (isModalOpenedFromLearnMorePage && item.name.includes(XEOMIN)) {
      handleClickAction()
    }
  }

  const KEYWORDS = useMemo(
    () =>
      [
        'In-Depth Facial Analysis & Consultation',
        'Wrinkle Relaxer',
        'Diamond Glow',
        'Bio Filler',
        'Tixel',
      ] as const,
    [],
  )

  const getKeywordRank = useCallback(
    (name: string): number => {
      const idx = KEYWORDS.findIndex((kw) => name.includes(kw))
      return idx === -1 ? KEYWORDS.length : idx
    },
    [KEYWORDS],
  )

  const sortByPreferredOrder = useCallback(
    (a: CartAvailableBookableItem, b: CartAvailableBookableItem) =>
      getKeywordRank(a.name) - getKeywordRank(b.name),
    [getKeywordRank],
  )

  const { data: ourCartData, refetch } = useQuery(GET_CART_QUERY, {
    fetchPolicy: 'cache-and-network',
    variables: { cartId: cartId },
    skip: !cartId,
    onCompleted: (fetchedData: FetchedData) => {
      const existingServices = decodeURIComponent(searchParams.get('services') as string)
      setCurrectLocation(fetchedData?.cart?.location)
      let remainingItems
      if (existingServices) {
        const existingServiceArray = existingServices.split(',')
        if (fetchedData?.cart?.selectedItems.length > 0) {
          remainingItems = existingServiceArray.filter(
            (str) => !fetchedData?.cart?.selectedItems.some((obj) => obj.item.name === str),
          )
        } else {
          remainingItems = existingServiceArray
        }

        if (remainingItems.length > 0) {
          remainingItems.forEach(async (service) => {
            const cartService = fetchedData?.cart?.availableCategories.find(
              (x: { name: string }) => x.name.toLowerCase() === 'services',
            )
            const cartFacialService = fetchedData?.cart?.availableCategories.find(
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
                variables: {
                  cartId: cartId,
                  itemId: serviceToUpdate.id,
                },
              })
            } else {
              setToUpdateAddons((prev) => (prev.includes(service) ? prev : [...prev, service]))
            }
            if (serviceToFacialUpdate) {
              await addCartSelectedBookableItem({
                variables: {
                  cartId: cartId,
                  itemId: serviceToFacialUpdate.id,
                },
              })
            } else {
              setToUpdateAddons((prev) => (prev.includes(service) ? prev : [...prev, service]))
            }
          })
        }
      }
      const selectedAddons = fetchedData?.cart?.selectedItems?.filter(
        (list: CartBookableItem) => list.addons.length === 0,
      )
      setCartSelectedAddons(selectedAddons)
      setCartSelectedItems(fetchedData?.cart?.selectedItems)
      const filteredCategories = fetchedData?.cart?.availableCategories.filter(
        (category) =>
          category.categoryType === 'SERVICE' &&
          (category.name.toLowerCase() === 'services' ||
            category.name.toLowerCase() === 'facial analysis'),
      )
      const priorityCategory = filteredCategories.find((category) =>
        category.availableItems.some(
          (item) => item.name === 'In-Depth Facial Analysis & Consultation',
        ),
      )
      let allAvailableItems: CartAvailableBookableItem[] = []
      if (priorityCategory) {
        allAvailableItems = [...priorityCategory.availableItems]
      }

      filteredCategories.forEach((category) => {
        if (category !== priorityCategory) {
          allAvailableItems = [...allAvailableItems, ...category.availableItems]
        }
      })
      allAvailableItems.sort(sortByPreferredOrder)
      if (serviceId !== '') {
        const filterAddons = fetchedData?.cart.selectedItems.find(
          (list: CartBookableItem) => list.item.id === serviceId,
        )
        const matchedAddons = filterAddons?.addons
          .map((addon: { name: string }) => {
            const matchedItem = fetchedData?.cart.selectedItems.find(
              (item: CartBookableItem) => item.item.name === addon.name,
            )
            return matchedItem || null
          })
          .filter((item: CartBookableItem | null) => item !== null)

        if (matchedAddons?.length > 0) {
          setSelectMatchedAddons(matchedAddons[0])
        }
        setServiceAddons(filterAddons)
        setStoreServiceSelectedItem(filterAddons?.item)
      }
      setServiceDetailsFilter(allAvailableItems || [])
    },
  })
  const [addCartSelectedBookableItem] = useMutation(ADD_CART_SELECTED_BOOKABLE_ITEM_MUTATION, {
    onCompleted(data, clientOptions) {
      toUpdateAddons.forEach(async (addon) => {
        const addonService = data.addCartSelectedBookableItem.cart.selectedItems.find(
          (x: { item: { id: string } }) => x.item.id === clientOptions?.variables?.itemId,
        )
        const addonItem = addonService?.addons.find((x: { name: string }) => x.name === addon)
        if (addonItem) {
          toggleAddon(addonItem)
        }
      })
      refetch()
    },
  })
  useEffect(() => {
    if (!selectMatchedAddons) return

    const updatedAddons = selectedAddons?.map((list: CartAvailableBookableItem) => {
      if (
        list.name === selectMatchedAddons?.item?.name &&
        list.listPrice !== selectMatchedAddons?.lineTotal
      ) {
        return {
          ...list,
          listPrice: selectMatchedAddons?.lineTotal,
        }
      }
      return list
    })

    if (JSON.stringify(updatedAddons) !== JSON.stringify(selectedAddons)) {
      setSelectedAddons(updatedAddons)
      setAddonPrice(selectMatchedAddons?.lineTotal)
    }
  }, [selectMatchedAddons, selectedAddons])
  useEffect(() => {
    setCartSelectedItems(ourCartData?.cart?.selectedItems)
  }, [ourCartData])

  useEffect(() => {
    const rightColumn = rightColumnRef.current
    const leftColumn = leftColumnRef.current

    const handleScroll = (event: WheelEvent) => {
      event.preventDefault()
      if (leftColumn instanceof HTMLDivElement) {
        leftColumn.scrollTop += event.deltaY
      }
    }

    if (rightColumn) {
      rightColumn?.addEventListener('wheel', handleScroll)
    }

    return () => {
      if (rightColumn) {
        rightColumn?.removeEventListener('wheel', handleScroll)
      }
    }
  }, [rightColumnRef.current, leftColumnRef.current])
  const [removeCartItem] = useMutation(REMOVE_CART_SELECTED_ITEM_MUTATION)

  const handleRemoveItem = async (itemId: string) => {
    setisRemoveAddons(false)
    const findRemoveId = cartSelectedItems?.find(
      (list: CartBookableItem) => list.item.id === itemId,
    )
    if (findRemoveId) {
      try {
        if (findRemoveId?.item?.name === 'Wrinkle Relaxer') {
          await Promise.all(
            ourCartData.cart.selectedItems
              .filter((single) => single && single.__typename === 'CartPurchasableItem')
              .map((singlePurchasableItem) =>
                removeCartItem({
                  variables: {
                    cartId: cartId,
                    itemId: singlePurchasableItem.id,
                  },
                }),
              ),
          )
        }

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
            const remainingServiceList = remainingItems.map((x: CartBookableItem) => x.item.name)
            currentParams['services'] = encodeURIComponent(remainingServiceList.toString())
            router.replace(pathname + '?' + new URLSearchParams(currentParams).toString())
          } else {
            currentParams['services'] = ''
            router.replace(pathname + '?' + new URLSearchParams(currentParams).toString())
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
  }

  const handleAddCartSelectedBookableItem = async (itemId: string, type: string, name: string) => {
    try {
      const response = await addCartSelectedBookableItem({
        variables: {
          cartId: cartId,
          itemId: itemId,
        },
      })
      if (response) {
        const remainingItems = response.data.addCartSelectedBookableItem.cart.selectedItems
        const currentParams = Object.fromEntries([...searchParams])
        if (remainingItems.length > 0) {
          const remainingServiceList: string[] = remainingItems.map(
            (x: CartBookableItem) => x.item.name,
          )
          currentParams['services'] = encodeURIComponent(remainingServiceList.toString())
          router.replace(pathname + '?' + new URLSearchParams(currentParams).toString())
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
      setCartSelectedItems(fetchedData?.cart?.selectedItems)
      setallCartInfo(response.data.addCartSelectedBookableItem.cart)
      if (type === 'addons') {
        const item = response.data.addCartSelectedBookableItem.cart.selectedItems
          .sort((a: CartBookableItem, b: CartBookableItem) =>
            b.item.name.localeCompare(a.item.name),
          )
          .find((find: CartBookableItem) => find.item.name === name)
        setAddonPrice(item?.lineTotal)
      } else {
        const filterAddons = response.data.addCartSelectedBookableItem.cart.selectedItems.find(
          (list: CartBookableItem) => list.item.id === itemId,
        )
        setServiceAddons(filterAddons)
      }
      setLoadingAddons(false)
    } catch {
      setLoadingAddons(false)
    }
  }

  const toggleSelection = (
    item: CartAvailableBookableItem,
    event: React.MouseEvent<HTMLDivElement>,
    todo: string,
  ) => {
    event.stopPropagation()
    if (todo === 'add') {
      handleAddCartSelectedBookableItem(item.id, 'toggle', item.name)
    } else {
      handleRemoveItem(item.id)
    }
    setIsModalOpen(false)
  }

  const handleLearnMore = (
    item: CartAvailableBookableItem,
    event: React.MouseEvent<HTMLDivElement>,
  ) => {
    toggleSelection(item, event, 'add')
    setIsModalOpen(true)
  }
  useEffect(() => {
    const hasOther = cartSelectedItems?.some((item: CartBookableItem) =>
      ['Wrinkle', 'Bio', 'Diamond'].some((keyword) => item?.item?.name.includes(keyword)),
    )
    const hasTixel = cartSelectedItems?.some((item) =>
      (item as CartBookableItem)?.item?.name.includes('Tixel'),
    )
    const hasDepth = cartSelectedItems?.some((item) =>
      (item as CartBookableItem)?.item?.name.includes('Depth'),
    )

    if (!cartSelectedItems?.length) {
      setHasTiexel('INIT')
    } else if (hasOther) {
      setHasTiexel('OTHER')
    } else if (hasTixel && hasDepth) {
      setHasTiexel('TIXEL')
    } else if (hasTixel) {
      setHasTiexel('TIXEL')
    } else if (hasDepth) {
      setHasTiexel('DEPTH')
    } else {
      setHasTiexel('NOTIXEL')
    }
  }, [cartSelectedItems])

  const updateActiveAddons = () => {
    const activeItems = serviceAddons?.addons?.filter((item: ListItemRoutine) =>
      addOnsReduxData.some((selectedItem: { id: string }) => selectedItem?.id === item.id),
    )

    setSelectedAddons((prevSelected) => {
      const newAddons = activeItems?.filter(
        (activeItem) => !prevSelected.some((selectedItem) => selectedItem?.id === activeItem.id),
      )
      return [...prevSelected, ...(newAddons || [])]
    })
  }
  useEffect(() => {
    updateActiveAddons()
  }, [serviceAddons, addOnsReduxData])
  useEffect(() => {
    const updatedSelectedAddons = serviceAddons?.addons?.filter((item) =>
      cartSelectedAddons.some((selectedItem) => selectedItem.item.name === item.name),
    )

    setSelectedAddons(updatedSelectedAddons || [])
  }, [cartSelectedAddons, serviceAddons, storeServiceSelectedItem, isModalOpen])
  const notSureRemoveAddons = () => {
    setisRemoveAddons(true)
    setLoadingAddons(true)
    setDisableAddService(false)
    if (selectedAddons.length > 0) {
      const findRemoveItem = Array.isArray(allCartInfo?.selectedItems)
        ? allCartInfo?.selectedItems.find(
            (list: CartBookableItem) => list.item.name === selectedAddons[0]?.name,
          )
        : undefined
      handleRemoveItem(findRemoveItem?.item?.id)
      setSelectedAddons([])
      setisRemoveAddons(true)
    } else {
      setSelectedAddons([])
      setLoadingAddons(false)
    }
  }

  const handleAddRemoveService = (
    e: React.MouseEvent<HTMLDivElement>,
    item: CartAvailableBookableItem,
    isActive: boolean,
  ) => {
    setIsLoadingAddRemoveService(true)
    if (!isActive) {
      dispatch(setCartId({ isModalOpenedFromLearnMorePage: false }))
      handleLearnMore(item, e)
      setStoreServiceSelectedItem(item)
    } else {
      setSelectedAddons([])
      if (item.name.includes('Tixel')) {
        dispatch(setCartId({ tixelName: '', tixelNameId: '' }))
      }
      handleRemoveItem(item.id)
      trackMixPanelEvent('Step 3: Service removed', {
        service_name: serviceAddons?.item?.name,
      })
    }
  }
  const handleNewClient = () => {
    const currentParams = Object.fromEntries([...searchParams])

    if (isNewClient) {
      delete currentParams['newUser']
      router.replace(pathname + '?' + new URLSearchParams(currentParams).toString())
    } else {
      currentParams['newUser'] = encodeURIComponent('true')
      router.replace(pathname + '?' + new URLSearchParams(currentParams).toString())
    }
    dispatch(setCartId({ isNewClient: !isNewClient }))
  }
  useEffect(() => {
    if (newUser === 'true') {
      dispatch(setCartId({ isNewClient: true }))
    } else {
      dispatch(setCartId({ isNewClient: false }))
    }
  }, [dispatch, newUser])

  const [filteredItems, setFilteredItems] = useState<CartAvailableBookableItem[]>([])
  useEffect(() => {
    const effectiveFilter = tixelName || 'Standard'
    const results = serviceAddons?.addons?.filter((item) => item.name.includes(effectiveFilter))
    setFilteredItems(results || [])
  }, [serviceAddons?.addons, tixelName])
  const handleModalClose = () => {
    if (serviceAddons?.item?.id) {
      handleRemoveItem(serviceAddons.item.id)
    }
    dispatch(setCartId({ tixelName: '', tixelNameId: '' }))
    setIsModalOpen(false)
    setSelectedAddons([])
    setServiceAddons(null)
    setisRemoveAddons(false)
    setAddonPrice(0)
    setDisableAddService(true)

    dispatch(setCartId({ serviceId: '', openModal: false }))
  }

  const handleClickAction = () => {
    trackMixPanelEvent('Step 3: Service selected', {
      service_name: serviceAddons?.item?.name,
    })
    setIsModalOpen(false)
    setSelectedAddons([])
    setisRemoveAddons(false)
    setServiceAddons(null)
    setAddonPrice(0)

    dispatch(setCartId({ serviceId: '', openModal: false }))
    setDisableAddService(true)

    if (isModalOpenedFromLearnMorePage) {
      setTimeout(() => setForceShowLoader(false), 2000)
    }
  }
  const [forceShowLoader, setForceShowLoader] = useState(false)

  return (
    <div
      className={clsx(
        'h-[calc(100dvh-89px)] mt-2.5 md:mt-0',
        'overflow-visible lg:overflow-hidden',
      )}
    >
      {serviceDetailsFilter.length > 0 && !forceShowLoader ? (
        <div>
          <div className="text-start lg:text-center">
            <div className="flex justify-start lg:justify-center text-xl lg:text-4xl font-semibold">
              {ourCartData?.cart.selectedItems.length > 0 ? (
                <SectionHeader title="Would you like to add another" highlightedText="service" />
              ) : (
                <SectionHeader title="Select a" highlightedText="service" />
              )}
            </div>
            <p className="text-sm lg:text-lg mt-0 lg:mt-1">
              Select your desired treatment and let us enhance your natural here glow!
            </p>
            <div className="flex justify-between lg:justify-center items-end gap-6 mt-2">
              <p className="text-sm lg:text-base mt-0 lg:mt-1 text-[#696463]">
                {currectLocation?.address.line1} {currectLocation?.address.city}{' '}
                {currectLocation?.address.state} {currectLocation?.address.zip}
              </p>
              <p
                className="text-light-brown relative m-0 text-sm lg:text-lg cursor-pointer before:content-[''] before:w-full before:h-px before:bg-light-brown before:absolute before:bottom-[3px] before:left-0"
                onClick={() => {
                  const currentParams = Object.fromEntries([...searchParams])
                  delete currentParams['state']
                  delete currentParams['location']
                  router.replace(pathname + '?' + new URLSearchParams(currentParams).toString())
                }}
              >
                Change
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 pt-1 lg:pt-4 h-auto lg:h-[calc(100dvh-184px)]">
            <div
              className="h-full lg:h-[calc(100dvh-184px)] pr-0 lg:pr-16 overflow-hidden overflow-y-scroll no-scrollbar relative"
              ref={leftColumnRef}
            >
              <Checkbox size="lg" checked={isNewClient} onChange={() => handleNewClient()}>
                I am a new client
              </Checkbox>
              <div className="grid mt-3 lg:mt-4 gap-3 lg:gap-4 pb-[60px] lg:pb-0">
                {serviceDetailsFilter &&
                  serviceDetailsFilter?.map((item: CartAvailableBookableItem, subIndex: number) => {
                    const isActive = cartSelectedItems.some(
                      (selectedItem: CartBookableItem) => selectedItem.item.id === item.id,
                    )
                    return (
                      <div
                        key={subIndex}
                        className={clsx(
                          'rounded-[18px] border border-card-border flex justify-between overflow-hidden relative h-[118px] lg:h-[152px] gap-4',
                          !isNewClient && item.name.toLowerCase().includes('facial analysis')
                            ? 'hidden'
                            : 'flex',
                        )}
                      >
                        {hasTiexel === 'INIT' && null}
                        {hasTiexel === 'OTHER' && item?.name?.includes('Tixel') && (
                          <div className={styles.overlayCard}>
                            <p className="text-sm font-normal leading-[18px] text-brand-primary text-center">
                              *Tixel cannot be combined with any other treatment for safety
                            </p>
                          </div>
                        )}

                        {hasTiexel === 'TIXEL' &&
                          !item?.name?.includes('Tixel') &&
                          !item?.name?.includes('Depth') && (
                            <div className={styles.overlayCard}>
                              <p className="text-sm font-normal leading-[18px] text-brand-primary text-center">
                                *Tixel cannot be combined with any other treatment for safety
                              </p>
                            </div>
                          )}

                        {hasTiexel === 'NOTIXEL' &&
                          item?.name?.includes('Tixel') &&
                          item?.name?.includes('Depth') && (
                            <div className={styles.overlayCard}>
                              <p className="text-sm font-normal leading-[18px] text-brand-primary text-center">
                                *Tixel cannot be combined with any other treatment for safety
                              </p>
                            </div>
                          )}

                        <>
                          <img
                            src={getImageByName(item.name) || undefined}
                            className="object-cover w-[90px] md:w-[120px] xl:w-[177px] h-auto md:h-[120px] lg:h-[152px] flex-none"
                            alt={item.name}
                          />
                          <div className="flex flex-col flex-auto justify-between py-2">
                            <div className="pb-1 lg:pb-1">
                              <p
                                className="text-base lg:text-xl font-bold leading-[14px] lg:leading-5 text-brand-primary truncate"
                                title={item.name}
                              >
                                {item.name}
                              </p>
                              <p
                                className="pt-1 lg:pt-2 text-brand-primary-100 text-xs lg:text-sm font-normal truncate overflow-hidden text-ellipsis"
                                title={item.description}
                              >
                                {item.description}
                              </p>
                              {item.name.toLowerCase().includes('tixel') &&
                              groupedService[item.name]?.length > 0 ? (
                                <p className="pt-1 lg:pt-2 text-brand-primary-200 text-[13px] lg:text-base font-normal">
                                  {(() => {
                                    const prices = groupedService[item.name]
                                      ?.map((product) => product.defaultPrice)
                                      .filter((price) => price > 0)

                                    const minPrice =
                                      prices.length > 0 ? Math.min(...prices) / 100 : null

                                    return minPrice ? ` starting at $${minPrice}` : ''
                                  })()}
                                </p>
                              ) : groupedProducts && groupedProducts[item.name]?.length > 0 ? (
                                <p className="pt-1 lg:pt-2 text-brand-primary-200 text-[13px] lg:text-base font-normal">
                                  {!item.name.includes('Wrinkle Relaxer') && 'starting at $'}
                                  {!item.name.includes('Wrinkle Relaxer') &&
                                    groupedProducts[item.name]?.reduce(
                                      (min, product) =>
                                        product.unitPrice < min ? product.unitPrice : min,
                                      groupedProducts[item.name][0]?.unitPrice,
                                    ) / 100}
                                  {item.name.includes('Wrinkle Relaxer')
                                    ? ''
                                    : item.name.includes('Bio Fillers')
                                      ? '/syringe'
                                      : ''}
                                </p>
                              ) : (
                                <p className="pt-1 lg:pt-2 text-brand-primary-200 text-[13px] lg:text-base font-normal">
                                  {!item.name.includes('Wrinkle Relaxer') &&
                                  !item.name.includes('Bio Fillers') &&
                                  !item.name.includes('CO2 Laser Skin Resurfacing')
                                    ? 'starting at $' + item.listPrice / 100
                                    : ''}

                                  {item.name.includes('CO2 Laser Skin Resurfacing')
                                    ? 'starting at $' + item.listPrice / 100
                                    : ''}
                                </p>
                              )}
                            </div>
                            <Button
                              variant="outline"
                              colorScheme="secondary"
                              size="sm"
                              onClick={() => {
                                const currentParams = Object.fromEntries([...searchParams])
                                currentParams['detailsname'] = `${item?.name}`
                                router.replace(pathname + '?' + new URLSearchParams(currentParams).toString())
                              }}
                            >
                              Learn More
                            </Button>
                            {isActive && <div className={styles.overlayCard}></div>}
                          </div>
                          <div className="flex items-center pr-4 lg:pr-8">
                            <div
                              className={clsx(
                                'rounded-full h-10 lg:h-[53px] w-10 lg:w-[53px] flex justify-center items-center text-xl lg:text-2xl text-white',
                                isActive ? 'bg-dark-red z-10' : 'bg-peach z-0',
                                isLoadingAddRemoveService ? 'cursor-not-allowed' : 'cursor-pointer',
                              )}
                              onClick={(e: React.MouseEvent<HTMLDivElement>) => {
                                if (!isLoadingAddRemoveService) {
                                  handleAddRemoveService(e, item, isActive)
                                }
                              }}
                            >
                              {isActive ? <HiMinus /> : <HiPlus />}
                            </div>
                          </div>
                        </>
                      </div>
                    )
                  })}
              </div>
              <div className="w-full fixed lg:sticky bottom-0 left-0 bg-white p-2 lg:py-2.5 lg:pb-[60px] z-20">
                <div className="h-11 lg:h-20 px-4 lg:px-0">
                  <Button
                    color="green"
                    e2eTitle="continue"
                    isDisable={cartSelectedItems.length > 0 ? false : true}
                    onClick={() => {
                      const currentParams = Object.fromEntries([...searchParams])
                      currentParams['appointmentDate'] = ''
                      router.replace(pathname + '?' + new URLSearchParams(currentParams).toString())
                      trackEventAcrossAnalyticsPlatforms('continued_from_booking_page')
                    }}
                  >
                    continue
                  </Button>
                </div>
              </div>
            </div>
            <div
              className="hidden lg:flex justify-end h-[232px] lg:h-[calc(100dvh-184px)]"
              ref={rightColumnRef}
            >
              <img
                src={serviceMainmage}
                className="rounded-tr-[110px] lg:rounded-tr-[245px] rounded-bl-[110px] lg:rounded-bl-[245px] h-full lg:h-[calc(100dvh-184px)] w-max object-cover"
                alt="Service"
              />
            </div>
          </div>
          <ModalComponent
            e2eTitle="serviceDetails"
            onClose={() => {
              handleModalClose()
            }}
            isOpen={isModalOpen}
            closeOnOverlayClick={selectedAddons?.length > 0 ? false : true}
          >
            {serviceAddons && Object.keys(serviceAddons).length > 0 ? (
              <div className="h-full relative">
                <div>
                  <div className="pb-[43px] lg:pb-[70px] px-1 pt-8">
                    <p className="text-brand-primary text-xl lg:text-[30px] font-bold leading-[15px] lg:leading-[26px]">
                      {serviceAddons?.item?.name}
                    </p>
                    <div className="flex py-2 lg:py-4 text-brand-primary-200 text-base lg:text-lg font-normal leading-5 lg:leading-7 items-center gap-1">
                      <p>
                        {(storeServiceSelectedItem?.listDuration || 0) +
                          (selectedAddons.length > 0
                            ? Number(
                                selectedAddons.reduce(
                                  (total, item) => total + (item?.listDuration || 0),
                                  0,
                                ),
                              )
                            : 0)}{' '}
                        minutes {serviceAddons?.item?.name.includes('Wrinkle Relaxer') ? '' : '|'}
                      </p>
                      {addonPrice > 0 ? (
                        <p className="font-extrabold">
                          {` $${addonPrice / 100}${
                            serviceAddons?.item?.name.includes('Bio Fillers')
                              ? '/syringe'
                              : serviceAddons?.item?.name.includes('Wrinkle Relaxer')
                                ? '/unit'
                                : ''
                          } `}
                        </p>
                      ) : (
                        <p className="font-extrabold">
                          {serviceAddons?.item?.name.includes('Diamond Glow Facial')
                            ? 'starting at $150'
                            : ''}

                          {serviceAddons?.item?.name.includes('Bio Fillers')
                            ? 'starting at $700/syringe'
                            : ''}

                          {serviceAddons?.item?.name.includes('Tixel: Skin Tightening & Renewal')
                            ? 'starting at $100'
                            : ''}

                          {serviceAddons?.item?.name.includes('CO2 Laser Skin Resurfacing')
                            ? 'starting at $0'
                            : ''}

                          {serviceAddons?.item?.name.includes('Wrinkle Relaxer')
                            ? ''
                            : serviceAddons?.item?.name.includes('Diamond Glow Facial') ||
                                serviceAddons?.item?.name.includes(
                                  'Tixel: Skin Tightening & Renewal',
                                ) ||
                                serviceAddons?.item?.name.includes('CO2 Laser Skin Resurfacing') ||
                                serviceAddons?.item?.name.includes('Bio Fillers')
                              ? ''
                              : serviceAddons?.price / 100}
                        </p>
                      )}
                    </div>
                    <ServiceAddonsSection
                      serviceAddons={serviceAddons}
                      toggleAddon={toggleAddon}
                      notSureRemoveAddons={notSureRemoveAddons}
                      loadingAddons={loadingAddons}
                      addonPrice={addonPrice}
                      selectedAddons={selectedAddons}
                      cartSelectedAddons={cartSelectedAddons}
                      allCartInfo={allCartInfo || ({} as CartType)}
                      ourCartData={ourCartData}
                      dispatch={dispatch}
                      setCartId={setCartId}
                      isRemoveAddons={isRemoveAddons}
                    />

                    <TixelAddonSelector
                      serviceAddons={serviceAddons}
                      tixelData={tixelData}
                      filteredItems={filteredItems}
                      selectedAddons={selectedAddons}
                      cartSelectedAddons={cartSelectedAddons}
                      addonPrice={addonPrice}
                      loadingAddons={loadingAddons}
                      tixelName={tixelName}
                      tixelNameId={tixelNameId}
                      toggleAddon={toggleAddon}
                      handleRemoveItem={handleRemoveItem}
                      allCartInfo={allCartInfo || ({} as CartType)}
                      ourCartData={ourCartData}
                    />
                  </div>

                  <div className="flex justify-end sticky bottom-[-2px] right-0 bg-white py-2 z-10">
                    <div className="w-[370px] h-[43px] lg:h-[70px]">
                      <Button
                        e2eTitle="addservice"
                        isDisable={
                          serviceAddons?.addons?.length === 0 || !disableAddService
                            ? false
                            : selectedAddons?.length > 0
                              ? false
                              : true
                        }
                        onClick={handleClickAction}
                      >
                        Add {serviceAddons?.item?.name.includes('Tixel') ? 'Tixel' : 'Service'}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex justify-center items-center h-full">
                <Spinner />
              </div>
            )}
          </ModalComponent>
        </div>
      ) : (
        <LogoSpinner />
      )}
      <TixelConsentMain
        hasTiexel={false}
        storeServiceSelectedItem={storeServiceSelectedItem}
        handleRemoveItem={handleRemoveItem}
      />
    </div>
  )
}

export default ServiceComponent
