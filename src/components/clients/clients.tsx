'use client'


import { useLocationState } from '@/hooks/useAppRouter'
import { useRouter, usePathname } from 'next/navigation'
import React, { useState } from 'react'
import ClientImageGrid from './clientImageGrid'
import { clientsImage } from '../../utils/images'
import InputField from '../input/input'
import SmallImageComponent from '../Image'
import { Formik, Form, Field } from 'formik'
import * as Yup from 'yup'
import Button from '../button'
import { trackMixPanelEvent } from '../../utils/mixpanel.ts'
import { Spinner } from '@/components/ui'

interface FormValues {
  phone: string
}

const SignupSchema = Yup.object().shape({
  phoneNumber: Yup.string()
    .matches(/^\d+$/, 'Phone number must be numeric')
    .min(10, 'Phone number must be at least 10 digits')
    .required('Phone number is required'),
})

const ClientsComponent: React.FC = () => {
  const pathname = usePathname()
  const location = { state: useLocationState() }
  const router = useRouter()
  const [isFetching, setIsFetching] = useState<boolean>(false)
  const [rightRef, setRightRef] = useState<HTMLDivElement | null>(null)

  const handleSubmit = async (values: FormValues) => {
    if (isFetching) return // Prevent duplicate calls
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
        query: `mobilePhone='${values.phone}'`,
      })

      const response = await fetch(process.env.NEXT_PUBLIC_API_GRAPHQL_PROXY, {
        method: 'POST',
        headers: headers,
        body: requestPayload,
        redirect: 'follow',
      })

      const data = await response.json()
      const clients = data?.data?.clients?.edges || []
      trackMixPanelEvent('Step 6: Phone number entered')
      router.push(clients.length > 0 ? '/oldinfo' : '/info', {
        state: { ...location.state, number: values.phone },
      })
    } catch (err) {
      console.error('Error fetching phone verification:', err)
    } finally {
      setIsFetching(false)
    }
  }

  return (
    <ClientImageGrid setRef={setRightRef} image={clientsImage} firstOrder={0} secondOrder={1}>
      <div className="flex flex-col justify-start lg:justify-center h-full w-full gap-4 lg:gap-10 px-[17px] lg:px-0">
        <h1 className="text-4xl lg:text-[65px] leading-[35px] lg:leading-[65px] font-semibold">
          What's your <br /> <span className="spanPrimary">phone number?</span>
        </h1>
        <p className="text-sm lg:text-[25px] leading-4 lg:leading-[25px] font-normal">
          Please provide your phone number to verify your identity or set up your profile.
        </p>
        <SmallImageComponent image={clientsImage} />

        <Formik
          initialValues={{ phoneNumber: '' }}
          // validationSchema={SignupSchema}
          onSubmit={handleSubmit}
        >
          {({ errors, touched, isValid, dirty }) => (
            <Form>
              <div>
                <Field
                  as={InputField}
                  e2eTitle="number"
                  label="Phone Number"
                  placeholder="Enter Your Number"
                  name="phone"
                  errors={errors}
                />
                {errors.phone && touched.phone && (
                  <p className="text-xs text-red-500 mt-2">{errors.phone}</p>
                )}
              </div>

              <div className="h-[45px] lg:h-20 mt-4">
                <Button
                  isDisable={isFetching || !(isValid && dirty)}
                  e2eTitle="Continue"
                  type="submit"
                >
                  {isFetching && (
                    <div className="pr-4">
                      <Spinner />
                    </div>
                  )}
                  Continue
                </Button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </ClientImageGrid>
  )
}

export default ClientsComponent
