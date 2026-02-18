'use client'


import { useLocationState } from '@/hooks/useAppRouter'
import { useRouter, usePathname } from 'next/navigation'
import { useState } from 'react'
import ClientImageGrid from './clientImageGrid'
import { authImage } from '../../utils/images'
import Button from '../button'
import {
  MULTI_CLIENT_PASSWORDLESS_AUTH_SIGNIN,
  SEND_VERIFICATION_CODE_MUTATION,
  TAKE_CART_OWNERSHIP,
} from '../../graphql/mutation/client'
import { useMutation } from '@apollo/client'
import { RESERVE_CART_BOOKABLE_ITEMS } from '../../graphql/queries/reservebookableitem'
import { useSelector } from 'react-redux'
import { RootState } from '../../redux/store/store'
import { useOtpTimer } from '../../utils/otpTimer'
import { trackEventAcrossAnalyticsPlatforms } from '../../utils/helper.ts'
import { useToast } from '@/hooks/useToast'
import { Spinner } from '@/components/ui'
import { sanitizeErrorMessage } from '@/utils/errorSanitizer'

const OTPComponent = () => {
  const router = useRouter()
  const pathname = usePathname()
  const location = { state: useLocationState() }
  const toast = useToast()
  const cartState = useSelector((state: RootState) => state.cart)
  const [multiClientLogin] = useMutation(MULTI_CLIENT_PASSWORDLESS_AUTH_SIGNIN)
  const [reserveCartBookableItems] = useMutation(RESERVE_CART_BOOKABLE_ITEMS)
  const [takeCartOwnership] = useMutation(TAKE_CART_OWNERSHIP)
  const [pin, setPin] = useState('')
  const [isPinComplete, setIsPinComplete] = useState(true)
  const [isLoading, setIsloading] = useState(false)
  const [sendCode] = useMutation(SEND_VERIFICATION_CODE_MUTATION)
  const { timeLeft, resetTimer, formattedTime } = useOtpTimer(30, 'resend_timer')
  const [rightRef, setRightRef] = useState<HTMLDivElement | null>(null)

  // Handle OTP change and move focus
  const handleResend = () => {
    sendCode({
      variables: { phoneNumber: location.state.number, requestSource: 'LOGIN' },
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

  const handleClick = async (value: string) => {
    try {
      setIsloading(true)

      const loginResponse = await multiClientLogin({
        variables: {
          requestId: location?.state?.otpId,
          code: value || pin,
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

      router.push(`/payment-info`, {
        state: {
          ...location.state,
          clientToken,
          clientId: location.state.clientId,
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
    }
  }

  // Handle backspace key press for navigating back

  const handleChangePin = (value: string) => {
    setPin(value)
    setIsPinComplete(value.length !== 6) // Check if the PIN length is 6
    if (value.length === pinFields.length) {
      handleClick(value)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const value = e.target.value
    if (!/^\d*$/.test(value)) return // Only allow digits

    const newPin = pin.split('')
    newPin[index] = value.slice(-1) // Only take the last character
    const updatedPin = newPin.join('')
    handleChangePin(updatedPin)

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`pin-input-${index + 1}`)
      nextInput?.focus()
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace' && !pin[index] && index > 0) {
      const prevInput = document.getElementById(`pin-input-${index - 1}`)
      prevInput?.focus()
    }
  }

  const pinFields = Array.from({ length: 6 })

  return (
    <ClientImageGrid setRef={setRightRef} image={authImage} firstOrder={0} secondOrder={1}>
      <div className="flex flex-col justify-start lg:justify-center h-full w-full gap-4 lg:gap-10 px-[17px] lg:px-0">
        <h1 className="text-4xl lg:text-[65px] leading-[35px] lg:leading-[65px] font-semibold">
          Enter the <br />
          <span className="spanPrimary">verification code</span>
        </h1>
        <p className="text-sm lg:text-[25px] leading-4 lg:leading-[25px] font-normal">
          Please enter code sent <br /> to your phone
        </p>
        <img
          className="flex lg:hidden rounded-tr-[110px] lg:rounded-tr-[245px] rounded-bl-[110px] lg:rounded-bl-[245px] h-[285px] w-full lg:w-max object-cover"
          src={authImage}
          alt="Auth"
        />
        <div>
          <h3 className="text-sm lg:text-[30px] font-medium leading-[30px] mb-2 lg:mb-4">
            Verification Code
          </h3>

          <div className="flex justify-between mb-3">
            {pinFields.map((_, index) => (
              <input
                key={index}
                id={`pin-input-${index}`}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={pin[index] || ''}
                onChange={(e) => handleInputChange(e, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                className="w-11 h-11 lg:w-[81px] lg:h-[81px] text-sm lg:text-lg text-center border border-card-border bg-transparent focus:outline-none focus:border-brand-primary"
                placeholder=""
              />
            ))}
          </div>
          <div className="h-11 lg:h-20">
            <Button
              isDisable={isLoading ? isLoading : isPinComplete}
              e2eTitle="verify"
              onClick={() => handleClick(pin)}
            >
              {isLoading && (
                <div className="pr-4">
                  <Spinner />
                </div>
              )}
              Verify
            </Button>
          </div>
        </div>
        {/* <div className="h-11 lg:h-20">
          <Button
            // isDisable={!isOtpComplete}
            e2eTitle="verify"
            onClick={handleClick}
          >
            verify
          </Button>
        </div> */}
        <div className="flex text-sm lg:text-xl justify-center items-center gap-2 pb-4">
          Didn't get code{' '}
          {timeLeft > 0 ? (
            <span className="text-light-brown text-sm lg:text-xl font-semibold">
              Resend OTP in {formattedTime}
            </span>
          ) : (
            <span
              className="text-light-brown relative text-sm lg:text-xl font-semibold cursor-pointer before:content-[''] before:w-full before:h-px before:bg-light-brown before:absolute before:bottom-[3px] before:left-0"
              onClick={handleResend}
            >
              {'RESEND'}
            </span>
          )}
        </div>
      </div>
    </ClientImageGrid>
  )
}

export default OTPComponent
