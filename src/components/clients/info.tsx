'use client'


import { useLocationState } from '@/hooks/useAppRouter'
import { useRouter, usePathname } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'
import ClientImageGrid from './clientImageGrid'
import { infoImage } from '../../utils/images'
import InputField from '../input/input'
import Button from '../button'
import { UPDATE_CART_USER_INFORMATION_MUTATION } from '../../graphql/mutation/client'
import { useMutation } from '@apollo/client'
import { RootState } from '../../redux/store/store'
import { useSelector } from 'react-redux'
import { Field, Form, Formik } from 'formik'
import * as Yup from 'yup'
import { trackEventAcrossAnalyticsPlatforms } from '../../utils/helper.ts'
import { useToast } from '@/hooks/useToast'
import { Spinner } from '@/components/ui'
import { sanitizeErrorMessage } from '@/utils/errorSanitizer'

const ClientInfoSchema = Yup.object().shape({
  fullName: Yup.string()
    .min(2, 'Too Short!')
    .max(50, 'Too Long!')
    .required('Full Name is required')
    .test('is-full-name', 'Please enter both first and last name', (value) => {
      if (!value) return false
      const parts = value.trim().split(/\s+/)
      return parts.length >= 2 && parts[1].length > 0
    }),
  email: Yup.string().email('Invalid email').required('Email is required'),
  phoneNumber: Yup.string()
    .matches(/^[0-9]+$/, 'Only numbers allowed')
    .min(10, 'Must be at least 10 digits')
    .required('Phone Number is required'),
})

const InfoClientComnponent = () => {
  const router = useRouter()
  const pathname = usePathname()
  const location = { state: useLocationState() }
  const cartState = useSelector((state: RootState) => state.cart)
  const toast = useToast()
  const leftColumnRef = useRef(null)
  const [userInfo, setUserInfo] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
  })
  const [rightRef, setRightRef] = useState<HTMLDivElement | null>(null)
  useEffect(() => {
    setUserInfo({ ...userInfo, phoneNumber: location.state.number })
  }, [location.state.number])
  const [updateCartClientInformation, { loading: isLoading }] = useMutation(
    UPDATE_CART_USER_INFORMATION_MUTATION,
  )
  const getFirstAndLastName = (fullName: string) => {
    if (!fullName) return { firstName: '', lastName: '' }

    const nameParts = fullName.trim().split(' ')
    const firstName = nameParts[0] || ''
    const lastName = nameParts.slice(1).join(' ') || '' // Join remaining parts in case of multi-word last names

    return { firstName, lastName }
  }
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
            position: 'top-right',
          })
        })
    } catch (error) {
      console.error('Submission error:', error)
    }
  }

  return (
    <ClientImageGrid setRef={setRightRef} image={infoImage} firstOrder={1} secondOrder={0}>
      <div
        className="h-[calc(100dvh-117px)] overflow-hidden overflow-y-scroll no-scrollbar px-6 mt-[117px] lg:mt-0"
        ref={leftColumnRef}
      >
        <h1 className="text-4xl lg:text-[65px] leading-[35px] lg:leading-[65px] font-semibold">
          Enter your <br /> <span className="spanPrimary">information</span>
        </h1>
        <p className="my-2 lg:my-4 text-sm lg:text-[25px] leading-4 lg:leading-[25px] font-normal">
          Provide your details for a smooth and easy booking experience
        </p>
        <h3 className="text-sm lg:text-[30px] font-medium leading-[30px] mb-2 lg:mb-4 mt-2 lg:mt-8">
          Client Details
        </h3>
        <Formik
          initialValues={userInfo}
          validationSchema={ClientInfoSchema}
          onSubmit={handleFormSubmit}
          enableReinitialize
        >
          {({ errors, touched, handleSubmit }) => (
            <Form onSubmit={handleSubmit}>
              <div className="flex flex-col gap-4">
                <div>
                  <Field as={InputField} name="fullName" placeholder="Full Name" e2eTitle="name" />
                  {errors.fullName && touched.fullName && (
                    <p className="text-xs text-red-500 mt-2">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <Field
                    as={InputField}
                    name="email"
                    placeholder="Email"
                    type="email"
                    e2eTitle="email"
                  />
                  {errors.email && touched.email && (
                    <p className="text-xs text-red-500 mt-2">{errors.email}</p>
                  )}
                </div>

                <div>
                  <Field
                    as={InputField}
                    name="phoneNumber"
                    placeholder="Phone Number"
                    e2eTitle="phoneNumber"
                  />
                  {errors.phoneNumber && touched.phoneNumber && (
                    <p className="text-xs text-red-500 mt-2">{errors.phoneNumber}</p>
                  )}
                </div>

                <div className="h-[45px] lg:h-20 mt-4">
                  <Button
                    type="submit"
                    // isLoading={isLoading || isSubmitting}
                    e2eTitle="continue"
                  >
                    {isLoading && (
                      <div className="pr-4">
                        <Spinner />
                      </div>
                    )}
                    continue
                  </Button>
                </div>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </ClientImageGrid>
  )
}

export default InfoClientComnponent
