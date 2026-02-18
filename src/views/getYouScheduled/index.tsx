'use client'

import { Field, Formik, Form } from 'formik'
import { ClientInfoSchema } from '../../utils/validation'
import Button from '../../components/button'
import InputField from '../../components/input/input'
import { motion } from 'framer-motion'

const GetYouScheduledPage = ({
  scheduleServiceClicked,
  handleFormSubmit,
  userInfo,
}: {
  scheduleServiceClicked: (pageType: string, isNew?: boolean) => void
  handleFormSubmit: (values: {
    fullName: string
    email: string
    phoneNumber: string
    hasCardOnFile: boolean
    clientId: string
  }) => void
  userInfo: {
    fullName: string
    email: string
    phoneNumber: string
    hasCardOnFile: boolean
    clientId: string
  }
}) => {
  return (
    <motion.div
      className="mt-[45%]"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      <p className="text-lg font-bold mb-4">Let's get you scheduled</p>
      <p className="font-normal text-sm">
        Verifying your phone number helps us confirm your account.
      </p>

      <Formik
        initialValues={userInfo}
        validationSchema={ClientInfoSchema}
        onSubmit={handleFormSubmit}
        enableReinitialize
      >
        {({ errors, touched, handleSubmit }) => (
          <Form onSubmit={handleSubmit}>
            <div className="flex flex-col gap-4">
              <div
                className={`mt-4 ${errors.phoneNumber && touched.phoneNumber ? 'has-error' : ''}`}
              >
                <label
                  className="text-primary font-normal text-sm lg:text-[30px]"
                  htmlFor="phoneNumber"
                >
                  Phone Number
                </label>

                <Field
                  as={InputField}
                  name="phoneNumber"
                  placeholder="(123) 456-789"
                  e2eTitle="phoneNumber"
                  sx={{
                    border: 'none',
                    borderBottom: '1px solid #5D5959',
                    borderRadius: 0,
                    paddingLeft: 0,
                  }}
                />
                {errors.phoneNumber && touched.phoneNumber && (
                  <p className="text-xs text-red-500 mt-2">{errors.phoneNumber}</p>
                )}
              </div>

              <div className="h-[45px] lg:h-[80px] mt-4 flex justify-center">
                <Button
                  width="50%"
                  onClick={() => scheduleServiceClicked('confirm_your_appointment')}
                  e2eTitle="continue"
                >
                  {/*{isLoading && (
                      <div pr={4}>
                          <Spinner />
                      </div>
                  )}*/}
                  continue
                </Button>
              </div>
            </div>
          </Form>
        )}
      </Formik>
    </motion.div>
  )
}

export default GetYouScheduledPage
