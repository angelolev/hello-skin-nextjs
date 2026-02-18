'use client'


import { useLocationState } from '@/hooks/useAppRouter'
import { useRouter, usePathname } from 'next/navigation'
import { useLazyQuery, useMutation, useQuery } from '@apollo/client'
import clsx from 'clsx'
import React, { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { MyCreditCards } from '../../graphql/queries/bookingDetail'
import { RootState } from '../../redux/store/store.ts'
import { CartBookableItem } from '../../types/payment.ts'
import { paymentServiceImage } from '../../utils/images'
import LogoSpinner from '../loading/logoSpinner'
import CreditCardInput, { CreditCardEdge, CreditCardInputRef } from '../payment/creditCardInput.tsx'
import PaymentInputComponent from '../payment/paymentInput.tsx'
import { processCartItems } from '../payment/processCartItem.ts'
import { MY_CREDIT_CARDS_QUERY } from '../../graphql/queries/client.tsx'
import { formatDateTimeWithTimezone } from '../../utils/date.ts'
import {
  cleanServiceName,
  isFirstTimeClientError,
  isUUID,
  trackEventAcrossAnalyticsPlatforms,
} from '../../utils/helper.ts'
import { SELECT_CART_PAYMENT_METHOD } from '../../graphql/queries/selectedCreditCard.tsx'
import { RESERVE_CART_BOOKABLE_ITEMS } from '../../graphql/queries/reservebookableitem.tsx'
import { CHECKOUT_CART_MUTATION } from '../../graphql/mutation/cart.tsx'
import {
  ADD_CART_CARD_PAYMENT_METHOD,
  CREATE_CREDIT_CARD_MUTATION,
} from '../../graphql/mutation/payment.tsx'
import { setCartId } from '../../redux/reducers/cartReducer.ts'
import { removePromoCode } from '../../redux/reducers/promoCodeReducer.ts'
import {
  ADD_CART_OFFER,
  CART_SET_REFERRAL_CODE,
  REMOVE_CART_OFFER,
} from '../../graphql/queries/promoCode'
import { Spinner } from '@/components/ui'
import { useToast } from '@/hooks/useToast'
import { validatePaymentInfo } from '@/utils/paymentValidation'
import { tokenizeCard } from '@/services/cardTokenization'
import { sanitizeErrorMessage } from '@/utils/errorSanitizer'

interface ServiceComponentProps {
  onContinue?: () => void
  initialPaymentInfo?: PaymentInfo
}

interface CreditCardConnection {
  edges: CreditCardEdge[]
}

interface QueryResult {
  myCreditCards: CreditCardConnection
}

export interface PaymentInfo {
  cardNumber: string
  expDate: string
  cvv: string
  zipCode: string
  id: string
}

const isNewCardInfoValid = (
  info: PaymentInfo,
  setValidationErrors?: React.Dispatch<React.SetStateAction<Record<string, string>>>,
): boolean => {
  // If using saved card, no validation needed
  if (info.id) return true

  // Use comprehensive validation
  const validation = validatePaymentInfo(info)

  if (!validation.isValid) {
    // Only set errors if setValidationErrors was provided
    if (setValidationErrors) {
      setValidationErrors(validation.errors)
    }
    return false
  }

  // Only clear errors if setValidationErrors was provided
  if (setValidationErrors) {
    setValidationErrors({})
  }
  return true
}

const isNewCardInfoComplete = (info: PaymentInfo): boolean => {
  if (info.id) return true // Saved card is always complete

  // Check if all fields have non-empty values (don't validate quality)
  return !!(info.cardNumber.trim() && info.expDate.trim() && info.cvv.trim() && info.zipCode.trim())
}

const isNewCardIncomplete = (info: PaymentInfo): boolean => !isNewCardInfoComplete(info)

const ConfirmYourAppointment = ({ onContinue, initialPaymentInfo }: ServiceComponentProps) => {
  const leftColumnRef = useRef<HTMLDivElement>(null)
  const dispatchInstance = useDispatch()
  const [addCartOffer] = useMutation(ADD_CART_OFFER)
  const [setReferralCode] = useMutation(CART_SET_REFERRAL_CODE)
  const [removeCartOffer] = useMutation(REMOVE_CART_OFFER)
  const rightColumnRef = useRef<HTMLDivElement>(null)
  const [forceShowLoader, setForceShowLoader] = useState(false)
  const cartState = useSelector((state: RootState) => state.cart)
  const promoCodeFromState = useSelector((state: RootState) => state.promoCode.promo_code)

  const creditCardRef = useRef<CreditCardInputRef>(null)
  const [fetchCartData, { data: summaryData, refetch }] = useLazyQuery(MyCreditCards, {
    fetchPolicy: 'network-only',
  })
  const [isLoading, setIsLoading] = useState(false)
  const [addPaymentMethod] = useMutation(ADD_CART_CARD_PAYMENT_METHOD)
  const [creditCardAddMutation] = useMutation(CREATE_CREDIT_CARD_MUTATION)
  const [isDisableBtn, setIsDisableBtn] = useState(false)

  const addCreditCardClicked = () => {
    creditCardRef?.current?.addNewCard()
  }

  const handleApplyOffer = async (promoCodeArg: string = '', isAutoApply: boolean = false) => {
    // Trim whitespace from the code
    const codeToApply = (promoCode || promoCodeArg).trim()

    // Guard: Ensure required data is available
    if (!cartState.cartId) {
      toast({
        title: 'Cart not ready',
        description: 'Please wait for cart to load',
        status: 'warning',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      })
      return
    }

    if (!codeToApply) {
      return
    }

    // For auto-apply, try offer code first (seems to work better)
    // For manual apply, try referral code first
    const tryOfferFirst = isAutoApply

    if (tryOfferFirst) {
      // Try offer code first
      try {
        const response = await addCartOffer({
          variables: { id: cartState.cartId, offerCode: codeToApply },
        })
        if (response.data.addCartOffer.offer?.code) {
          setPromoCode(response.data.addCartOffer.offer.code)
        }
        processCartItems(response.data.addCartOffer, setWithAddons, setWithoutAddons)
        setAppliedOfferCode(codeToApply)
        toast({
          title: `Code applied successfully`,
          status: 'success',
          duration: 3000,
          isClosable: true,
          position: 'top-right',
        })
        dispatchInstance(removePromoCode())
        refetch()
        return
      } catch (offerErr) {
        // Fall through to try referral code
      }

      // Fall back to referral code
      try {
        const referralResponse = await setReferralCode({
          variables: { id: cartState.cartId, referralCode: codeToApply },
        })
        processCartItems(referralResponse.data.cartSetReferralCode, setWithAddons, setWithoutAddons)
        setAppliedOfferCode(codeToApply)
        toast({
          title: `Referral code applied successfully`,
          status: 'success',
          duration: 3000,
          isClosable: true,
          position: 'top-right',
        })
        dispatchInstance(removePromoCode())
        refetch()
        return
      } catch (err: any) {
        const rawMessage = err?.message || err?.graphQLErrors?.[0]?.message || ''

        // Check if this is a "first time client only" error for referral codes
        if (isFirstTimeClientError(rawMessage)) {
          // Clear the promo code from local state, Redux store (and localStorage via persist)
          setPromoCode('')
          dispatchInstance(removePromoCode())
          toast({
            title:
              'The referral code can only be used by first time clients. It has therefore been removed.',
            status: 'warning',
            duration: 5000,
            isClosable: true,
            position: 'top-right',
          })
        } else {
          toast({
            title: sanitizeErrorMessage(err, 'Failed to apply code'),
            status: 'error',
            duration: 3000,
            isClosable: true,
            position: 'top-right',
          })
        }
      }
    } else {
      // Try referral code first (original behavior for manual apply)
      let referralCodeError = null

      try {
        const referralResponse = await setReferralCode({
          variables: { id: cartState.cartId, referralCode: codeToApply },
        })
        processCartItems(referralResponse.data.cartSetReferralCode, setWithAddons, setWithoutAddons)
        setAppliedOfferCode(codeToApply)
        toast({
          title: `Referral code applied successfully`,
          status: 'success',
          duration: 3000,
          isClosable: true,
          position: 'top-right',
        })
        dispatchInstance(removePromoCode())
        refetch()
        return
      } catch (refErr: any) {
        // Store the referral error to check later
        referralCodeError = refErr
      }

      // Fall back to offer code
      try {
        const response = await addCartOffer({
          variables: { id: cartState.cartId, offerCode: codeToApply },
        })
        if (response.data.addCartOffer.offer?.code) {
          setPromoCode(response.data.addCartOffer.offer.code)
        }
        processCartItems(response.data.addCartOffer, setWithAddons, setWithoutAddons)
        setAppliedOfferCode(codeToApply)
        toast({
          title: `Offer applied successfully`,
          status: 'success',
          duration: 3000,
          isClosable: true,
          position: 'top-right',
        })
        dispatchInstance(removePromoCode())
        refetch()
      } catch (err: any) {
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
            position: 'top-right',
          })
        } else {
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
  }

  const handleRemoveOffer = async () => {
    try {
      // Get the offer ID from the cart
      const offerId = summaryData?.cart?.offers?.[0]?.id

      if (!offerId) {
        toast({
          title: 'No offer to remove',
          status: 'warning',
          duration: 3000,
          isClosable: true,
          position: 'top-right',
        })
        return
      }

      const response = await removeCartOffer({
        variables: { id: cartState.cartId, offerId },
      })

      processCartItems(response.data.removeCartOffer, setWithAddons, setWithoutAddons)
      setPromoCode('')
      setAppliedOfferCode('')

      toast({
        title: 'Code removed successfully',
        status: 'success',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      })

      refetch()
    } catch (err: any) {
      console.error('Remove offer error:', err)
      toast({
        title: 'Failed to remove code',
        description: 'Please try again.',
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      })
    }
  }

  const [_xeominNonMemberProductLocation, setXeominNonMemberProductLocation] = useState(null)
  const [_showPriceInformation, setShowPriceInformation] = useState(false)
  const [_withAddons, setWithAddons] = useState<CartBookableItem[]>([])
  const [_withoutAddons, setWithoutAddons] = useState<CartBookableItem[]>([])
  const [isDepositAmountZero, setIsDepositAmountZero] = useState(false)
  const [cartData, setCartData] = useState({})
  const [selectCartPaymentMethod] = useMutation(SELECT_CART_PAYMENT_METHOD)
  const [checkoutFlow] = useMutation(CHECKOUT_CART_MUTATION)
  const [requirePaymentByForce, setRequirePaymentByForce] = useState(true)
  const [appliedOfferCode, setAppliedOfferCode] = useState<string>('')
  const hasAutoAppliedPromoRef = useRef(false)
  const toast = useToast()

  const [paymentInfo, setPaymentInfo] = useState<PaymentInfo>(
    initialPaymentInfo || {
      cardNumber: '',
      expDate: '',
      cvv: '',
      zipCode: '',
      id: '',
    },
  )
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({})
  const newCardIncomplete = isNewCardIncomplete(paymentInfo)
  const [promoCode, setPromoCode] = useState('')
  const pathname = usePathname()
  const location = { state: useLocationState() }

  // Helper function to get authentication context
  const getAuthContext = () => {
    // If clientToken exists, use it (existing users)
    if (location.state?.clientToken) {
      return { clientToken: location.state.clientToken }
    }
    // New users who skipped OTP - use admin API for their first checkout
    if (location.state?.skipOTP) {
      return {} // Empty context uses admin API via VITE_API_AUTHORIZATION
    }
    // Default: use admin API
    return {}
  }

  const { data } = useQuery<QueryResult>(MY_CREDIT_CARDS_QUERY, {
    skip: !location.state?.clientToken, // Skip query if no clientToken
    fetchPolicy: 'network-only',
    context: {
      clientToken: location.state?.clientToken,
    },
  })

  const creditCards = data?.myCreditCards?.edges || []
  const uniqueCards = creditCards.filter(
    (card, index, self) => self.findIndex((c) => c.node.last4 === card.node.last4) === index,
  )

  useEffect(() => {
    // Fetch cart data when cartId becomes available (after redux-persist rehydration)
    if (cartState.cartId) {
      fetchCartData({ variables: { id: cartState.cartId } })
    }
  }, [cartState.cartId, fetchCartData])

  // Process cart data when summaryData changes (replaces onCompleted)
  useEffect(() => {
    if (!summaryData?.cart) return

    setCartData(summaryData)
    const nonXeominPackage =
      summaryData?.cart?.availableCategories
        ?.find((category) => category.categoryType === 'PRODUCT')
        ?.availableItems?.find((item) => item?.name?.includes('Non-Member')) || null

    setXeominNonMemberProductLocation(nonXeominPackage)
    if (summaryData.cart?.offers?.length > 0) {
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
    // Auto-apply promo code from URL/Redux when cart data is ready
    const shouldAutoApply =
      promoCodeFromState && // Have a promo code to apply
      cartState.cartId && // Cart exists
      summaryData?.cart && // Cart data loaded
      summaryData?.cart?.selectedItems?.length > 0 && // Cart has items
      !hasAutoAppliedPromoRef.current && // Haven't auto-applied yet
      !appliedOfferCode && // No code currently applied
      summaryData.cart.offers !== undefined // Offers field exists (cart ready)

    if (shouldAutoApply) {
      hasAutoAppliedPromoRef.current = true

      // Delay to ensure cart is fully ready and stable
      const timer = setTimeout(() => {
        setPromoCode(promoCodeFromState)
        handleApplyOffer(promoCodeFromState, true) // Pass true for isAutoApply
      }, 1500)

      return () => clearTimeout(timer)
    }
  }, [promoCodeFromState, cartState.cartId, summaryData, appliedOfferCode])

  useEffect(() => {
    // Reset auto-apply flag if a different promo code comes from URL
    if (promoCodeFromState && promoCodeFromState !== appliedOfferCode) {
      hasAutoAppliedPromoRef.current = false
    }
  }, [promoCodeFromState, appliedOfferCode])

  useEffect(() => {
    if (summaryData?.cart?.offers && summaryData.cart.offers.length > 0) {
      const offerCode = summaryData.cart.offers[0].code
      // Only sync if we don't already have a tracked code
      if (!appliedOfferCode && !isUUID(offerCode)) {
        setAppliedOfferCode(offerCode)
        setPromoCode(offerCode)
      }
    }
  }, [summaryData?.cart?.offers])

  const router = useRouter()
  const [reserveCartBookableItems] = useMutation(RESERVE_CART_BOOKABLE_ITEMS)

  const reserveBooking = (
    checkOutVariables: any,
    locationState: any,
    handleSpinnerAndRedirect: any,
    clientToken: string,
  ) => {
    // Use clientToken if provided, otherwise use empty context (admin API)
    const authContext = clientToken ? { clientToken } : {}

    reserveCartBookableItems({
      variables: {
        bookableTimeId: location.state.bookableTime,
        id: cartState.cartId,
      },
      context: authContext,
    })
      .then(() => {
        checkoutFlow({
          variables: checkOutVariables,
          context: authContext,
        })
          .then((res) => {
            trackEventAcrossAnalyticsPlatforms('booking_confirmed', {
              name: locationState.clientName,
              number: locationState.clientNumber,
              services: locationState.services,
              state: locationState.state,
              // email: clientData?.email || ''
            })
            handleSpinnerAndRedirect(res.data.checkoutCart.appointments[0].appointmentId)
          })
          .catch((error) => {
            setIsDisableBtn(false)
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

  const handleExistingCardCheckout = async () => {
    const checkOutvariables = {
      id: cartState.cartId,
    }

    await selectCartPaymentMethod({
      variables: {
        id: cartState.cartId,
        paymentMethodId: paymentInfo.id,
      },
      context: getAuthContext(),
    })

    await reserveCartBookableItems({
      variables: {
        bookableTimeId: location.state.bookableTime,
        id: cartState.cartId,
      },
      context: getAuthContext(),
    })

    const res = await checkoutFlow({
      variables: checkOutvariables,
      context: getAuthContext(),
    })

    dispatchInstance(
      setCartId({
        shouldScheduleFreeConsultation: false,
      }),
    )

    const appointmentId = res.data.checkoutCart?.appointments[0]?.appointmentId || null
    handleSpinnerAndRedirect(appointmentId)
  }

  const handleSpinnerAndRedirect = (appointmentId: string | null = null) => {
    dispatchInstance(setCartId({ appointmentId }))
    setIsDisableBtn(false)
    const clientDetail = {
      clientId: location.state.clientId,
      clientIdName: location.state.clientName,
    }
    trackEventAcrossAnalyticsPlatforms('booking_confirmed', clientDetail)
    router.push('/v2-booked', {
      state: { ...location.state, appointmentId: appointmentId },
    })
  }

  const tokenizeNewCard = async () => {
    const result = await tokenizeCard({
      cardNumber: paymentInfo.cardNumber,
      expDate: paymentInfo.expDate,
      cvv: paymentInfo.cvv,
      zipCode: paymentInfo.zipCode,
      cardholderName: location.state.clientName,
    })

    if (!result.success) {
      throw new Error(result.error || 'Failed to process card')
    }

    return { token: result.token! }
  }

  const handleNewCardCheckout = async () => {
    const checkOutvariables = {
      id: cartState.cartId,
    }

    if (isDepositAmountZero && !requirePaymentByForce) {
      reserveBooking(
        checkOutvariables,
        location.state,
        handleSpinnerAndRedirect,
        location.state?.clientToken || '',
      )
      return
    }

    const tokenResult = await tokenizeNewCard()

    const variables = {
      id: cartState.cartId,
      token: tokenResult.token,
      select: true,
    }

    await addPaymentMethod({
      variables,
      context: getAuthContext(),
    })

    reserveBooking(
      checkOutvariables,
      location.state,
      handleSpinnerAndRedirect,
      location.state?.clientToken || '',
    )

    dispatchInstance(
      setCartId({
        shouldScheduleFreeConsultation: false,
      }),
    )

    // Only save card to client profile if we have clientToken
    if (location.state?.clientToken) {
      creditCardAddMutation({
        variables: {
          nickname: location.state.clientName,
          vaultToken: tokenResult.token,
        },
        context: {
          clientToken: location.state.clientToken,
        },
      })
    }
  }

  const confirmBooking = async () => {
    // Require either clientToken (existing user with OTP) or skipOTP flag (new user)
    if (!location.state?.clientToken && !location.state?.skipOTP) {
      toast({
        title: 'Authentication Required',
        description: 'Please complete phone verification to continue.',
        status: 'error',
        duration: 6000,
        isClosable: true,
        position: 'top-right',
      })
      setIsLoading(false)
      setIsDisableBtn(false)
      return
    }

    if (!isNewCardInfoValid(paymentInfo, setValidationErrors)) {
      // Show first validation error
      const firstError = Object.values(validationErrors)[0]
      toast({
        title: firstError || 'Please complete all card information before continuing.',
        status: 'error',
        duration: 4000,
        isClosable: true,
        position: 'top-right',
      })
      return
    }

    setIsLoading(true)
    setIsDisableBtn(true)

    // Save services to Redux before checkout
    const selectedServices =
      cartData?.cart?.selectedItems?.map((item: any) => ({
        name: cleanServiceName(item?.item?.name),
        duration: item?.item?.listDuration,
        price: item?.price,
      })) || []

    dispatchInstance(
      setCartId({
        selectedServices,
      }),
    )

    try {
      if (paymentInfo.id) {
        await handleExistingCardCheckout()
      } else {
        await handleNewCardCheckout()
      }
    } catch (error: any) {
      toast({
        title: sanitizeErrorMessage(error, 'Something went wrong. Please try again.'),
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      })

      setIsDisableBtn(false)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div>
      {!forceShowLoader ? (
        <div>
          <div className="grid grid-cols-1 lg:grid-cols-2 lg:gap-12">
            <div ref={leftColumnRef}>
              <div>
                {
                  <div className="pb-10 lg:pb-0">
                    <p className="text-2xl lg:text-4xl font-bold mb-8">
                      <span className="capitalize">
                        {location?.state?.clientName?.split(' ')?.[0] ?? ''}
                      </span>
                      , let's confirm your appointment
                    </p>

                    {!!cartData?.cart?.summary?.depositAmount && (
                      <p className="text-sm">
                        A ${cartData?.cart?.summary?.depositAmount / 100} deposit towards your
                        service is required to secure your appointment. The remainder of your total
                        will be due upon service.
                      </p>
                    )}

                    <h2 className="text-lg lg:text-2xl font-medium mt-8">Payment Details</h2>
                    {location.state?.clientToken && uniqueCards.length > 0 && (
                      <>
                        <p className="mt-3 text-base">Saved Cards</p>
                        <CreditCardInput
                          ref={creditCardRef}
                          id="select-card-payment"
                          title="Credit Card Number"
                          placeholder="Credit Card Number"
                          cardDetails={uniqueCards}
                          setPaymentInfo={setPaymentInfo}
                        />
                      </>
                    )}
                    {!paymentInfo.id && (
                      <div className="mt-6 grid grid-cols-1 gap-6">
                        <PaymentInputComponent
                          id="card-number"
                          type="text"
                          title="Credit Card Number"
                          placeholder="1234 5678 9101 1234"
                          defaultValue={paymentInfo.cardNumber}
                          value={paymentInfo.cardNumber}
                          isNewDesign={true}
                          error={validationErrors.cardNumber}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                            let value = e.target.value.replace(/\D/g, '') // Remove all non-numeric characters

                            // Limit to 16 digits (for credit card number length)
                            if (value.length > 16) {
                              value = value.slice(0, 16)
                            }

                            // Insert spaces after every 4 digits
                            value = value.replace(/(.{4})(?=.)/g, '$1 ')

                            // Clear error when user types
                            if (validationErrors.cardNumber) {
                              setValidationErrors((prev) => ({ ...prev, cardNumber: undefined }))
                            }

                            // Update the payment info state with the formatted value
                            setPaymentInfo({
                              ...paymentInfo,
                              cardNumber: value,
                            })
                          }}
                        />

                        <div className="grid grid-cols-2 gap-2">
                          <PaymentInputComponent
                            id="exp-date"
                            type="text"
                            title="Expiration"
                            placeholder="MM/YYYY"
                            value={paymentInfo.expDate}
                            isNewDesign={true}
                            error={validationErrors.expDate}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                              let value = e.target.value

                              // Remove any non-numeric characters to allow only digits
                              value = value.replace(/\D/g, '')

                              // Automatically insert the hyphen after two digits (e.g., 09-)
                              if (value.length > 2) {
                                value = `${value.slice(0, 2)}-${value.slice(2, 6)}`
                              }

                              // Clear error when user types
                              if (validationErrors.expDate) {
                                setValidationErrors((prev) => ({ ...prev, expDate: undefined }))
                              }

                              // Update the state only if the value is still in a valid format (mm-yyyy)
                              if (value.length <= 7) {
                                setPaymentInfo({
                                  ...paymentInfo,
                                  expDate: value,
                                })
                              }
                            }}
                          />

                          <PaymentInputComponent
                            id="cvc"
                            type="text"
                            title="CVC"
                            placeholder="CVC"
                            value={paymentInfo.cvv}
                            isNewDesign={true}
                            error={validationErrors.cvv}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                              const value = e.target.value
                              // Clear error when user types
                              if (validationErrors.cvv) {
                                setValidationErrors((prev) => ({ ...prev, cvv: undefined }))
                              }
                              if (/^\d{0,4}$/.test(value)) {
                                setPaymentInfo({
                                  ...paymentInfo,
                                  cvv: value,
                                })
                              }
                            }}
                          />
                        </div>

                        <PaymentInputComponent
                          id="zipcode"
                          type="text"
                          title="Postal Code"
                          isNewDesign={true}
                          placeholder="12345"
                          value={paymentInfo.zipCode}
                          error={validationErrors.zipCode}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                            // Clear error when user types
                            if (validationErrors.zipCode) {
                              setValidationErrors((prev) => ({ ...prev, zipCode: undefined }))
                            }
                            setPaymentInfo({
                              ...paymentInfo,
                              zipCode: e.target.value,
                            })
                          }}
                        />
                      </div>
                    )}

                    <div className="mt-10">
                      {(() => {
                        // Check if there's an offer in the cart (regardless of UUID)
                        const hasActiveOffer =
                          summaryData?.cart?.offers && summaryData.cart.offers.length > 0

                        // Use locally tracked code if available, otherwise fall back to API response
                        const appliedCode =
                          appliedOfferCode ||
                          (hasActiveOffer && !isUUID(summaryData.cart.offers[0].code)
                            ? summaryData.cart.offers[0].code
                            : '')

                        // Only show as applied if we have a code to display
                        const isCodeApplied = !!appliedCode

                        return (
                          <PaymentInputComponent
                            id="promo-code"
                            type="text"
                            title="Promo or Referral Code"
                            placeholder="Have Promo or Referral Code?"
                            value={promoCode}
                            isNewDesign={true}
                            showButton={!isCodeApplied}
                            buttonClick={() => handleApplyOffer()}
                            btnDisable={promoCode.toLowerCase() === appliedCode?.toLowerCase()}
                            isApplied={isCodeApplied}
                            appliedCode={appliedCode}
                            onRemove={handleRemoveOffer}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                              setPromoCode(e.target.value)
                            }}
                          />
                        )
                      })()}
                    </div>
                    <div className="hidden lg:block mt-10">
                      <p className="text-xs">
                        By confirming your appointment you're agreeing to our Terms of Use, and
                        Privacy Policy.
                      </p>
                      <p className="text-xs mt-2.5">
                        I agree to the cancellation policy and understand that cancellations or
                        rescheduling with less than 12 hours notice will result in a $
                        {cartData?.cart?.summary?.depositAmount / 100} fee.
                      </p>
                    </div>
                    <div className="hidden lg:flex justify-center">
                      <button
                        className={clsx(
                          'bg-[#BB8985] text-[20px] text-white border border-[#D8D8D8] rounded-[4rem] mt-4 relative w-full py-3',
                          isDisableBtn || newCardIncomplete
                            ? 'opacity-60 cursor-not-allowed'
                            : 'hover:bg-[#BB8985]',
                        )}
                        disabled={isDisableBtn || newCardIncomplete}
                        onClick={confirmBooking}
                      >
                        <span className="flex items-center justify-center">
                          {isDisableBtn && (
                            <span className="pr-4">
                              <Spinner />
                            </span>
                          )}
                          Book Appointment
                        </span>
                      </button>
                    </div>
                  </div>
                }
              </div>
            </div>
            <div className="lg:bg-[#F5F5F5] lg:p-5 rounded-[20px]" ref={rightColumnRef}>
              <div>
                <p className="text-xl lg:text-2xl">Appointment Details</p>

                <p className="text-base font-semibold mt-2">Location</p>

                <p className="font-normal text-sm">
                  {formatDateTimeWithTimezone(String(cartState?.bookedTime), cartState.locationTz)}
                </p>

                <p className="font-normal text-sm">{cartState?.studio}</p>

                <p className="text-base font-semibold mt-3">Services</p>

                <div>
                  {(cartData?.cart?.selectedItems ?? []).map((selectedItem, index) => (
                    <div key={index} className="flex justify-between">
                      <p>{cleanServiceName(selectedItem?.item?.name)}</p>
                      <p>${(selectedItem?.price ?? 0) / 100}</p>
                    </div>
                  ))}

                  <hr className="border-[#d8d8d8] border-t my-4" />

                  {(cartData?.cart?.summary?.discountAmount ?? 0) > 0 && (
                    <div className="flex justify-between text-green-500">
                      <p>Discount</p>
                      <p>-${(cartData?.cart?.summary?.discountAmount ?? 0) / 100}</p>
                    </div>
                  )}

                  <div className="flex justify-between font-bold">
                    <p>Total</p>
                    <p>
                      $
                      {((cartData?.cart?.selectedItems ?? []).reduce(
                        (accum, single) => accum + (single.price ?? 0),
                        0,
                      ) -
                        (cartData?.cart?.summary?.discountAmount ?? 0)) /
                        100}
                    </p>
                  </div>

                  {!!cartData?.cart?.summary?.depositAmount && (
                    <div>
                      <div className="flex justify-between">
                        <p>Deposit</p>
                        <p>${cartData?.cart?.summary?.depositAmount / 100}</p>
                      </div>

                      <div className="flex justify-between">
                        <p>Due at service</p>
                        <p>
                          $
                          {((cartData?.cart?.selectedItems ?? []).reduce(
                            (accum, single) => accum + (single.price ?? 0),
                            0,
                          ) -
                            (cartData?.cart?.summary?.discountAmount ?? 0) -
                            (cartData?.cart?.summary?.depositAmount ?? 0)) /
                            100}
                        </p>
                      </div>
                    </div>
                  )}

                  <hr className="border-[#d8d8d8] border-t my-4" />
                </div>
              </div>
              <div className="hidden lg:block mt-6 rounded-[20px] overflow-hidden">
                <img
                  src={paymentServiceImage}
                  className="w-full object-cover"
                  alt="Payment service"
                />
              </div>
            </div>

            <div className="flex lg:hidden text-[12px] font-light">
              <p>
                By confirming your appointment you're agreeing to our Terms of Use, and Privacy
                Policy.
              </p>
              {/*<p>*/}
              {/*  There is $25 fee for no show appointment or if you do not reschedule or cancel your appointment 12 hours in advance.*/}
              {/*</p>*/}
            </div>

            <div className="flex lg:hidden justify-center pb-4">
              <button
                className={clsx(
                  'bg-[#BB8985] text-[20px] text-white border border-[#D8D8D8] rounded-[4rem] mt-4 relative w-full py-3',
                  isDisableBtn || newCardIncomplete
                    ? 'opacity-60 cursor-not-allowed'
                    : 'hover:bg-[#BB8985]',
                )}
                disabled={isDisableBtn || newCardIncomplete}
                onClick={confirmBooking}
              >
                <span className="flex items-center justify-center">
                  {isDisableBtn && (
                    <span className="pr-4">
                      <Spinner />
                    </span>
                  )}
                  Book Appointment
                </span>
              </button>
            </div>
          </div>
          {/* )} */}
        </div>
      ) : (
        <LogoSpinner />
      )}
    </div>
  )
}

export default ConfirmYourAppointment
