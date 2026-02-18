'use client'


import { useLocationState } from '@/hooks/useAppRouter'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useMutation, useQuery } from '@apollo/client'
import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { AnimatePresence, motion } from 'framer-motion'
import { MyCreditCards } from '../../graphql/queries/bookingDetail'
import { usePreservedUrl } from '../../hooks/usePreservedUrl.ts'
import { useUrlParams } from '../../hooks/useUrlParams.ts'
import { setCartId } from '../../redux/reducers/cartReducer.ts'
import { removePromoCode } from '../../redux/reducers/promoCodeReducer'
import { RootState } from '../../redux/store/store.ts'
import { CartBookableItem } from '../../types/payment.ts'
import {
  isFirstTimeClientError,
  isUUID,
  trackEventAcrossAnalyticsPlatforms,
} from '../../utils/helper.ts'
import { helpImage, helpTreatmentPng, treatmentNewImage } from '../../utils/images'
import LogoSpinner from '../loading/logoSpinner'
import { processCartItems } from '../payment/processCartItem.ts'
import { SubCategory, treatments } from './treatments.ts'
import { ADD_PRODUCT_TO_CART } from '../../graphql/mutation/cart.tsx'
import { ADD_CART_OFFER, CART_SET_REFERRAL_CODE } from '../../graphql/queries/promoCode'
import { GET_CART_QUERY } from '../../graphql/queries/cart.tsx'
import SingleTreatmentListPage from '../../views/singleTreatmentList/index.tsx'
import TreatmentPage from '../../views/booking/treatment.tsx'
import ChooseTreatmentPage from '../../views/booking/chooseTreatment.tsx'
import YourTreatmentListPage from '../../views/yourTreatmentList/index.tsx'
import GetYouScheduledPage from '../../views/getYouScheduled/index.tsx'
import ChooseServicePage from '../../views/chooseService/index.tsx'
import ConfirmAppointmentPage from '../../views/confirmAppointment/ConfirmAppointmentPage.tsx'
import HelpPage from '../../views/booking/HelpPage.tsx'
import { useToast } from '@/hooks/useToast'
import { sanitizeErrorMessage } from '@/utils/errorSanitizer'

interface ServiceComponentProps {
  onContinue?: () => void
}

const options = [
  {
    id: 0,
    title: "I'm new to Hello Skin",
    treatmentPage: true,
    description: 'Schedule a service or consultation',
    isNew: true,
  },
  {
    id: 1,
    title: "I'm returning to Hello Skin",
    treatmentPage: false,
    description: 'Schedule a service or consultation',
    isNew: false,
  },
]

const pageVariants = {
  initial: {
    opacity: 0,
    x: 30,
  },
  animate: {
    opacity: 1,
    x: 0,
  },
  exit: {
    opacity: 0,
    x: -30,
  },
}

const imageVariants = {
  initial: {
    opacity: 0,
    scale: 0.95,
  },
  animate: {
    opacity: 1,
    scale: 1,
  },
  exit: {
    opacity: 0,
    scale: 0.95,
  },
}

