'use client'


import { useLocationState } from '@/hooks/useAppRouter'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useMutation, useQuery } from '@apollo/client'
import { Field, Form, Formik } from 'formik'
import React, { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { MyCreditCards } from '../../graphql/queries/bookingDetail'
import { RootState } from '../../redux/store/store.ts'
import { CartBookableItem } from '../../types/payment.ts'
import { appointmentServiceImage, newServiceImage } from '../../utils/images'
import Button from '../button'
import InputField from '../input/input.tsx'
import LogoSpinner from '../loading/logoSpinner'
import { processCartItems } from '../payment/processCartItem.ts'
import { trackMixPanelEvent } from '../../utils/mixpanel.ts'
import { setCartId } from '../../redux/reducers/cartReducer.ts'
import { PhoneSchema } from '../../utils/validation.ts'
import {
  SEND_CART_OWNERSHIP_CODE_MUTATION,
  UPDATE_CART_USER_INFORMATION_MUTATION,
} from '../../graphql/mutation/client.tsx'
import { trackEventAcrossAnalyticsPlatforms } from '../../utils/helper.ts'
import { TitleLabel } from '../shared/index.ts'
import { Spinner } from '@/components/ui'

interface ServiceComponentProps {
  onContinue?: () => void
}

interface FormValues {
  phone: string
}

const PhoneNumberComponent = ({ onContinue }: ServiceComponentProps) => {
  const leftColumnRef = useRef<HTMLDivElement>(null)
  const rightColumnRef = useRef<HTMLDivElement>(null)
  const [forceShowLoader, setForceShowLoader] = useState(false)
  const [isFetching, setIsFetching] = useState(false)
  const dispatch = useDispatch()
  const [sendCartOwnershipCode] = useMutation(SEND_CART_OWNERSHIP_CODE_MUTATION)
  const [updateCartClientInformation] = useMutation(UPDATE_CART_USER_INFORMATION_MUTATION)
  const [isDisableBtn, setIsDisableBtn] = useState(false)

  const handleSubmit = async (values: typeof userInfo) => {
    trackEventAcrossAnalyticsPlatforms('phone_number_entered')
    if (isFetching) return // Prevent duplicate calls
    setIsDisableBtn(true)
    setIsFetching(true)
    try {
      const headers = {
        'Content-Type': 'application/json',
        Cookie: 'mailo_language=en',
      }

      const requestPayload = JSON.stringify({
        method: 'rest',
        query_for: 'VERIFY_USER_PHONE_NUMBER',
        first: 10,
        query: `mobilePhone='${values.phoneNumber}'`,
      })

      const response = await fetch(process.env.NEXT_PUBLIC_API_GRAPHQL_PROXY, {
        method: 'POST',
        headers: headers,
        body: requestPayload,
        redirect: 'follow',
      })

      const data = await response.json()
      const clients = data?.data?.clients?.edges || []
      dispatch(setCartId({ phoneNumber: values.phoneNumber }))

      if (clients.length) {
        // EXISTING USER - Use cart ownership code
        const currentClient = clients[0].node

        const sendCartOwnershipCodeResponse = await sendCartOwnershipCode({
          variables: { mobilePhone: values.phoneNumber },
        })

        setIsDisableBtn(false)
        router.push(`/v2-otp`, {
          state: {
            ...location.state,
            otpId:
              sendCartOwnershipCodeResponse?.data.sendCartOwnershipCodeBySms?.cartOwnershipCodeId,
            number: values.phoneNumber,
            firstName: currentClient?.name?.split(' ')[0],
            clientName: currentClient.name,
            clientId: currentClient.id,
          },
        })
      } else {
        // NEW USER - Skip OTP, go directly to info form
        // Boulevard's API requires existing client account for OTP
        setIsDisableBtn(false)
        router.push(`/info`, {
          state: {
            ...location.state,
            number: values.phoneNumber,
            skipOTP: true, // Flag for validation
          },
        })
      }
    } catch (err) {
      console.error('Error fetching phone verification:', err)
    } finally {
      setIsFetching(false)
    }
  }

  const [userInfo, setUserInfo] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    hasCardOnFile: false,
    clientId: '',
  })

  const [pageType, setPageType] = useState<string>('lets_get_you_scheduled')

  const searchParams = useSearchParams()

  const [isNewToApp] = useState(searchParams.get('new_to_app') === 'true')

  // payment related code
  const [_xeominNonMemberProductLocation, setXeominNonMemberProductLocation] = useState(null)
  const [_showPriceInformation, setShowPriceInformation] = useState(false)
  const [_withAddons, setWithAddons] = useState<CartBookableItem[]>([])
  const [_withoutAddons, setWithoutAddons] = useState<CartBookableItem[]>([])
  const [_isDepositAmountZero, setIsDepositAmountZero] = useState(false)
  const [promoCode, setPromoCode] = useState('')
  const cartState = useSelector((state: RootState) => state.cart)
  const uniqueCards = []

  const pathname = usePathname()
  const location = { state: useLocationState() }
  const router = useRouter()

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
      setPromoCode(summaryData.cart?.offers[0].code || '')
      processCartItems(summaryData, setWithAddons, setWithoutAddons)
    } else {
      setShowPriceInformation(true)
      if (summaryData?.cart?.offers?.length > 0) {
        setPromoCode(summaryData.cart.offers[0].code || '')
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
    if (isNewToApp) {
      setPageType('treatment_page')
    }
  }, [isNewToApp])

  useEffect(() => {
    // const currentPage = searchParams.get("current_page") || 'help';
    // setPageType(currentPage);
  }, [searchParams.toString()])

  return (
    <div className="h-[calc(100dvh-89px)] overflow-auto lg:overflow-hidden mt-6 md:mt-0">
      {!forceShowLoader ? (
        <div>
          <div className="text-start lg:text-center">
            {pageType !== 'lets_get_you_scheduled' &&
              pageType !== 'service_detail' &&
              pageType !== 'single_treatment_list' &&
              pageType !== 'you_are_booked' &&
              pageType !== 'confirm_your_appointment' && (
                <img
                  src={newServiceImage}
                  className="w-full md:w-[120px] xl:w-[177px] aspect-square object-cover mx-auto rounded-md block lg:hidden"
                  alt="Service"
                />
              )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 pt-1 md:pt-0 gap-12 h-auto md:h-[calc(100dvh-184px)] justify-items-center">
            <div
              className="justify-self-end flex justify-center flex-col h-full lg:h-[calc(100dvh-184px)] overflow-hidden overflow-y-scroll no-scrollbar relative w-full md:w-auto max-w-md"
              ref={leftColumnRef}
            >
              {pageType === 'lets_get_you_scheduled' && (
                <div className="mt-[20%]">
                  <TitleLabel title="Let's get you scheduled" />
                  <p className="font-normal md:font-semibold text-sm md:text-xl mt-4">
                    Verifying your phone number helps us confirm your account.
                  </p>

                  <Formik
                    initialValues={userInfo}
                    validationSchema={PhoneSchema}
                    onSubmit={handleSubmit}
                    enableReinitialize
                  >
                    {({ errors, touched }) => (
                      <Form>
                        <div className="flex flex-col gap-4">
                          <div className="mt-10">
                            <label
                              className="text-brand-primary font-normal text-base mb-4 leading-normal"
                              htmlFor="phoneNumber"
                            >
                              Phone Number
                            </label>

                            <Field
                              as={InputField}
                              name="phoneNumber"
                              placeholder="(123) 456-789"
                              e2eTitle="phoneNumber"
                              className="border-0 border-b border-[#5D5959] rounded-none pl-0 text-sm md:text-base p-0 h-[30px]"
                            />
                            {errors.phoneNumber && touched.phoneNumber && (
                              <p className="text-xs text-red-500 mt-2">{errors.phoneNumber}</p>
                            )}
                          </div>

                          <div className="h-[45px] lg:h-[50px] mt-10 flex justify-center">
                            <Button
                              type="submit"
                              // isLoading={isLoading || isSubmitting}
                              e2eTitle="continue"
                              isDisable={isDisableBtn}
                              className="px-[48px] text-[20px]"
                            >
                              {isDisableBtn && (
                                <div className="pr-4">
                                  <Spinner />
                                </div>
                              )}
                              {/*{isLoading && (*/}
                              {/*    <div className="pr-4">*/}
                              {/*        <Spinner />*/}
                              {/*    </div>*/}
                              {/*)}*/}
                              Continue
                            </Button>
                          </div>
                        </div>
                      </Form>
                    )}
                  </Formik>
                </div>
              )}
            </div>
            <div
              className="justify-self-start justify-end hidden md:flex h-[232px] md:h-[calc(100dvh-184px)]"
              ref={rightColumnRef}
            >
              <img
                src={appointmentServiceImage}
                className="rounded-t-[20px] rounded-b-[20px] h-full md:h-[calc(100dvh-110px)] w-max object-cover"
                alt="Appointment service"
              />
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

export default PhoneNumberComponent
