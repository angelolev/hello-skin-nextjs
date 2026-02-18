'use client'


import { useLocationState } from '@/hooks/useAppRouter'
import { useRouter, usePathname } from 'next/navigation'
import { useMutation, useQuery } from '@apollo/client'
import {
  IoChevronDown,
  IoChevronForward,
  IoInformationCircleOutline,
  IoTimeOutline,
} from 'react-icons/io5'
import clsx from 'clsx'
import Button from '../button'
import { useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { ADD_PRODUCT_TO_CART } from '../../graphql/mutation/cart.tsx'
import { GET_CART_QUERY } from '../../graphql/queries/cart.tsx'
import { usePreservedUrl } from '../../hooks/usePreservedUrl.ts'
import { useUrlParams } from '../../hooks/useUrlParams.ts'
import { RootState } from '../../redux/store/store.ts'
import {
  cleanServiceName,
  formatPrice,
  trackEventAcrossAnalyticsPlatforms,
} from '../../utils/helper.ts'
import {
  ageBeamSide,
  ageBeamV2,
  ageBem,
  serviceDesktopImage,
  tattooRemoval,
  toxService,
} from '../../utils/images'
import LogoSpinner from '../loading/logoSpinner'
import { treatments } from './treatments.ts'
import { TitleLabel } from '../shared'
import { Spinner } from '@/components/ui'

interface ServiceComponentProps {
  onContinue?: () => void
}

const ServiceDetailComponent = ({ onContinue }: ServiceComponentProps) => {
  const pathname = usePathname()
  const location = { state: useLocationState() }
  const { setParam, getParam, readParamValues } = useUrlParams()
  const newUser = location.state?.newUser || getParam('newUser') === 'true'
  const [visibleAccordian, setVisibleAccording] = useState('item_0')
  const [addProductToCart] = useMutation(ADD_PRODUCT_TO_CART)
  const getPreservedUrl = usePreservedUrl()
  const specialService = getParam('special_service') || ''
  const subCategory = getParam('subcategory')

  const leftColumnRef = useRef<HTMLDivElement>(null)
  const rightColumnRef = useRef<HTMLDivElement>(null)
  const [forceShowLoader, setForceShowLoader] = useState(false)
  const [_pageType, setPageType] = useState<string>('help')
  const router = useRouter()
  const { appendParam } = useUrlParams()

  const flattenedSubCategories = treatments.reduce((acc, category) => {
    if (Array.isArray(category.subCategories)) {
      const subCategories = category.subCategories.map((subCategory) => ({
        ...subCategory,
        parentCategory: category.title,
        parentSlug: category.slug,
      }))
      return acc.concat(subCategories)
    }
    return acc
  }, [])

  const getSubCatDescription = (subCategory) => {
    if (!subCategory || typeof subCategory !== 'string') {
      console.warn('Invalid subCategory passed to getSubCatDescription')
      return undefined
    }

    const foundSubCategory = flattenedSubCategories.find(
      (singleSubCat) => singleSubCat.title === subCategory,
    )

    if (!foundSubCategory) {
      console.warn(`Subcategory with title "${subCategory}" not found.`)
      return undefined
    }

    return foundSubCategory.description
  }

  const getSubCatTagline = (subCategory) => {
    if (!subCategory || typeof subCategory !== 'string') return undefined
    const found = flattenedSubCategories.find((singleSubCat) => singleSubCat.title === subCategory)
    return found?.tagline
  }

  const scheduleServiceClicked = async (
    scheduleType: string,
    treatmentId: string,
    treatmentName: string,
    treatmentArea: any,
  ) => {
    setIsDisableBtn(true)
    setParam('current_page', scheduleType)
    if (!cartId) throw new Error('Cart ID is not available')
    if (!isServiceSelected(treatmentArea)) {
      await addProductToCart({
        variables: {
          cartId,
          itemId: treatmentId,
        },
      })
    }

    trackEventAcrossAnalyticsPlatforms('service_scheduled')
    const items = readParamValues('items') ?? []
    items.push(treatmentName)
    const itemsString = items.join(';')

    appendParam('items', treatmentName)

    const url = getPreservedUrl('/treatment-detail', undefined, {
      items: itemsString,
    })
    setIsDisableBtn(false)
    router.push(url)
    setPageType(scheduleType)
  }
  const cartState = useSelector((state: RootState) => state.cart)
  const [treatmentAreas, setAvailableItems] = useState([])
  const [_selectedTreatmeantArea, setTreatmentArea] = useState<Record<string, unknown> | null>(null)
  const [_items, setItems] = useState<Record<string, unknown>>({})
  const [oldClientServices, setOldClientService] = useState([])
  const [isPageLoading, setIsPageLoading] = useState(true)
  const cartId = cartState.cartId
  const {
    data: ourCartData,
    refetch,
    loading,
  } = useQuery(GET_CART_QUERY, {
    fetchPolicy: 'no-cache',
    variables: { cartId },
    skip: !cartId,
  })

  useEffect(() => {
    if (!ourCartData?.cart) return
    const raw = getParam('subcategory')
    const subCategoryValue = raw?.trim() ? raw : cartState.serviceDetailName
    const items = ourCartData.cart.availableCategories.find((singleCategory: unknown) => {
      return (
        singleCategory.id === cartState.serviceDetailId || singleCategory.name === subCategoryValue
      )
    })
    setItems(items)
    const itemAvailableItems = items?.availableItems
      ?.slice()
      .filter((item) => {
        if (specialService) {
          return item?.name?.toLowerCase().includes(specialService.toLowerCase())
        }
        return true
      })
      .sort((a, b) => a.name.localeCompare(b.name))
    const availableItems = itemAvailableItems?.filter((item) =>
      item.name.toLowerCase().includes('new client promo'),
    )

    const availableItemForReturningClients = itemAvailableItems?.filter(
      (item) => !item.name.toLowerCase().includes('new client promo'),
    )
    setOldClientService(availableItemForReturningClients)

    if (newUser) {
      if (availableItems && availableItems.length) {
        setAvailableItems(availableItems ?? [])
        setTreatmentArea(availableItems?.[0] ?? null)
      } else {
        setAvailableItems(availableItemForReturningClients ?? [])
        setTreatmentArea(availableItemForReturningClients?.[0] ?? null)
      }
    } else {
      setAvailableItems(availableItemForReturningClients ?? [])
      setTreatmentArea(availableItemForReturningClients?.[0] ?? null)
    }
    setForceShowLoader(false)
    setIsPageLoading(false)
  }, [
    ourCartData,
    getParam,
    cartState.serviceDetailName,
    cartState.serviceDetailId,
    specialService,
    newUser,
  ])

  useEffect(() => {
    async function handler() {
      if (cartId) await refetch({ cartId })
    }
    handler()
  }, [cartId, refetch])

  const isServiceSelected = (service) => {
    return ourCartData.cart?.selectedItems.some(
      (singleSelectedItem) => singleSelectedItem.item.name === service.name,
    )
  }

  const [isDisableBtn, setIsDisableBtn] = useState(false)

  const getPossibleMaxPrice = (treatmentArea: any) => {
    const CLIENT_PROMO_TEXT = ' - New Client Promo'

    const cleanedTreatmentName = treatmentArea?.name
      ?.replace(CLIENT_PROMO_TEXT, '')
      .trim()
      .toLowerCase()

    const oldService = oldClientServices.find(
      (singleService: any) => singleService?.name?.trim().toLowerCase() === cleanedTreatmentName,
    )

    return oldService ? oldService?.listPrice / 100 : ''
  }

  const isCurrentSubCategoryWrinkle = () => {
    return String(getParam('subcategory') ?? '')
      .toLowerCase()
      .replace(/\s+/g, '')
      .trim()
      .includes('wrinklerelaxer')
  }

  const getServiceImage = () => {
    const sub = subCategory?.trim().replace(/\s+/g, '').toLowerCase() ?? ''
    if (sub === 'fractionalco2laser') return ageBeamV2
    if (sub.includes('tattoo')) return tattooRemoval
    return serviceDesktopImage
  }

  return isPageLoading ? (
    <LogoSpinner isFullHeight />
  ) : (
    <div className={clsx('min-h-[calc(100dvh-89px)]', 'overflow-visible')}>
      {!forceShowLoader ? (
        <div className="pb-8">
          <div className="text-start lg:text-center">
            <div className="flex justify-start lg:justify-center text-xl lg:text-4xl font-semibold"></div>
          </div>
          <div
            id="top-text"
            className="grid grid-cols-1 md:grid-cols-2 pt-1 lg:pt-4 h-auto ml-0 xl:ml-[5%] gap-2 md:gap-12 mx-auto justify-items-center"
          >
            <div
              className="order-2 md:order-1 h-full lg:h-[calc(100dvh-184px)] w-full max-w-none lg:max-w-[30rem] overflow-hidden overflow-y-auto no-scrollbar relative"
              ref={leftColumnRef}
            >
              <div className="mx-auto">
                <div className="w-full flex">
                  <TitleLabel
                    title={
                      treatmentAreas?.length === 1
                        ? `Best for ${subCategory}`
                        : 'Choose your service'
                    }
                  />
                </div>

                <div className="mt-[30px] lg:mt-[60px] [&>div]:transition-all [&>div]:duration-300 [&>div]:ease-in-out">
                  {treatmentAreas?.length > 1 && (
                    <div>
                      <p className="text-xl lg:text-[28px] text-center font-medium block leading-normal">
                        {subCategory}
                      </p>
                      <p className="text-sm lg:text-base text-center mb-8 leading-normal font-bold lg:font-normal">
                        {getSubCatTagline(subCategory) || getSubCatDescription(subCategory)}
                      </p>
                    </div>
                  )}

                  <div className="flex flex-col">
                    {treatmentAreas?.map((treatmentArea: any, index: number) =>
                      treatmentAreas?.length === 1 || visibleAccordian === `item_${index}` ? (
                        <div
                          key={index}
                          className={clsx(
                            'w-full block pb-4',
                            treatmentAreas?.length > 1 && 'border-b border-[#e2e2e2]',
                            treatmentAreas?.length === 1
                              ? 'max-w-2xl mx-auto'
                              : 'animate-[fadeIn_0.4s_ease-in-out]',
                          )}
                          style={{
                            animationName: treatmentAreas?.length > 1 ? 'fadeIn' : 'none',
                          }}
                        >
                          <style>{`
                            @keyframes fadeIn {
                              0% {
                                opacity: 0;
                                transform: translateY(-10px);
                              }
                              100% {
                                opacity: 1;
                                transform: translateY(0);
                              }
                            }
                          `}</style>
                          <img
                            className="h-[230px] w-[350px] aspect-square object-cover mx-auto rounded-t-[20px] rounded-b-[20px] block md:hidden"
                            src={getServiceImage()}
                            alt="Treatment"
                          />

                          {treatmentAreas?.length > 1 && (
                            <div className="mt-4 mb-2">
                              <p className="text-lg lg:text-xl text-center font-medium leading-normal">
                                {cleanServiceName(treatmentArea.name)}
                              </p>
                              <p className="text-sm text-center leading-normal text-[#5D5959]">
                                {getSubCatDescription(subCategory)}
                              </p>
                            </div>
                          )}

                          <div className="bg-white w-full rounded-b-[10px] cursor-pointer relative">
                            <div
                              className={clsx(
                                'h-full gap-0 justify-center items-stretch',
                                treatmentAreas?.length === 1 ? 'block' : 'block lg:flex',
                              )}
                            >
                              <div
                                className={clsx(
                                  'pb-4 flex flex-col items-center justify-center',
                                  treatmentAreas?.length === 1
                                    ? 'w-full'
                                    : 'min-w-[35%] lg:min-w-[35%]',
                                )}
                              >
                                <p className="text-black lg:text-brand-primary text-center font-medium text-[32px] lg:text-5xl leading-normal mb-0 mt-2">
                                  {formatPrice(
                                    treatmentArea.price || +(treatmentArea.listPrice ?? '0') / 100,
                                    treatmentArea.name,
                                  )}
                                </p>

                                {getPossibleMaxPrice(treatmentArea) !==
                                treatmentArea.listPrice / 100 ? (
                                  <p className="line-through text-center text-xs lg:text-[32px] font-normal text-[#707070]">
                                    ${getPossibleMaxPrice(treatmentArea)}
                                  </p>
                                ) : null}
                              </div>
                              <hr className="border-b border-[#C1BAB7]" />
                              {treatmentAreas?.length > 1 && (
                                <div className="hidden lg:block w-[2px] bg-gray-300 mx-4 mt-6" />
                              )}

                              <div className="mt-6">
                                <div>
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <IoTimeOutline className="w-5 h-5 text-black" />
                                      <p className="text-xs flex items-center gap-[5px]">
                                        {treatmentArea?.listDuration
                                          ? `${treatmentArea?.listDuration} Minutes`
                                          : '---'}
                                      </p>
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-start gap-2 mt-[8px]">
                                  {treatmentArea?.description && (
                                    <IoInformationCircleOutline className="w-5 h-5 text-black flex-shrink-0" />
                                  )}
                                  <p
                                    className="text-xs items-center gap-[6px] leading-normal"
                                    dangerouslySetInnerHTML={{
                                      __html: treatmentArea?.description ?? 'No Description',
                                    }}
                                  />
                                </div>
                              </div>
                            </div>

                            {treatmentAreas?.length > 1 && (
                              <div className="absolute top-0 right-0 hidden md:block">
                                <IoChevronDown className="w-6 h-6" />
                              </div>
                            )}

                            <div className="flex justify-center pt-8">
                              <Button
                                isDisabled={isDisableBtn}
                                onClick={() =>
                                  scheduleServiceClicked(
                                    'your_treatment_list',
                                    treatmentArea.id,
                                    treatmentArea.name,
                                    treatmentArea,
                                  )
                                }
                              >
                                {isDisableBtn && (
                                  <div className="pr-4">
                                    <Spinner />
                                  </div>
                                )}

                                {isServiceSelected(treatmentArea)
                                  ? 'View Cart'
                                  : 'Schedule Service'}
                              </Button>
                            </div>
                          </div>
                        </div>
                      ) : treatmentAreas?.length > 1 ? (
                        <div
                          key={index}
                          className="flex w-auto lg:w-full p-4 bg-white justify-between border-b border-[#e2e2e2] cursor-pointer transition-all duration-300 ease-in-out hover:bg-[#f5f5f5] items-center"
                          onClick={() => {
                            setVisibleAccording(`item_${index}`)
                            setTimeout(() => {
                              leftColumnRef.current?.scrollTo({
                                top: 0,
                                behavior: 'smooth',
                              })
                            }, 100)
                          }}
                        >
                          <p className="text-xl">{cleanServiceName(treatmentArea.name)}</p>

                          {treatmentArea.note ? (
                            <div>
                              <p className="text-[10px]">starting at</p>
                              <div className="flex">
                                <p>${treatmentArea.price / 100}</p>
                                <p className="text-[8px] mt-[6px]">/unit</p>
                              </div>
                            </div>
                          ) : (
                            <p />
                          )}
                          <div className="flex">
                            <p>{formatPrice(treatmentArea.listPrice / 100, treatmentArea.name)}</p>
                            <IoChevronForward className="w-6 h-6" />
                          </div>
                        </div>
                      ) : null,
                    )}
                  </div>
                </div>

                {!treatmentAreas?.length && (
                  <div>
                    <div className="flex justify-center">
                      <p>No Services Found.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div
              className="order-1 md:order-2 hidden md:flex h-[372px] md:h-full w-full"
              ref={rightColumnRef}
            >
              <img
                src={getServiceImage()}
                className="rounded-[20px] h-full max-h-[80dvh] w-full md:max-w-[331px] object-cover "
                alt="Service"
              />
            </div>
          </div>
        </div>
      ) : (
        <LogoSpinner isFullHeight />
      )}
    </div>
  )
}

export default ServiceDetailComponent