const NewServiceComponent = ({ onContinue }: ServiceComponentProps) => {
  const toast = useToast()
  const leftColumnRef = useRef<HTMLDivElement>(null)
  const dispatchInstance = useDispatch()
  const rightColumnRef = useRef<HTMLDivElement>(null)
  const searchParams = useSearchParams()
  const [forceShowLoader] = useState(false)
  const { setParam, getParam, setParams, readParamValues, appendParam, removeParam } =
    useUrlParams()
  const getPreservedUrl = usePreservedUrl()
  const cartState = useSelector((state: RootState) => state.cart)
  const [shouldScheduleFreeConsultation, setShouldScheduleFreeConsultation] = useState(
    cartState.shouldScheduleFreeConsultation || false,
  )
  const [localTreatments, setLocalTreatments] = useState(treatments)
  const [addProductToCart] = useMutation(ADD_PRODUCT_TO_CART)
  const [addCartOffer] = useMutation(ADD_CART_OFFER)
  const [setReferralCode] = useMutation(CART_SET_REFERRAL_CODE)

  const handleFormSubmit = async (values: typeof userInfo) => {
    try {
      const { firstName, lastName } = getFirstAndLastName(values.fullName)
      // fetch call
      const myHeaders = new Headers()
      myHeaders.append('Content-Type', 'application/json')
      const raw = JSON.stringify({
        method: 'rest',
        query_for: 'CREATE_CLIENT',
        email: values.email,
        firstName: firstName,
        lastName: lastName,
        mobilePhone: values.phoneNumber,
      })

      const createClientResponse = await fetch(process.env.NEXT_PUBLIC_API_GRAPHQL_PROXY, {
        method: 'POST',
        headers: myHeaders,
        body: raw,
        redirect: 'follow',
      })

      const clientResponseJson = await createClientResponse.json()

      const clientDetail = {
        name: firstName + ' ' + lastName,
        email: values.email,
        state: '',
        number: values.phoneNumber,
        services: '',
        clientId: clientResponseJson?.data?.createClient?.client?.id,
      }
      // Update cart information
      await updateCartClientInformation({
        variables: {
          id: cartState.cartId,
          email: values.email,
          firstName: firstName,
          lastName: lastName,
          phoneNumber: values.phoneNumber,
        },
      })
        .then(() => {
          trackEventAcrossAnalyticsPlatforms('new_client_confirmed', clientDetail)
          router.push(`/payment-info`, {
            state: {
              ...location.state,
              firstName: firstName,
              clientName: userInfo.fullName,
              clientId: clientResponseJson?.data?.createClient?.client?.id,
            },
          })
        })
        .catch((error) => {
          toast({
            description: sanitizeErrorMessage(error, 'Invalid phone number. Please try again.'),
            status: 'error',
            duration: 3000,
            isClosable: true,
          })
        })
    } catch (error) {
      console.error('Submission error:', error)
    }
  }

  const [userInfo, _setUserInfo] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    hasCardOnFile: false,
    clientId: '',
  })

  const [pageType, setPageType] = useState<string>(getParam('current_page') ?? '')
  const [currentCategory, setCurrentCategory] = useState<string>(getParam('category') ?? '')

  const isTreatmentDisabled = (treatment: SubCategory) =>
    (treatment.oldUserOnly && isNewToApp) ||
    treatment?.is_available?.[isNewToApp ? 'new_client' : 'existing'] === false

  const setSubCategoryType = (pageType: string, treatment: (typeof treatments)[number]) => {
    const categoryType = treatment.slug
    const hasSingleSubCategory = treatment.subCategories.length === 1

    // setPageType(pageType)

    if (hasSingleSubCategory) {
      const subCategory = treatment.subCategories?.[0]
      if (subCategory) {
        treatmentClicked(subCategory.id, subCategory.title, false)
        trackEventAcrossAnalyticsPlatforms('category_selected')

        const url = getPreservedUrl('/service-detail', undefined, {
          category: treatment.slug,
          subcategory: subCategory.title,
        })

        router.push(url, {
          state: {
            ...location.state,
            newUser: isNewToApp,
          },
        })

        return
      }
    }
    setCurrentCategory(categoryType)
    setPageType(pageType)
  }

  const [isNewToApp, setIsNewToApp] = useState<boolean>(getParam('newUser') === 'true')

  const scheduleServiceClicked = (scheduleType: string, isNew?: boolean) => {
    // const currentParams = Object.fromEntries([...searchParams]);
    // if (isNew)
    //     currentParams['newUser'] = "true"
    // setSearchParams(currentParams)
    trackEventAcrossAnalyticsPlatforms('new_user_came')

    if (typeof isNew === 'boolean') {
      setIsNewToApp(isNew)
    }

    setPageType(scheduleType)
  }

  // payment related code
  const [_xeominNonMemberProductLocation, setXeominNonMemberProductLocation] = useState(null)
  const [_showPriceInformation, setShowPriceInformation] = useState(false)
  const [_withAddons, setWithAddons] = useState<CartBookableItem[]>([])
  const [_withoutAddons, setWithoutAddons] = useState<CartBookableItem[]>([])
  const [_isDepositAmountZero, setIsDepositAmountZero] = useState(false)

  const [paymentInfo, setPaymentInfo] = useState({
    cardNumber: '',
    expDate: '',
    cvv: '',
    zipCode: '',
    id: '',
  })
  const [promoCode, setPromoCode] = useState('')
  // const cartState = useSelector((state: RootState) => state.cart);
  const uniqueCards = []
  const [sideImage, setSideImage] = useState(helpImage)

  const pathname = usePathname()
  const location = { state: useLocationState() }
  const router = useRouter()

  const treatmentClicked = (
    treatmentId: string,
    treatmentTitle: string,
    redirect: boolean = true,
  ) => {
    const currentParams = Object.fromEntries([...searchParams])
    currentParams['current_page'] = 'service_detail'
    router.replace(pathname + '?' + new URLSearchParams(currentParams).toString())
    // setPageType("service_detail")
    trackEventAcrossAnalyticsPlatforms('subcategory_selected')
    setParam('subcategory', treatmentTitle)
    dispatchInstance(
      setCartId({
        serviceDetailId: treatmentId,
        serviceDetailName: treatmentTitle,
      }),
    )
    // const param = getEncodedURI(window.location.search)
    // const url = new URL("/service-detail")

    if (redirect) {
      const url = getPreservedUrl('/service-detail', undefined, {
        // current_page: "service_detail",
        subcategory: treatmentTitle,
      })

      router.push(url, {
        state: {
          ...location.state,
          newUser: isNewToApp,
        },
      })
    }
  }

  const handleApplyOffer = async () => {
    let referralCodeError = null

    // Try referral code first
    try {
      const referralResponse = await setReferralCode({
        variables: { id: cartState.cartId, referralCode: promoCode },
      })
      processCartItems(referralResponse.data.cartSetReferralCode, setWithAddons, setWithoutAddons)
      toast({
        title: `Referral code applied successfully`,
        status: 'success',
        duration: 3000,
        isClosable: true,
      })
      refetch()
      return
    } catch (err: any) {
      // Store the referral error to check later
      referralCodeError = err
    }

    // Fall back to offer code
    try {
      const response = await addCartOffer({
        variables: { id: cartState.cartId, offerCode: promoCode },
      })
      if (response.data.addCartOffer.offer?.code) {
        setPromoCode(response.data.addCartOffer.offer.code)
      }
      processCartItems(response.data.addCartOffer, setWithAddons, setWithoutAddons)
      toast({
        title: `Offer applied successfully`,
        status: 'success',
        duration: 3000,
        isClosable: true,
      })
      refetch()
    } catch (err: any) {
      // Both referral and offer codes failed - determine which error to show
      const referralErrorMessage =
        referralCodeError?.message || referralCodeError?.graphQLErrors?.[0]?.message || ''

      // Check if this is a "first time client only" error for referral codes
      if (isFirstTimeClientError(referralErrorMessage)) {
        // Clear the promo code from local state, Redux store (and localStorage via persist)
        setPromoCode('')
        dispatchInstance(removePromoCode())
        toast({
          title:
            'The referral code can only be used by first time clients. It has therefore been removed.',
          status: 'warning',
          duration: 5000,
          isClosable: true,
        })
      } else {
        // Show the generic error
        toast({
          title: sanitizeErrorMessage(err, 'Failed to apply code'),
          status: 'error',
          duration: 3000,
          isClosable: true,
        })
      }
    }
  }

  const { data: summaryData, refetch } = useQuery(MyCreditCards, {
    skip: !cartState.cartId, // Skip if cartState.cartId is falsy (null, undefined, empty)
    variables: { id: cartState.cartId },
  })

  useEffect(() => {
    if (!summaryData?.cart) return // Ensure response and cart
    const nonXeominPackage =
      summaryData?.cart?.availableCategories
        ?.find((category) => category.categoryType === 'PRODUCT')
        ?.availableItems?.find((item) => item?.name?.includes('Non-Member')) || null

    setXeominNonMemberProductLocation(nonXeominPackage)
    if (summaryData.cart?.offers.length > 0) {
      const offerCode = summaryData.cart?.offers[0].code || ''
      if (!isUUID(offerCode)) {
        setPromoCode(offerCode)
      }
      processCartItems(summaryData, setWithAddons, setWithoutAddons)
    } else {
      setShowPriceInformation(true)
      if (summaryData?.cart?.offers?.length > 0) {
        const offerCode = summaryData.cart.offers[0].code || ''
        if (!isUUID(offerCode)) {
          setPromoCode(offerCode)
        }
      }
      processCartItems(summaryData, setWithAddons, setWithoutAddons)
    }
    setIsDepositAmountZero(
      (summaryData?.cart?.summary?.depositAmount === 0 ||
        !isNaN(Number(summaryData?.cart?.summary?.depositAmount))) &&
        summaryData?.cart?.summary.deposit === 'NO_DEPOSIT',
    )
  }, [summaryData])

  useEffect(() => {
    // if (category) {
    //     setPageType("choose_a_treatment_page")
    //     const treatment = treatments.find((d) => d.title === category)
    //     if (treatment) {
    //         setCurrentCategory(treatment.slug)

    //         if (!treatment.subCategories?.length) {
    //             const currentParams = Object.fromEntries([...searchParams])
    //             currentParams["current_page"] = "service_detail"
    //             router.replace(pathname + '?' + new URLSearchParams(currentParams).toString())
    //             dispatchInstance(
    //                 setCartId({ serviceDetailId: treatment.slug })
    //             )

    //             const url = getPreservedUrl(
    //                 "/service-detail",
    //             )
    //             router.push(url, {
    //                 state: {
    //                     ...location.state,
    //                     newUser: isNewToApp,
    //                 },
    //             })
    //         }
    //     }
    //     return
    // }

    const pageType = getParam('current_page')
    if (isNewToApp && !pageType) {
      setPageType('treatment_page')
      return
    }
  }, [getParam, isNewToApp, setPageType])

  useEffect(() => {
    setParams({
      current_page: pageType ? pageType : null,
      newUser: isNewToApp ? 'true' : null,
      category: currentCategory && currentCategory.trim() !== '' ? currentCategory : null,
    })
  }, [currentCategory, isNewToApp, pageType, setParam, setParams])

  useEffect(() => {
    const category = getParam('category')
    const newUser = getParam('newUser')

    if (!category) {
      setCurrentCategory('')
    }

    if (!newUser) {
      setIsNewToApp(false)
    }

    const treatment = treatments.find((t) => t.title === category)
    // if (shouldScheduleFreeConsultation) {
    //     setLocalTreatments(prev => {
    //         const exists = prev.some(t => t.slug === facialAnalysisTreatment.slug);
    //         return exists ? prev : [...prev, facialAnalysisTreatment];
    //     });
    // }
    //  setLocalTreatments(treatments);
    // setShouldScheduleFreeConsultation(false);
    if (treatment) {
      setPageType('choose_a_treatment_page')
      setCurrentCategory(treatment.slug)
    }

    const currentPage = getParam('current_page')
    setPageType(currentPage ?? '')
  }, [getParam, setPageType])

  useEffect(() => {
    if (pageType === 'help') {
      setIsNewToApp(false)
      removeParam('newUser')
    }
  }, [pageType, removeParam])

  const scheduleFreeConsultationClicked = () => {
    const freeFacialName = 'In-Depth Facial Analysis & Consultation'
    setShouldScheduleFreeConsultation(true)
    const IN_DEPTH_FACIAL_ANALYSIS_AND_CONSULTATION_ID =
      'urn:blvd:Service:d487b035-89dd-4c88-9d15-29a7200e9b4b'
    const items = readParamValues('items') ?? []
    items.push('In-Depth Facial Analysis & Consultation')
    const itemsString = items.join(';')
    setParam('subcategory', 'Facial Analysis')
    appendParam('items', freeFacialName)

    addProductToCart({
      variables: {
        cartId: cartState.cartId,
        itemId: IN_DEPTH_FACIAL_ANALYSIS_AND_CONSULTATION_ID,
      },
    }).then(() => {
      const url = getPreservedUrl('/book-time', undefined, {
        items: itemsString,
      })
      dispatchInstance(setCartId({ shouldScheduleFreeConsultation: true }))
      router.push(url, {
        state: {
          ...location.state,
          newUser: isNewToApp,
        },
      })
    })

    // setLocalTreatments((prev) => {
    //   const exists = prev.some((t) => t.slug === facialAnalysisTreatment.slug);
    //   return exists ? prev : [...prev, facialAnalysisTreatment];
    // });
  }

  function getSideImage(pageType: string) {
    switch (pageType) {
      case 'help':
        return helpImage
      case 'treatment_page':
        return helpTreatmentPng
      case 'choose_a_treatment_page':
        return treatmentNewImage
      default:
        return helpImage
    }
  }

  useEffect(() => {
    if (pageType) {
      const image = getSideImage(pageType)
      setSideImage(image)
    }
  }, [pageType])

  const setCartData = (cartData) => {
    const isFacialAnalysisInCart = cartData?.cart?.selectedItems?.some((singleItem) =>
      singleItem?.item?.name?.includes('In-Depth Facial Analysis & Consultation'),
    )
    setShouldScheduleFreeConsultation(isFacialAnalysisInCart)
  }

  const { data: cartData } = useQuery(GET_CART_QUERY, {
    fetchPolicy: 'cache-first',
    variables: { cartId: cartState.cartId }, // Properly define variables as an object
    skip: !cartState.cartId, // Skip execution until cartId is provided
  })

  useEffect(() => {
    if (cartData) {
      setCartData(cartData)
    }
  }, [cartData])

  useEffect(() => {
    refetch()
  }, [refetch])

  return (
    <div>
      {!forceShowLoader ? (
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-12 mx-auto justify-items-center">
            <AnimatePresence mode="wait">
              {pageType == 'help' ? (
                <motion.div
                  key={`image-${pageType}`}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  variants={imageVariants}
                  transition={{
                    duration: 0.3,
                    ease: 'easeInOut',
                  }}
                  className="order-1 md:order-2 h-[372px] md:h-full w-full"
                >
                  <img
                    src={sideImage}
                    className="rounded-[20px] h-full max-h-[80dvh] w-full md:max-w-fit object-cover md:object-contain"
                    alt="Help"
                  />
                </motion.div>
              ) : (
                <motion.div
                  key={`image-${pageType}`}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  variants={imageVariants}
                  transition={{
                    duration: 0.3,
                    ease: 'easeInOut',
                  }}
                  className="order-1 md:order-2 h-[372px] md:h-full w-full hidden md:block"
                >
                  <img
                    src={sideImage}
                    className="rounded-[20px] h-full max-h-[80dvh] w-full md:max-w-fit object-cover md:object-contain"
                    alt="Help"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <div
              className="order-2 md:order-1 h-full lg:h-[calc(100dvh-184px)] w-full max-w-none lg:max-w-[30rem] overflow-hidden overflow-y-auto no-scrollbar relative flex flex-col justify-start"
              ref={leftColumnRef}
            >
              <div className="min-h-full flex flex-col">
                <AnimatePresence mode="wait">
                  {pageType === 'help' && (
                    <motion.div
                      key="help"
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      variants={pageVariants}
                      transition={{
                        duration: 0.3,
                        ease: 'easeInOut',
                      }}
                      className="flex flex-col justify-center min-h-full"
                    >
                      <HelpPage options={options} scheduleServiceClicked={scheduleServiceClicked} />
                    </motion.div>
                  )}

                  {pageType === 'single_treatment_list' && (
                    <motion.div
                      key="single_treatment_list"
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      variants={pageVariants}
                      transition={{
                        duration: 0.3,
                        ease: 'easeInOut',
                      }}
                      className="flex flex-col justify-center min-h-full"
                    >
                      <SingleTreatmentListPage scheduleServiceClicked={scheduleServiceClicked} />
                    </motion.div>
                  )}

                  {pageType === 'treatment_page' && (
                    <motion.div
                      key="treatment_page"
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      variants={pageVariants}
                      transition={{
                        duration: 0.3,
                        ease: 'easeInOut',
                      }}
                      className="flex flex-col justify-center min-h-full"
                    >
                      <TreatmentPage
                        shouldScheduleFreeConsultation={shouldScheduleFreeConsultation}
                        scheduleFreeConsultationClicked={scheduleFreeConsultationClicked}
                        setSubCategoryType={setSubCategoryType}
                        localTreatments={localTreatments}
                        isNewToApp={isNewToApp}
                      />
                    </motion.div>
                  )}

                  {pageType === 'choose_a_treatment_page' && (
                    <motion.div
                      key="choose_a_treatment_page"
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      variants={pageVariants}
                      transition={{
                        duration: 0.3,
                        ease: 'easeInOut',
                      }}
                      className="flex flex-col justify-center min-h-full"
                    >
                      <ChooseTreatmentPage
                        currentCategory={currentCategory}
                        isNewToApp={isNewToApp}
                        treatmentClicked={treatmentClicked}
                      />
                    </motion.div>
                  )}

                  {pageType === 'your_treatment_list' && (
                    <motion.div
                      key="your_treatment_list"
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      variants={pageVariants}
                      transition={{
                        duration: 0.3,
                        ease: 'easeInOut',
                      }}
                      className="flex flex-col justify-start min-h-full"
                    >
                      <YourTreatmentListPage scheduleServiceClicked={scheduleServiceClicked} />
                    </motion.div>
                  )}

                  {pageType === 'lets_get_you_scheduled' && (
                    <motion.div
                      key="lets_get_you_scheduled"
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      variants={pageVariants}
                      transition={{
                        duration: 0.3,
                        ease: 'easeInOut',
                      }}
                      className="flex flex-col justify-start min-h-full"
                    >
                      <GetYouScheduledPage
                        scheduleServiceClicked={scheduleServiceClicked}
                        handleFormSubmit={handleFormSubmit}
                        userInfo={userInfo}
                      />
                    </motion.div>
                  )}

                  {pageType === 'service_detail' && (
                    <motion.div
                      key="service_detail"
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      variants={pageVariants}
                      transition={{
                        duration: 0.3,
                        ease: 'easeInOut',
                      }}
                      className="flex flex-col justify-start min-h-full"
                    >
                      <ChooseServicePage scheduleServiceClicked={scheduleServiceClicked} />
                    </motion.div>
                  )}

                  {pageType === 'confirm_your_appointment' && (
                    <motion.div
                      key="confirm_your_appointment"
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      variants={pageVariants}
                      transition={{
                        duration: 0.3,
                        ease: 'easeInOut',
                      }}
                      className="flex flex-col justify-start min-h-full"
                    >
                      <ConfirmAppointmentPage
                        scheduleServiceClicked={scheduleServiceClicked}
                        handleApplyOffer={handleApplyOffer}
                        promoCode={promoCode}
                        setPromoCode={setPromoCode}
                        summaryData={summaryData}
                        paymentInfo={paymentInfo}
                        setPaymentInfo={setPaymentInfo}
                        uniqueCards={uniqueCards}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <LogoSpinner />
      )}
    </div>
  )
}

export default NewServiceComponent
