'use client'


import { useLocationState } from '@/hooks/useAppRouter'
import { useRouter, usePathname } from 'next/navigation'
import { useMutation } from '@apollo/client'
import { Field, Form, Formik } from 'formik'
import { useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import * as Yup from 'yup'
import { UPDATE_CART_USER_INFORMATION_MUTATION } from '../../graphql/mutation/client'
import { RootState } from '../../redux/store/store'
import { trackEventAcrossAnalyticsPlatforms } from '../../utils/helper'
import Button from '../button'
import InputField from '../input/input'
import LogoSpinner from '../loading/logoSpinner'
import { appointmentServiceImage } from '../../utils/images'
import { TitleLabel } from '../shared'
import { useToast } from '@/hooks/useToast'
import { Spinner } from '@/components/ui'
import { sanitizeErrorMessage } from '@/utils/errorSanitizer'

interface ServiceComponentProps {
  onContinue?: () => void
}

// interface FormValues {
//     phone: string
// }

const ClientInfoSchema = Yup.object().shape({
  firstName: Yup.string()
    .min(2, 'Too Short!')
    .max(50, 'Too Long!')
    .required('First Name is required'),
  lastName: Yup.string()
    .min(2, 'Too Short!')
    .max(50, 'Too Long!')
    .required('Last Name is required'),
  email: Yup.string().email('Invalid email').required('Email is required'),
})

export default function NewClientInfo(props: ServiceComponentProps) {
  const leftColumnRef = useRef<HTMLDivElement>(null)
  const rightColumnRef = useRef<HTMLDivElement>(null)
  const [forceShowLoader, setForceShowLoader] = useState(false)
  const [isFetching, setIsFetching] = useState(false)
  const [updateCartClientInformation, { loading: isLoading }] = useMutation(
    UPDATE_CART_USER_INFORMATION_MUTATION,
  )
  const toast = useToast()

  const cartState = useSelector((state: RootState) => state.cart)

  const pathname = usePathname()
  const location = { state: useLocationState() }
  const router = useRouter()

  const handleSubmit = async (values: typeof userInfo) => {
    try {
      // Verify phone number exists
      const phoneNumber = cartState.phoneNumber || location.state?.number
      if (!phoneNumber) {
        console.error('No phone number available:', { cartState, locationState: location.state })
        toast({
          title: 'Phone Number Missing',
          description: 'Please go back and enter your phone number.',
          status: 'error',
          duration: 6000,
          isClosable: true,
          position: 'top-right',
        })
        return
      }

      // Format phone number to E.164 format (required by Boulevard)
      // E.164 format: +[country code][number] e.g., +19191919191
      const formatPhoneNumber = (phone: string) => {
        // Remove all non-digit characters
        const digits = phone.replace(/\D/g, '')
        // Add +1 prefix if not present (US numbers)
        return digits.startsWith('1') ? `+${digits}` : `+1${digits}`
      }

      const formattedPhone = formatPhoneNumber(phoneNumber)

      console.log('Creating client with:', {
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        phone: phoneNumber,
        formattedPhone: formattedPhone,
      })

      // fetch call
      const myHeaders = new Headers()
      myHeaders.append('Content-Type', 'application/json')
      const raw = JSON.stringify({
        method: 'rest',
        query_for: 'CREATE_CLIENT',
        email: values.email,
        firstName: values.firstName,
        lastName: values.lastName,
        mobilePhone: formattedPhone,
      })

      const createClientResponse = await fetch(process.env.NEXT_PUBLIC_API_GRAPHQL_PROXY, {
        method: 'POST',
        headers: myHeaders,
        body: raw,
        redirect: 'follow',
      })

      // Check if response was successful
      if (!createClientResponse.ok) {
        const errorText = await createClientResponse.text()
        console.error('Client creation failed:', {
          status: createClientResponse.status,
          statusText: createClientResponse.statusText,
          response: errorText,
          requestBody: raw,
        })

        // Try to parse error message
        const errorMessage = 'Failed to create account. Please try again.'

        toast({
          title: 'Account Creation Failed',
          description: errorMessage,
          status: 'error',
          duration: 6000,
          isClosable: true,
          position: 'top-right',
        })
        return // Stop processing
      }

      const clientResponseJson = await createClientResponse.json()

      // Verify client was created successfully
      if (!clientResponseJson?.data?.createClient?.client?.id) {
        console.error('Client creation returned no ID:', clientResponseJson)
        toast({
          title: 'Account Creation Failed',
          description: 'Unable to create your account. Please try again.',
          status: 'error',
          duration: 6000,
          isClosable: true,
          position: 'top-right',
        })
        return
      }

      const clientDetail = {
        name: values.firstName + ' ' + values.lastName,
        email: values.email,
        state: '',
        number: formattedPhone,
        services: '',
        clientId: clientResponseJson?.data?.createClient?.client?.id,
      }
      // Update cart information
      await updateCartClientInformation({
        variables: {
          id: cartState.cartId,
          email: values.email,
          firstName: values.firstName,
          lastName: values.lastName,
          phoneNumber: formattedPhone,
        },
      })
        .then(() => {
          trackEventAcrossAnalyticsPlatforms('new_client_confirmed', clientDetail)
          const newClientId = clientResponseJson?.data?.createClient?.client?.id
          router.push(`/v2-confirm-your-appointment`, {
            state: {
              ...location.state,
              clientId: newClientId,
              clientName: `${values.firstName} ${values.lastName}`,
              clientToken: location.state.clientToken, // From OTP
              number: location.state.number,
            },
          })
        })
        .catch((error) => {
          toast({
            description: sanitizeErrorMessage(error, 'Something went wrong. Please try again.'),
            status: 'error',
            duration: 3000,
            isClosable: true,
            position: 'top-right',
          })
        })
    } catch (error) {
      console.error('Submission error:', error)
      toast({
        title: 'Unexpected Error',
        description: sanitizeErrorMessage(error, 'Something went wrong. Please try again.'),
        status: 'error',
        duration: 6000,
        isClosable: true,
        position: 'top-right',
      })
    }
  }

  const [userInfo] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    hasCardOnFile: false,
    clientId: '',
  })

  return (
    <div className="flex justify-center overflow-hidden mt-2.5 h-[calc(100dvh-99px)]">
      {!forceShowLoader ? (
        <div className="flex justify-evenly h-full flex-1 gap-12">
          <div
            ref={leftColumnRef}
            className="flex-1 flex justify-center lg:justify-end items-center"
          >
            <div className="max-w-[500px] w-full p-5">
              <TitleLabel title="Enter your information" />

              <Formik
                initialValues={userInfo}
                validationSchema={ClientInfoSchema}
                onSubmit={handleSubmit}
                enableReinitialize
              >
                {({ errors, touched }) => (
                  <Form>
                    <div>
                      <div className="mt-4 md:mt-8">
                        <label
                          className="text-brand-primary font-normal text-base leading-normal"
                          htmlFor="firstName"
                        >
                          First Name
                        </label>

                        <Field
                          as={InputField}
                          name="firstName"
                          placeholder="Jane"
                          e2eTitle="firstName"
                          className="focus:border-b-[#5D5959] border-0 border-b border-card-border rounded-none py-2 px-0 text-[16px] md:text-base h-[35px] font-normal text-[#5D5959]! peer not-placeholder-shown:border-b-[#5D5959]"
                        />
                        {errors.firstName && touched.firstName && (
                          <p className="text-xs text-red-500 mt-2">{errors.firstName}</p>
                        )}
                      </div>

                      <div className="mt-10">
                        <label
                          className="text-brand-primary font-normal text-base leading-normal"
                          htmlFor="lastName"
                        >
                          Last Name
                        </label>

                        <Field
                          as={InputField}
                          name="lastName"
                          placeholder="Doe"
                          e2eTitle="lastName"
                          className="focus:border-b-[#5D5959] border-0 border-b border-card-border rounded-none py-2 px-0 text-[16px] md:text-base h-[35px] font-normal text-[#5D5959]! peer not-placeholder-shown:border-b-[#5D5959]"
                        />
                        {errors.lastName && touched.lastName && (
                          <p className="text-xs text-red-500 mt-2">{errors.lastName}</p>
                        )}
                      </div>

                      <div className="mt-10">
                        <label
                          className="text-brand-primary font-normal text-base leading-normal"
                          htmlFor="email"
                        >
                          Email
                        </label>

                        <Field
                          as={InputField}
                          name="email"
                          placeholder="janedoe@gmail.com"
                          e2eTitle="email"
                          className="focus:border-b-[#5D5959] border-0 border-b border-card-border rounded-none py-2 px-0 text-[16px] md:text-base h-[35px] font-normal text-[#5D5959]! peer not-placeholder-shown:border-b-[#5D5959]"
                        />
                        {errors.email && touched.email && (
                          <p className="text-xs text-red-500 mt-2">{errors.email}</p>
                        )}
                      </div>

                      <p className="text-base mt-10 mb-4">Phone</p>

                      <p className="text-base">{cartState?.phoneNumber}</p>

                      <div className="h-[45px] lg:h-20 mt-12 flex justify-center">
                        <Button
                          width="50%"
                          sx={{ height: '50px' }}
                          type="submit"
                          // isLoading={isLoading || isSubmitting}
                          e2eTitle="continue"
                        >
                          {isLoading && (
                            <div className="pr-4">
                              <Spinner />
                            </div>
                          )}
                          Continue
                        </Button>
                      </div>
                    </div>
                  </Form>
                )}
              </Formik>
            </div>
          </div>
          {/* Second Part - Side Image */}
          <div
            ref={rightColumnRef}
            className="flex-1 w-full justify-start hidden lg:flex overflow-hidden"
          >
            <div className="max-w-[450px] w-full overflow-hidden rounded-3xl">
              <img
                src={appointmentServiceImage}
                className="w-full h-full object-cover"
                alt="Appointment service"
              />
            </div>
          </div>
        </div>
      ) : (
        <LogoSpinner />
      )}
    </div>
  )
}
