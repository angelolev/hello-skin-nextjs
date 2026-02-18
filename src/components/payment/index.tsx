'use client'

import { usePathname } from 'next/navigation'
import { useAppRouter, useLocationState } from '@/hooks/useAppRouter'
import clsx from 'clsx'
import {
  Accordion,
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
  Checkbox,
  Spinner,
} from '@/components/ui'
import { useToast } from '@/hooks/useToast'

import { paymentInfoImg } from '../../utils/images'
import Button from '../button'
import PaymentInputComponent from './paymentInput'
import ClientImageGrid from '../clients/clientImageGrid'
import CreditCardInput from './creditCardInput'
import { useEffect, useRef, useState } from 'react'
import {
  ADD_CART_CARD_PAYMENT_METHOD,
  CREATE_CREDIT_CARD_MUTATION,
} from '../../graphql/mutation/payment'
import { useMutation, useQuery } from '@apollo/client'
import { CHECKOUT_CART_MUTATION } from '../../graphql/mutation/cart'
import { RESERVE_CART_BOOKABLE_ITEMS } from '../../graphql/queries/reservebookableitem'
import { MY_CREDIT_CARDS_QUERY } from '../../graphql/queries/client'
import { SELECT_CART_PAYMENT_METHOD } from '../../graphql/queries/selectedCreditCard'
import { MyCreditCards } from '../../graphql/queries/bookingDetail'
import { useDispatch, useSelector } from 'react-redux'
import { RootState } from '../../redux/store/store'
import { removePromoCode } from '../../redux/reducers/promoCodeReducer'
import { HiArrowTurnDownRight } from 'react-icons/hi2'
import { ADD_CART_OFFER, CART_SET_REFERRAL_CODE } from '../../graphql/queries/promoCode'
import { processCartItems } from './processCartItem'
import { formatDateTimeWithTimezone } from '../../utils/date'
import { CartBookableItem } from '../../types/payment'
import {
  isFirstTimeClientError,
  isUUID,
  trackEventAcrossAnalyticsPlatforms,
} from '../../utils/helper.ts'
import { WRINKLE_RELAXER_PACKAGE_PART } from '../../hooks/useCartData.tsx'
import { validatePaymentInfo } from '@/utils/paymentValidation'
import { tokenizeCard } from '@/services/cardTokenization'
import { sanitizeErrorMessage } from '@/utils/errorSanitizer'

// Define TypeScript interfaces for the query data
interface CreditCard {
  brand: string
  expMonth: number
  expYear: number
  id: string
  isExpired: boolean
  last4: string
}
interface CreditCardEdge {
  node: CreditCard
}

interface CreditCardConnection {
  edges: CreditCardEdge[]
}

interface QueryResult {
  myCreditCards: CreditCardConnection
}

