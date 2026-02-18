'use client'


import { useLocationState } from '@/hooks/useAppRouter'
import { useRouter, usePathname } from 'next/navigation'
import { useMutation } from '@apollo/client'
import { Field, Form, Formik } from 'formik'
import React, { useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { RootState } from '../../redux/store/store.ts'
import { trackEventAcrossAnalyticsPlatforms } from '../../utils/helper.ts'
import { appointmentServiceImage } from '../../utils/images'
import Button from '../button'
import InputField from '../input/input.tsx'
import LogoSpinner from '../loading/logoSpinner'
import {
  MULTI_CLIENT_PASSWORDLESS_AUTH_SIGNIN,
  SEND_VERIFICATION_CODE_MUTATION,
  TAKE_CART_OWNERSHIP,
} from '../../graphql/mutation/client.tsx'
import { RESERVE_CART_BOOKABLE_ITEMS } from '../../graphql/queries/reservebookableitem.tsx'
import { useOtpTimer } from '../../utils/otpTimer.ts'
import { OtpCodeSchema } from '../../utils/validation.ts'
import { useToast } from '@/hooks/useToast'
import { Spinner } from '@/components/ui'
import { sanitizeErrorMessage } from '@/utils/errorSanitizer'

interface ServiceComponentProps {
  onContinue?: () => void
}

const OTPComponentPage = ({ onContinue }: ServiceComponentProps) => {
  const leftColumnRef = useRef<HTMLDivElement>(null)
  const dispatchInstance = useDispatch()
  const rightColumnRef = useRef<HTMLDivElement>(null)
  const [forceShowLoader, setForceShowLoader] = useState(false)
  const [multiClientLogin] = useMutation(MULTI_CLIENT_PASSWORDLESS_AUTH_SIGNIN)
  const [isLoading, setIsloading] = useState(false)
  const [pin, setPin] = useState('')
  const [takeCartOwnership] = useMutation(TAKE_CART_OWNERSHIP)
  const [reserveCartBookableItems] = useMutation(RESERVE_CART_BOOKABLE_ITEMS)
  const { timeLeft, resetTimer, formattedTime } = useOtpTimer(30, 'resend_timer')
  const toast = useToast()

  const handleSubmit = async (value: string) => {
    trackEventAcrossAnalyticsPlatforms('otp_entered')
    setIsDisableBtn(true)
    try {
      setIsloading(true)

      const loginResponse = await multiClientLogin({
        variables: {
          requestId: location?.state?.otpId,
          code: value.pin || pin,
        },
      })

      const clients = loginResponse.data?.clientPasswordlessAuthMultiClientSignIn?.clients

      if (!clients || clients.length === 0) {
        throw new Error('No clients returned from login response.')
      }

      const currentClient = loginResponse.data.clientPasswordlessAuthMultiClientSignIn.clients.find(
        (singleClient) => singleClient.client?.id == location.state.clientId,
      )

      const clientToken = currentClient.token

      await takeCartOwnership({
        variables: { cartId: cartState.cartId },
        context: { clientToken },
      })
      const locationState = location.state
      await reserveCartBookableItems({
        variables: {
          bookableTimeId: locationState.bookableTime,
          id: cartState.cartId,
        },
      })

      resetTimer()
      setIsloading(false)

      trackEventAcrossAnalyticsPlatforms('client_verified', {
        name: locationState.clientName,
        state: locationState.state,
        number: locationState.number,
        services: locationState.services,
      })

      setIsDisableBtn(false)
      router.push(`/v2-confirm-your-appointment`, {
        state: {
          ...location.state,
          clientToken,
          clientId: location.state.clientId,
          clientName: location.state.clientName,
        },
      })
    } catch (err) {
      console.error('OTP verification error:', err)
      toast({
        title: sanitizeErrorMessage(err, 'Verification failed. Please try again.'),
        status: 'error',
        duration: 3000,
        position: 'top-right',
      })
    } finally {
      setIsloading(false)
      setIsDisableBtn(false)
    }
  }

  const [userInfo, setUserInfo] = useState({
    pin: '',
  })

  const [sendCode] = useMutation(SEND_VERIFICATION_CODE_MUTATION)

  const handleResend = () => {
    sendCode({
      variables: {
        phoneNumber: location.state.number,
        requestSource: 'LOGIN',
      },
    }).then((response) => {
      router.push('', {
        replace: true,
        state: {
          ...location.state,
          otpId: response.data.clientPasswordlessAuthSendVerificationCodeToSms.requestId,
        },
      })

      resetTimer()
      return
    })
    resetTimer()
  }

  const cartState = useSelector((state: RootState) => state.cart)
  const [isDisableBtn, setIsDisableBtn] = useState(false)
  const pathname = usePathname()
  const location = { state: useLocationState() }
  const router = useRouter()

  return (
    <div className="px-6 h-[calc(100dvh-89px)] overflow-auto lg:overflow-hidden mt-2.5 md:mt-0">
      {!forceShowLoader ? (
        <div>
          <div className="text-start lg:text-center">
            <div className="flex justify-start lg:justify-center text-xl lg:text-4xl font-semibold"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 pt-1 md:pt-4 px-10 gap-2 md:gap-12 mx-auto justify-items-center">
            <div
              className="order-2 md:order-1 flex justify-center flex-col h-full lg:h-[calc(100dvh-184px)] overflow-hidden overflow-y-auto no-scrollbar relative w-full lg:w-auto max-w-md"
              ref={leftColumnRef}
            >
              {
                <div className="mt-[20%]">
                  <p className="text-2xl md:text-4xl font-bold mb-4">Enter verification code</p>
                  <p className="text-sm md:text-xl font-normal lg:font-bold">
                    Enter the 6-digit code sent to {cartState.phoneNumber}. This may take a moment
                  </p>

                  <Formik
                    initialValues={userInfo}
                    validationSchema={OtpCodeSchema}
                    onSubmit={handleSubmit}
                    enableReinitialize
                  >
                    {({ errors, touched }) => (
                      <Form>
                        <div className="flex flex-col gap-4">
                          <div className="mt-4">
                            <label
                              className="text-brand-primary font-normal text-base"
                              htmlFor="pin"
                            >
                              Verification Code
                            </label>

                            <div className="relative">
                              <Field
                                as={InputField}
                                name="pin"
                                placeholder="123456"
                                e2eTitle="phoneNumber"
                                className="border-0 border-b border-[#5D5959] rounded-none pl-0 h-10 text-base"
                              />

                              <div
                                className="absolute right-2.5"
                                style={{
                                  top: '50%',
                                  transform: 'translateY(-50%)',
                                }}
                              >
                                {timeLeft > 0 ? (
                                  <span onClick={() => handleResend()}>
                                    Resend in {formattedTime}
                                  </span>
                                ) : (
                                  <span
                                    className="text-[#707070] cursor-pointer font-normal"
                                    onClick={() => handleResend()}
                                  >
                                    <u>Resend</u>
                                  </span>
                                )}
                              </div>
                            </div>

                            {errors.pin && touched.pin && (
                              <p className="text-xs text-red-500 mt-2">{errors.pin}</p>
                            )}
                          </div>

                          <div className="h-[45px] lg:h-10 mt-4 flex justify-center">
                            <Button
                              width="50%"
                              type="submit"
                              // isLoading={isLoading || isSubmitting}
                              e2eTitle="continue"
                              isDisable={isDisableBtn}
                              sx={{
                                textTransform: 'capitalize',
                              }}
                            >
                              {isDisableBtn && (
                                <div className="pr-4">
                                  <Spinner />
                                </div>
                              )}
                              Verify
                            </Button>
                          </div>
                        </div>
                      </Form>
                    )}
                  </Formik>
                </div>
              }
            </div>
            <div
              className="order-1 md:order-2 hidden md:flex h-[372px] md:h-full w-full"
              ref={rightColumnRef}
            >
              <img
                src={appointmentServiceImage}
                className="rounded-[20px] h-full max-h-[80dvh] w-full md:max-w-fit object-cover md:object-contain"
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

export default OTPComponentPage