const PaymentComponent = () => {
  const router = useAppRouter()
  const pathname = usePathname()
  const location = { state: useLocationState() }
  const toast = useToast()
  const dispatch = useDispatch()
  const cartState = useSelector((state: RootState) => state.cart)
  const [withAddons, setWithAddons] = useState<CartBookableItem[]>([])
  const [withoutAddons, setWithoutAddons] = useState<CartBookableItem[]>([])
  const [addPaymentMethod] = useMutation(ADD_CART_CARD_PAYMENT_METHOD)
  const [promoCode, setPromoCode] = useState('')
  const hasFetchedProxy = useRef(false)
  const [showPriceInformation, setShowPriceInformation] = useState(false)
  const [shouldCallPromoCodeAPI, setShouldCallPromoCodeAPI] = useState(false)
  // todo can this be removed?
  const [xeominNonMemberProductLocation, setXeominNonMemberProductLocation] = useState(null)

  const { data: summaryData, refetch } = useQuery(MyCreditCards, {
    skip: !cartState.cartId, // Skip if cartState.cartId is falsy (null, undefined, empty)
    variables: { id: cartState.cartId },
    onCompleted: (response) => {
      if (!response?.cart) return // Ensure response and cart
      const nonXeominPackage =
        response?.cart?.availableCategories
          ?.find((category) => category.categoryType === 'PRODUCT')
          ?.availableItems?.find((item) => item?.name?.includes('Non-Member')) || null

      setXeominNonMemberProductLocation(nonXeominPackage)
      if (response.cart?.offers.length > 0) {
        const offerCode = response.cart?.offers[0].code || ''
        if (!isUUID(offerCode)) {
          setPromoCode(offerCode)
        }
        processCartItems(response, setWithAddons, setWithoutAddons)

        // const cartPurchasableItems = response.cart.selectedItems.filter(single => single && single.__typename === 'CartPurchasableItem');
        // const hasCartPurchasableItem = !!cartPurchasableItems;
        // if (hasCartPurchasableItem && !hasFetchedProxy.current) {
        //   const wrinkleId = response.cart.selectedItems.filter(single => single && single.item && single.item.name === 'Xeomin')[0]['id'];
        //   const depositAmount = getUnitsCount(cartPurchasableItems[0].item.name) > 17 ? 1000: 2500;
        //   const responsedata = data.data;
        //   if (responsedata?.cart?.offers?.length > 0) {
        //     setPromoCode(responsedata.cart.offers[0].code || "");
        //   }
        //   processCartItems(responsedata, setWithAddons, setWithoutAddons);
        //   setShowPriceInformation(true);

        // fetch("http://127.0.0.1:8000/api/graphql-proxy/", {
        //   method: "POST",
        //   headers: {
        //     "Content-Type": "application/json",
        //     Cookie: "mailo_language=en",
        //   },
        //   body: JSON.stringify({
        //     method: "rest",
        //     query_for: "UPDATE_CART_SELECTED_BOOKABLE_ITEM_ADMIN",
        //     cartId: cartState.cartId,
        //     itemId: wrinkleId,
        //     depositAmount,
        //   }),
        // })
        //     .then((updateResponse) => updateResponse.json())
        //     .then(() => {
        //       hasFetchedProxy.current = true;
        //       refetch().then((data) => {
        //         const responsedata = data.data;
        //         if (responsedata?.cart?.offers?.length > 0) {
        //           setPromoCode(responsedata.cart.offers[0].code || "");
        //         }
        //         processCartItems(responsedata, setWithAddons, setWithoutAddons);
        //         setShowPriceInformation(true);
        //       })
        //     });
      } else {
        setShowPriceInformation(true)
        if (response?.cart?.offers?.length > 0) {
          const offerCode = response.cart.offers[0].code || ''
          if (!isUUID(offerCode)) {
            setPromoCode(offerCode)
          }
        }
        processCartItems(response, setWithAddons, setWithoutAddons)
      }
      setIsDepositAmountZero(
        (response?.cart?.summary?.depositAmount === 0 ||
          !isNaN(Number(summaryData?.cart?.summary?.depositAmount))) &&
          response?.cart?.summary.deposit === 'NO_DEPOSIT',
      )
    },
  })

  const [checkoutFlow] = useMutation(CHECKOUT_CART_MUTATION)
  const [reserveCartBookableItems] = useMutation(RESERVE_CART_BOOKABLE_ITEMS)
  const [selectCartPaymentMethod] = useMutation(SELECT_CART_PAYMENT_METHOD)
  const [creditCardAddMutation] = useMutation(CREATE_CREDIT_CARD_MUTATION)
  const [addCartOffer] = useMutation(ADD_CART_OFFER)
  const [setReferralCode] = useMutation(CART_SET_REFERRAL_CODE)

  const [isLoading, setIsLoading] = useState(false)
  const { data } = useQuery<QueryResult>(MY_CREDIT_CARDS_QUERY, {
    fetchPolicy: 'network-only',
    onCompleted: () => {},
    context: {
      clientToken: location.state.clientToken,
    },
  })

  const [rightRef, setRightRef] = useState<HTMLDivElement | null>(null)

  const leftRef = useRef<HTMLDivElement | null>(null)

  const leftColumn = leftRef.current

  const [clientData, setClientData] = useState<{
    currentAccountBalance?: number
    email?: string
  } | null>(null)

  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    const fetchData = async () => {
      try {
        const myHeaders = new Headers()
        myHeaders.append('Content-Type', 'application/json')

        const raw = JSON.stringify({
          method: 'graphql',
          query: `query Client { client(id: "${location.state.clientId}") { currentAccountBalance email } }`,
        })

        const requestOptions: RequestInit = {
          method: 'POST', // Change to POST for GraphQL
          headers: myHeaders,
          body: raw,
        }
        const response = await fetch(process.env.NEXT_PUBLIC_API_GRAPHQL_PROXY, requestOptions)
        if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`)
        const result = await response.json()
        setClientData(result?.data?.client)
      } catch (err) {
        setError((err as Error).message)
      }
    }

    fetchData()
  }, [location.state.clientId, location.state.clientToken])
  // Safely access data and filter out duplicate last4 values
  const creditCards = data?.myCreditCards?.edges || []
  const uniqueCards = creditCards.filter(
    (card, index, self) => self.findIndex((c) => c.node.last4 === card.node.last4) === index,
  )
  const [paymentInfo, setPaymentInfo] = useState({
    cardNumber: '',
    expDate: '',
    cvv: '',
    zipCode: '',
    id: '',
  })
  const [policyAccepted, setPolicyAccepted] = useState(true)
  const [specialOffer, setSpecialOffer] = useState(true)
  const [isDepositAmountZero, setIsDepositAmountZero] = useState(false)
  const [requirePaymentByForce, setRequirePaymentByForce] = useState(true)

  const reserveBooking = (
    checkOutVariables: any,
    locationState: any,
    handleSpinnerAndRedirect: any,
  ) => {
    reserveCartBookableItems({
      variables: {
        bookableTimeId: location.state.bookableTime,
        id: cartState.cartId,
      },
    })
      .then(() => {
        checkoutFlow({ variables: checkOutVariables })
          .then((res) => {
            trackEventAcrossAnalyticsPlatforms('booking_confirmed', {
              name: locationState.clientName,
              number: locationState.clientNumber,
              services: locationState.services,
              state: locationState.state,
              email: clientData?.email || '',
            })
            handleSpinnerAndRedirect(res.data.checkoutCart.appointments[0].appointmentId)
          })
          .catch((error) => {
            toast({
              title: sanitizeErrorMessage(error, 'Checkout failed. Please try again.'),
              status: 'error',
              duration: 3000,
              isClosable: true,
              position: 'top-right',
            })
          })
          .finally(() => {
            setIsLoading(false)
          })
      })
      .catch((err) => {
        setIsLoading(false)
        toast({
          title: sanitizeErrorMessage(err, 'Unable to reserve your appointment. Please try again.'),
          status: 'error',
          duration: 3000,
          position: 'top-right',
        })
      })
  }

  const confirmBooking = () => {
    setIsLoading(true)
    const [month, year] = paymentInfo.expDate.split('-')
    const myHeaders = new Headers()
    myHeaders.append('Content-Type', 'application/json')

    const raw = JSON.stringify({
      card: {
        name: location.state.clientName,
        number: paymentInfo.cardNumber.replace(/\D/g, ''),
        cvv: paymentInfo.cvv,
        exp_month: month,
        exp_year: year,
        address_postal_code: paymentInfo.zipCode,
      },
    })

    const handleSpinnerAndRedirect = (appointmentId = null) => {
      router.push('/booking-confirmed', {
        state: { ...location.state, appointmentId: appointmentId },
      })
    }

    const locationState = location.state
    if (paymentInfo.id) {
      selectCartPaymentMethod({
        variables: {
          id: cartState.cartId,
          paymentMethodId: paymentInfo.id,
        },
      })
        .then(() => {
          const checkOutvariables = {
            id: cartState.cartId,
          }
          reserveCartBookableItems({
            variables: {
              bookableTimeId: location.state.bookableTime, // Replace with dynamic value
              id: cartState.cartId, // Replace with dynamic value
            },
          })
            .then(() => {
              checkoutFlow({ variables: checkOutvariables })
                .then((res) => {
                  trackEventAcrossAnalyticsPlatforms('booking_confirmed', {
                    name: locationState.clientName,
                    number: locationState.clientNumber,
                    services: locationState.services,
                    state: locationState.state,
                    email: clientData?.email || '',
                  })
                  handleSpinnerAndRedirect(res.data.checkoutCart?.appointments[0]?.appointmentId)
                })
                .catch((error) => {
                  toast({
                    title: sanitizeErrorMessage(
                      error,
                      'Checkout failed. Please check your balance and try again.',
                    ),
                    status: 'error',
                    duration: 3000,
                    isClosable: true,
                    position: 'top-right',
                  })
                  console.error('Checkout failed:', error)
                })
                .finally(() => {
                  setIsLoading(false)
                })
            })
            .catch((err) => {
              setIsLoading(false)
              toast({
                title: sanitizeErrorMessage(
                  err,
                  'Unable to reserve your appointment. Please try again.',
                ),
                status: 'error',
                duration: 3000,
                position: 'top-right',
              })
            })
        })
        .catch((error) => {
          setIsLoading(false)
          console.error(error)
          toast({
            title: sanitizeErrorMessage(
              error,
              'Failed to select payment method. Please try again.',
            ),
            status: 'error',
            duration: 3000,
            isClosable: true,
            position: 'top-right',
          })
        })
    } else {
      const requestOptions = {
        method: 'POST',
        headers: myHeaders,
        body: raw,
        redirect: 'follow',
      }
      const checkOutvariables = {
        id: cartState.cartId,
      }
      if (isDepositAmountZero && !requirePaymentByForce) {
        reserveBooking(checkOutvariables, locationState, handleSpinnerAndRedirect)
      } else {
        // Validate card info before tokenization
        const validation = validatePaymentInfo({
          cardNumber: paymentInfo.cardNumber,
          expDate: paymentInfo.expDate,
          cvv: paymentInfo.cvv,
          zipCode: paymentInfo.zipCode,
        })

        if (!validation.isValid) {
          const firstError = Object.values(validation.errors)[0]
          toast({
            title: 'Invalid Card Information',
            description: firstError,
            status: 'error',
            duration: 4000,
            isClosable: true,
            position: 'top-right',
          })
          setIsLoading(false)
          return
        }

        // Use tokenization service
        tokenizeCard({
          cardNumber: paymentInfo.cardNumber,
          expDate: paymentInfo.expDate,
          cvv: paymentInfo.cvv,
          zipCode: paymentInfo.zipCode,
          cardholderName: location.state.clientName,
        })
          .then((tokenResult) => {
            if (!tokenResult.success) {
              toast({
                title: 'Card Processing Failed',
                description: tokenResult.error,
                status: 'error',
                duration: 5000,
                isClosable: true,
                position: 'top-right',
              })
              setIsLoading(false)
              return
            }

            const variables = {
              id: cartState.cartId,
              token: tokenResult.token,
              select: true,
            }

            addPaymentMethod({ variables })
              .then(() => {
                reserveBooking(checkOutvariables, locationState, handleSpinnerAndRedirect)
                // @TODO: call save payment method
                creditCardAddMutation({
                  variables: {
                    nickname: location.state.clientName,
                    vaultToken: tokenResult.token,
                  },
                  context: {
                    clientToken: location.state.clientToken,
                  },
                })
              })
              .catch((error) => {
                setIsLoading(false)
                return toast({
                  title: sanitizeErrorMessage(
                    error,
                    'Failed to add payment method. Please try again.',
                  ),
                  status: 'error',
                  duration: 3000,
                  isClosable: true,
                  position: 'top-right',
                })
              })
          })
          .catch((error) => {
            console.error('Payment error:', error)
            setIsLoading(false)
            toast({
              title: 'Payment Processing Failed',
              description: 'Please check your card details and try again.',
              status: 'error',
              duration: 5000,
              isClosable: true,
              position: 'top-right',
            })
          })
      }
    }
  }

  const content1Ref = useRef<HTMLDivElement>(null)
  const [isContent1Visible, setIsContent1Visible] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsContent1Visible(entry.isIntersecting)
      },
      { threshold: 0.5 },
    )

    if (content1Ref.current) {
      observer.observe(content1Ref.current)
    }

    return () => {
      if (content1Ref.current) {
        observer.unobserve(content1Ref.current)
      }
    }
  }, [])

  const handleButtonClick = () => {
    if (!isContent1Visible) {
      content1Ref.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }
  const isActive = withAddons?.some(
    (addon: CartBookableItem) =>
      addon.item.name.includes('Wrinkle') || addon.item.name.includes('Bio'),
  )
  const hasWrinkle = withAddons?.some((addon: CartBookableItem) =>
    addon.item.name.includes('Wrinkle'),
  )

  const handleScroll = (event: WheelEvent) => {
    event.preventDefault() // Prevent default scrolling on the right column
    if (leftColumn) {
      leftColumn.scrollTop += event.deltaY // Scroll the left column instead
    }
  }
  if (rightRef) {
    rightRef.current.addEventListener('wheel', handleScroll)
  }

  // const handleScroll = (event: any) => {
  //   event.preventDefault(); // Prevent default scrolling on the right column
  //   if (leftColumn) {
  //     leftColumn.scrollBy({
  //       top: event.deltaY, // Scroll by the same amount
  //       behavior: "smooth", // Enables smooth scrolling
  //     });
  //   }
  // };

  if (rightRef?.current) {
    rightRef?.current?.addEventListener('wheel', handleScroll)
  }

  const getPaidPackage = (cartSelectedItems) =>
    cartSelectedItems.find(
      (singleItem: any) =>
        singleItem?.__typename === 'CartPurchasableItem' &&
        (singleItem?.item?.name?.includes('(27 Units)') ||
          singleItem?.item?.name?.includes('(37 Units)')),
    )

  const getPackage = (cartSelectedItems) =>
    cartSelectedItems.find(
      (singleItem: any) =>
        singleItem?.__typename === 'CartPurchasableItem' &&
        (singleItem?.item?.name?.includes('(27 Units)') ||
          singleItem?.item?.name?.includes('(37 Units)') ||
          singleItem?.item?.name?.includes('(17 Units)')),
    )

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
        position: 'top-right',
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
        position: 'top-right',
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
        dispatch(removePromoCode())
        toast({
          title:
            'The referral code can only be used by first time clients. It has therefore been removed.',
          status: 'warning',
          duration: 5000,
          isClosable: true,
          position: 'top-right',
        })
      } else {
        // Show the generic error
        toast({
          title: sanitizeErrorMessage(err, 'Failed to apply code'),
          status: 'error',
          duration: 3000,
          isClosable: true,
          position: 'top-right',
        })
      }
    }
  }

  useEffect(() => {
    if (location && location.state && location.state.promoCode) {
      setShouldCallPromoCodeAPI(true)
      setPromoCode(location.state.promoCode)
    }
  }, [location.state?.promoCode])

  useEffect(() => {
    if (promoCode && location.state.promoCode && shouldCallPromoCodeAPI) {
      const t = setTimeout(() => {
        handleApplyOffer()
        setShouldCallPromoCodeAPI(false)
      })
      return () => clearTimeout(t)
    }
  }, [promoCode, shouldCallPromoCodeAPI, handleApplyOffer])

  return (
    <ClientImageGrid setRef={setRightRef} image={paymentInfoImg} firstOrder={1} secondOrder={0}>
      <div
        ref={leftRef}
        className={clsx(
          'flex flex-col justify-start h-[calc(100dvh-117px)] w-full overflow-hidden overflow-y-scroll no-scrollbar px-4',
          'gap-4 lg:gap-10',
        )}
      >
        <div className="pt-2 lg:pt-4">
          <h1 className="text-4xl lg:text-[65px] leading-[35px] lg:leading-[65px] font-semibold">
            Payment <span className="spanPrimary">info </span>
          </h1>
          <p className="mt-4 lg:mt-8 text-base lg:text-[25px] leading-4 lg:leading-[25px] font-normal">
            Provide your details for a smooth and easy booking experience
          </p>
        </div>
        <div className="bg-white p-2 lg:p-[30px]">
          <Accordion defaultIndex={[0]} allowMultiple>
            <AccordionItem>
              <AccordionButton className="border-none focus:outline-none focus-visible:outline-none hover:outline-none">
                <div className="flex-1 text-left border-b border-[#D9D9D9] py-[5px]">
                  <h3 className="text-[15px] lg:text-[30px] font-semibold">Appointment Details</h3>
                </div>
                <AccordionIcon />
              </AccordionButton>
              <AccordionPanel pb={4}>
                <p className="py-1.5 lg:py-2.5 border-b border-[#D9D9D9] text-sm lg:text-[22px] font-normal">
                  {formatDateTimeWithTimezone(String(cartState?.bookedTime), cartState.locationTz)}
                  <span className="block text-sm lg:text-[22px] font-normal">
                    {location?.state?.studio}
                  </span>
                </p>
                <ul>
                  {withAddons.map((item) => {
                    // Check if any addon name matches a withoutAddons item name
                    const matchedAddons = item.addons.filter((addon) =>
                      withoutAddons.some((wItem) => wItem.item && wItem.item.name === addon.name),
                    )
                    let matchedWithoutAddons = []
                    if (matchedAddons.length > 0) {
                      const results = withoutAddons.filter((wItem) =>
                        matchedAddons.some((addon) => wItem.item && wItem.item.name === addon.name),
                      )
                      matchedWithoutAddons = results
                    }

                    return (
                      <div key={item.id}>
                        <div className="flex items-center justify-between py-1 lg:py-2">
                          <div>
                            <p className="text-sm lg:text-[22px] font-normal">{item.item.name}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            {item.addons.length === 0 && (
                              <div className="flex items-center gap-1">
                                {item?.lineTotal === item?.price ? (
                                  <span className="text-sm lg:text-[22px] font-normal">
                                    {(item?.item?.name?.includes(WRINKLE_RELAXER_PACKAGE_PART) ||
                                      item?.item?.__typename === 'CartAvailablePurchasableItem') &&
                                    item?.lineTotal === 0
                                      ? 'Free'
                                      : '$' + item?.lineTotal / 100}
                                  </span>
                                ) : (
                                  <div className="flex gap-2">
                                    <span className="text-sm lg:text-[22px] font-normal line-through text-[#A4A4A4]">
                                      ${item?.price / 100}
                                    </span>
                                    <span className="text-sm lg:text-[22px] font-normal">
                                      ${item?.lineTotal / 100}
                                    </span>
                                  </div>
                                )}
                                <span className="text-sm lg:text-[22px] font-normal">
                                  {item?.item?.__typename === 'CartAvailablePurchasableItem' ||
                                  item?.item?.name?.includes(WRINKLE_RELAXER_PACKAGE_PART) ||
                                  item?.item?.name?.includes('Deposit')
                                    ? ''
                                    : '|'}
                                </span>
                              </div>
                            )}
                            {Number(item.item.listDuration) > 0 && (
                              <span className="flex-none text-[#A4A4A4]">
                                {item.item.listDuration} minutes
                              </span>
                            )}
                          </div>
                        </div>
                        {matchedWithoutAddons?.map((addon, key) => (
                          <div
                            key={key}
                            className="flex items-center justify-between py-1.5 lg:py-1 lg:pl-4 border-b border-[#D9D9D9] pl-4"
                          >
                            <div className="flex items-center gap-2">
                              <HiArrowTurnDownRight />
                              <span className="text-sm lg:text-[22px] font-normal">
                                {addon.item.name}{' '}
                              </span>
                            </div>

                            <div>
                              {addon.lineTotal === addon.price ? (
                                <span className="text-sm lg:text-[22px] font-normal">
                                  {item.item.name.includes('Wrinkle Relaxer') &&
                                  xeominNonMemberProductLocation
                                    ? ' ' || xeominNonMemberProductLocation.listPrice / 100
                                    : '$' + (addon.lineTotal ? addon.lineTotal / 100 : 0)}
                                  {item.item.name.includes('Wrinkle Relaxer')
                                    ? ''
                                    : item.item.name.includes('Bio Fillers')
                                      ? '/syringe'
                                      : ''}
                                </span>
                              ) : (
                                <div className="flex gap-2">
                                  <span className="text-sm lg:text-[22px] font-normal">
                                    starting at
                                  </span>
                                  <span className="text-sm lg:text-[22px] font-normal line-through text-[#A4A4A4]">
                                    ${addon?.price / 100}
                                  </span>
                                  <span className="text-sm lg:text-[22px] font-normal">
                                    ${addon?.lineTotal / 100}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )
                  })}
                </ul>

                {showPriceInformation && (
                  <div
                    className={clsx(
                      'py-1.5 lg:py-2.5',
                      !hasWrinkle && isActive ? 'border-b border-[#D9D9D9]' : '',
                    )}
                  >
                    {isDepositAmountZero && !getPaidPackage(withAddons) && (
                      <div className="flex justify-between py-1.5 lg:py-2.5 text-sm lg:text-[22px] font-normal">
                        <div>
                          <span className="text-sm lg:text-[22px] font-bold">
                            Deposit Due Today
                          </span>
                        </div>
                        <div>
                          <span>$0</span>
                        </div>
                      </div>
                    )}
                    <div className="flex justify-between py-1.5 lg:py-2.5">
                      <div>
                        <span className="text-sm lg:text-[22px] font-bold">
                          {isActive ? 'Total Determined at Appointment ' : 'Subtotal'}
                        </span>
                      </div>
                      {!isActive && (
                        <div>
                          <span className="text-sm lg:text-[22px] font-normal">
                            $
                            {summaryData?.cart?.summary?.subtotal
                              ? (summaryData?.cart?.summary?.subtotal -
                                  (summaryData?.cart?.summary?.discountAmount || 0)) /
                                100
                              : 0}
                          </span>
                        </div>
                      )}
                    </div>
                    {summaryData?.cart?.summary?.discountAmount > 0 && false && (
                      <div className="flex justify-between py-1.5 lg:py-2.5">
                        <div>
                          <span className="text-sm lg:text-[22px] font-bold">Discount Amount</span>
                        </div>
                        <div>
                          <span className="text-sm lg:text-[22px] font-normal">
                            {' '}
                            $
                            {summaryData?.cart?.summary?.discountAmount
                              ? summaryData?.cart?.summary?.discountAmount / 100
                              : 0}
                          </span>
                        </div>
                      </div>
                    )}

                    {Number(clientData?.currentAccountBalance) > 0 && (
                      <div className="flex justify-between py-1.5 lg:py-2.5 text-sm lg:text-[22px] font-normal">
                        <div className="text-sm lg:text-[22px] font-bold">
                          <span>{location.state.firstName}'s Account Credit</span>
                        </div>
                        <div>
                          <span>
                            $
                            {clientData?.currentAccountBalance
                              ? clientData?.currentAccountBalance / 100
                              : 0}
                          </span>
                        </div>
                      </div>
                    )}
                    {Number(summaryData?.cart?.summary?.taxAmount) > 0 && (
                      <div className="flex justify-between py-1.5 lg:py-2.5 text-sm lg:text-[22px] font-normal">
                        <div>
                          <span>Taxes</span>
                        </div>
                        <div>
                          <span>
                            $
                            {summaryData?.cart?.summary?.taxAmount
                              ? summaryData?.cart?.summary?.taxAmount / 100
                              : 0}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div>
                  {((showPriceInformation && summaryData?.cart?.summary?.depositAmount > 0) ||
                    getPaidPackage(withAddons)) && (
                    <>
                      <div className="flex justify-between py-1.5 lg:py-2.5 text-sm lg:text-[22px]">
                        <div>
                          <span className="font-bold">
                            {getPaidPackage(withAddons)
                              ? 'Total Due Today  *'
                              : 'Deposit Due Today *'}
                          </span>
                        </div>
                        <div>
                          <span>
                            $
                            {summaryData?.cart?.summary?.depositAmount || getPaidPackage(withAddons)
                              ? (
                                  (summaryData?.cart?.summary?.depositAmount || 0) / 100 +
                                  (getPaidPackage(withAddons)
                                    ? getPaidPackage(withAddons).lineTotal / 100
                                    : 0)
                                ).toFixed(
                                  (summaryData?.cart?.summary?.depositAmount || 0) % 100 === 0
                                    ? 0
                                    : 2,
                                )
                              : 0}
                          </span>
                        </div>
                      </div>

                      {!getPackage(withAddons) && (
                        <div>
                          This 100% refundable deposit is held for same day cancellations or no
                          shows. The deposit is refunded or applied as a credit at the time of your
                          appointment.
                        </div>
                      )}
                    </>
                  )}
                  {showPriceInformation && !hasWrinkle && (
                    <div className="flex justify-between py-1.5 lg:py-2.5 text-sm lg:text-[22px] font-normal">
                      <div>
                        <span>Due at appointment</span>
                      </div>
                      <div>
                        <span>
                          $
                          {summaryData?.cart?.summary?.total &&
                          !isNaN(Number(summaryData.cart.summary.total)) &&
                          !isNaN(Number(summaryData.cart.summary.depositAmount))
                            ? (() => {
                                const total = Number(summaryData.cart.summary.total)
                                const deposit = Number(summaryData.cart.summary.depositAmount || 0)
                                const diff = total - deposit
                                const result = diff / 100
                                return diff % 100 === 0 ? result.toFixed(0) : result.toFixed(2)
                              })()
                            : 0}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </AccordionPanel>
            </AccordionItem>
          </Accordion>
        </div>

        {
          <div className="bg-white p-2 lg:p-[30px]">
            <h3 className="text-[15px] lg:text-[30px] font-semibold">Payment Details</h3>
            {uniqueCards.length > 0 && (
              <CreditCardInput
                id="select-card-payment"
                title="Credit Card Number"
                placeholder="Credit Card Number"
                cardDetails={uniqueCards}
                setPaymentInfo={setPaymentInfo}
              />
            )}
            {!paymentInfo.id && (
              <div>
                <PaymentInputComponent
                  id="card-number"
                  type="text"
                  title="Credit Card Number"
                  placeholder="1010 1010 1010 1010"
                  defaultValue={paymentInfo.cardNumber}
                  value={paymentInfo.cardNumber}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    let value = e.target.value.replace(/\D/g, '') // Remove all non-numeric characters

                    // Limit to 16 digits (for credit card number length)
                    if (value.length > 16) {
                      value = value.slice(0, 16)
                    }

                    // Insert spaces after every 4 digits
                    value = value.replace(/(.{4})(?=.)/g, '$1 ')

                    // Update the payment info state with the formatted value
                    setPaymentInfo({ ...paymentInfo, cardNumber: value })
                  }}
                />

                <div className="flex gap-2">
                  <PaymentInputComponent
                    id="exp-date"
                    type="text"
                    title="Exp. Date"
                    placeholder="mm-yyyy"
                    value={paymentInfo.expDate}
                    isNewDesign={true}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                      let value = e.target.value

                      // Remove any non-numeric characters to allow only digits
                      value = value.replace(/\D/g, '')

                      // Automatically insert the hyphen after two digits (e.g., 09-)
                      if (value.length > 2) {
                        value = `${value.slice(0, 2)}-${value.slice(2, 6)}`
                      }

                      // Update the state only if the value is still in a valid format (mm-yyyy)
                      if (value.length <= 7) {
                        setPaymentInfo({ ...paymentInfo, expDate: value })
                      }
                    }}
                  />

                  <PaymentInputComponent
                    id="cvv"
                    type="text"
                    title="CVV"
                    placeholder="123"
                    value={paymentInfo.cvv}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                      const value = e.target.value
                      if (/^\d{0,4}$/.test(value)) {
                        setPaymentInfo({ ...paymentInfo, cvv: value })
                      }
                    }}
                  />

                  <PaymentInputComponent
                    id="zipcode"
                    type="text"
                    title="Zipcode"
                    placeholder="12345"
                    value={paymentInfo.zipCode}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setPaymentInfo({ ...paymentInfo, zipCode: e.target.value })
                    }
                  />
                </div>
                {/* <div className="m-2" ref={content1Ref}>
                <Checkbox
                  size="lg"
                  onChange={(e) => {
                    setSaveFuturePayment(e.target.checked);
                  }}
                >
                  Save for future payments
                </Checkbox>
              </div> */}
              </div>
            )}

            <div>
              <PaymentInputComponent
                id="promo-code"
                type="text"
                title="Promo Code"
                placeholder="Promo Code"
                value={promoCode}
                showButton={promoCode !== ''}
                buttonClick={handleApplyOffer}
                btnDisable={
                  promoCode.toLowerCase() === summaryData?.cart?.offers[0]?.code.toLowerCase()
                }
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  setPromoCode(e.target.value)
                }}
              />
            </div>
          </div>
        }
        <div className="m-0" ref={content1Ref}>
          <Checkbox
            size="lg"
            isChecked={specialOffer}
            onChange={() => {
              setSpecialOffer(!specialOffer)
            }}
          >
            I would like to receive special offers and promotions on wrinkle relaxers, bio-fillers
            and other facial longevity services.
          </Checkbox>
        </div>
        <div className="m-0">
          <Checkbox
            size="lg"
            isChecked={policyAccepted}
            onChange={() => {
              setPolicyAccepted(!policyAccepted)
            }}
          >
            I agree to the cancellation policy and understand that cancellations or rescheduling
            with less than 12 hours notice will result in a $25 fee.
          </Checkbox>
        </div>
        <div className="m-0 pb-[105px] lg:pb-0">
          <p className="font-medium">* Cancelation Policy</p>
          <p className="text-xs lg:text-lg">
            We kindly request at least 12 hours' notice if you need to cancel or reschedule your
            appointment. Cancellations or reschedules made with less than 12 hours notice will incur
            a $25 fee. Thank you for your understanding and cooperation.
          </p>
        </div>
        <div
          className={clsx(
            'w-full bg-white z-20',
            'fixed bottom-0 left-0 py-[18px] px-0',
            'lg:relative lg:py-0 lg:pb-8',
          )}
        >
          <div className="h-10 lg:h-20 flex-none px-4 lg:px-0">
            <Button
              onClick={() => {
                if (isContent1Visible) {
                  confirmBooking()
                } else {
                  handleButtonClick()
                }
              }}
              className="uppercase"
              e2eTitle="Continue"
              isDisable={
                !isContent1Visible
                  ? false
                  : isLoading
                    ? isLoading
                    : ((paymentInfo.cardNumber && paymentInfo.expDate) ||
                          (isDepositAmountZero && !requirePaymentByForce)) &&
                        policyAccepted
                      ? false
                      : true
              }
            >
              {isLoading && (
                <div className="pr-4">
                  <Spinner />
                </div>
              )}

              {isContent1Visible ? 'CONFIRM BOOKING' : 'add payment'}
            </Button>
          </div>
        </div>
      </div>
    </ClientImageGrid>
  )
}

export default PaymentComponent
