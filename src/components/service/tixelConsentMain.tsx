'use client'

import React, { useEffect, useState } from 'react'
import TixelConsent from './tixelConsent'
import Button from '../button'
import TixelInput from './tixelInput'
import * as Yup from 'yup'
import { Field, Form, Formik } from 'formik'
import { Checkbox } from '@/components/ui'

interface TixelConsentMainInterface {
  selectedAddons?: any
  hasTiexel?: any
  handleRemoveItem?: (id: string) => void
  storeServiceSelectedItem?: any
}
const TixelConsentMain = ({
  selectedAddons,
  hasTiexel,
  storeServiceSelectedItem,
  handleRemoveItem,
}: TixelConsentMainInterface) => {
  const [signatureDate, setSignatureDate] = useState({
    signature: '',
    signatureDate: '',
  })

  const handleSignatureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSignatureDate({
      ...signatureDate,
      signature: e.target.value,
    })
  }

  const handleExpDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setSignatureDate({
      ...signatureDate,
      signatureDate: value,
    })
  }
  const [tixetConsentShow, setTixetConsentShow] = useState(false)
  useEffect(() => {
    if (hasTiexel === 'TIXEL') {
      setTixetConsentShow(true)
    }
  }, [hasTiexel])

  const closeModal = () => {
    setTixetConsentShow(false)
    storeServiceSelectedItem && handleRemoveItem && handleRemoveItem(storeServiceSelectedItem.id)
    // Close modal when the close button is clicked or certain actions occur
  }

  const consentSchema = Yup.object().shape({
    signature: Yup.string()
      .trim()
      .min(1, 'Signature is required') // Ensure at least 1 character is entered
      .required('Signature is required'), // Ensures that the signature is provided

    signatureDate: Yup.date()
      .required('Signature date is required') // Ensure a valid date is selected
      .typeError('Invalid date format') // Handle cases where the date input is incorrect
      .test('is-valid-date', 'Signature date must be a valid date', (value) => {
        return value && !isNaN(new Date(value).getTime()) // Additional check to ensure it's a valid date
      }),
  })

  const handleConsentSubmit = (value: any) => {}
  return (
    <div>
      <TixelConsent isOpen={tixetConsentShow} e2eTitle="tixelconsent" onClose={closeModal}>
        <div>
          <div className="text-start lg:text-center">
            <div className="flex justify-start lg:justify-center flex-col lg:flex-row text-xl lg:text-4xl font-semibold">
              <span className="leading-[100%]">Tixel treatment &nbsp;</span>
              <span className="leading-[100%] text-sage-green">consent</span>
            </div>
            <p className="text-sm lg:text-lg mt-1 lg:mt-[25px]">
              Please acknowledge this consent form to continue your Tixel treament
            </p>
            <Formik
              initialValues={signatureDate}
              validationSchema={consentSchema}
              onSubmit={(values) => {
                handleConsentSubmit(values)
                // router.push('/otp');
              }}
            >
              {({ errors, touched, isValid, dirty }) => (
                <Form>
                  <div className="m-[10px] text-start">
                    <h2 className="text-[30px] font-bold">Please Checkmark to Acknowledge</h2>
                    <div className="my-[15px]">
                      <Checkbox size="lg">
                        I acknowledge that I must come to my appointment with a close shave for the
                        treatment/procedure to be the most effective.*
                      </Checkbox>
                    </div>
                    <div className="my-[15px]">
                      <Checkbox size="lg">
                        I acknowledge that my esthetician will not shave for me before the procedure
                        in compliance with the Arizona Board of Cosmetology*
                      </Checkbox>
                    </div>
                    <h2 className="font-bold">
                      Please checkmark each statement to show you acknowledge the following:
                    </h2>
                    <div className="my-[15px]">
                      <Checkbox size="lg">
                        I hereby authorize Hello Sugar and designated staff to perform laser hair
                        reduction procedures & treatments.*
                      </Checkbox>
                    </div>
                    <div className="my-[15px]">
                      <Checkbox size="lg">
                        I understand that serious complications are rare but possible. Common side
                        effects include temporary redness, swelling, and mild "sunburn" like effects
                        that may last a few hours to 3-4 days or longer on the treated area. Other
                        potential risks include itching, pain, bruising, burns, infection, scabbing,
                        swelling and failure to achieve the desired result. In uncommon instances,
                        treated areas may take from 3-6 months to fully heal. Lasers can cause eye
                        injury and protective eyewear must always be worn during treatment.*
                      </Checkbox>
                    </div>
                    <div className="my-[15px]">
                      <Checkbox size="lg">
                        I understand that the treatment/procedure is purely elective.*
                      </Checkbox>
                    </div>
                    <div className="my-[15px]">
                      <Checkbox size="lg">
                        I understand that this is a medical procedure and as such, I consent to
                        photographs being taken to evaluate treatment effectiveness, for medical
                        education, or for training. No photographs revealing your identity will be
                        used without your written consent. If my identity is not revealed, these
                        photographs may be used for internal training purposes without my
                        permission. These photos will be stored in a secure data bank and not shared
                        with the general public.*
                      </Checkbox>
                    </div>
                    <div className="my-[15px]">
                      <Checkbox size="lg">
                        Lack of Permanent Results: Treatment results will vary among patients. For
                        some this may mean a significant decrease in the frequency you must shave or
                        tweeze. For others, it may mean permanent cosmetic improvement because hair
                        re-growth is minimal, very fine, or completely absent. EVERYONE WILL
                        EXPERIENCE SOME HAIR RE-GROWTH over time, regardless of the technology used.
                        Hair that grows back will tend to be finer, lighter and less dense.*
                      </Checkbox>
                    </div>
                    <div className="my-[15px]">
                      <Checkbox size="lg">
                        I understand and acknowledge that payments for the above-named procedure(s)
                        are non-refundable.*
                      </Checkbox>
                    </div>
                    <div className="my-[15px]">
                      <h2 className="font-bold text-[25px]">
                        Informed Consent for Treatment/Procedures
                      </h2>
                    </div>
                    <div className="my-[15px]">
                      <h2 className="font-bold text-base">
                        I acknowledge that I have been informed of the following:
                      </h2>
                    </div>
                    <div className="my-[15px]">
                      <ul className="list-disc pl-5">
                        <li>My basic rights and responsibilities as a client</li>
                        <li>The nature and details of the procedure/treatment</li>
                        <li>The purpose of the procedure/treatment</li>
                        <li>The potential risks of the procedure/treatment</li>
                        <li>The potential benefits of the procedure/treatment</li>
                        <li>The possible alternative to this procedure</li>
                        <li>The probability of success</li>
                        <li>
                          The reasonable anticipated consequences if the procedure is not performed
                        </li>
                        <li>
                          The most likely possible complications/risks involved with this procedure
                          and the subsequent healing period, include, but are not limited to
                          infection, scarring, crusting, regrowth of hair, or blistering.
                        </li>
                        <li>Pre and post-treatment instructions</li>
                      </ul>

                      <p>I acknowledge that I have been informed of the following:</p>
                    </div>
                    <div className="my-[15px]">Do you acknowledge the above section?*</div>
                    <div className="my-[15px]">
                      <Checkbox size="lg">Yes</Checkbox>
                    </div>
                    <div className="my-[15px]">Do you acknowledge the above section?*</div>
                    <div className="my-[15px]">
                      <ul className="list-disc pl-5">
                        <li>
                          I understand and agree to shave the treatment area prior to the
                          appointment.
                        </li>
                        <li>I am informed of the procedure, risks, benefits, and alternatives.</li>
                        <li>I acknowledge no guarantees have been made regarding outcomes.</li>
                        <li>
                          I authorize the procedure and consent to photographs for evaluation.
                        </li>
                        <li>I understand payments are non-refundable.</li>
                        <li>
                          No refunds will be given under any circumstances for completed services,
                          as results are not guaranteed. Services where the Hello Sugar protocol was
                          followed are considered complete.
                        </li>
                      </ul>
                    </div>
                    <div className="my-[15px]">Do you acknowledge the above section?*</div>
                    <div className="my-[15px]">
                      <Checkbox size="lg">Yes</Checkbox>
                    </div>
                    <div className="my-[15px]">
                      <ul className="list-disc pl-5">
                        <li>
                          I understand that protective eyewear is required in the treatment room
                          during the service.
                        </li>
                        <li>
                          I acknowledge that per the Arizona Department of Health no other people
                          are allowed in the room during the procedure/treatment.
                        </li>
                      </ul>
                    </div>
                    <div className="my-[15px]">Do you acknowledge the above section?*</div>
                    <div className="my-[15px]">
                      <Checkbox size="lg">Yes</Checkbox>
                    </div>
                    <div className="my-[15px] font-bold">
                      <p>
                        The paragraph below explains the liability waiver for Hello Sugar. By typing
                        your name into the box below, you agree to hold Hello Sugar LLC harmless
                        from all liability associated with the waxing, sugaring, and skincare. I
                        have completed this form to the best of my ability. I will consult with my
                        aesthetician regarding any medicine I am currently taking and any skin
                        tendencies that may be problematic.{' '}
                      </p>
                    </div>
                    <div className="my-[15px] font-bold">
                      <p>
                        I give permission to my aesthetician to perform the waxing procedure,
                        sugaring, or skin care procedure and will release and hold her, her staff,
                        and Hello Sugar harmless from any and all liability that may result from
                        this treatment, including but not limited to disability or personal injury
                        arising from the treatment or table accommodation.
                      </p>
                    </div>
                    <div className="my-[15px] font-bold">
                      <p>
                        I have given an accurate account of the questions asked above including but
                        not limited to special accommodations as well as all known allergies or
                        prescription drugs or products I am currently ingesting or using topically,
                        and am engaging in the treatment at my own risk.
                      </p>
                    </div>
                    <div className="my-[15px] font-bold">
                      <p>
                        I understand medication or cosmeceuticals such as prednisone, aspirin, retin
                        A or blood pressure medication, any and all medications used to treat acne,
                        antibiotics that are taken either orally or topically, hormonal changes that
                        naturally occur during your menstrual cycle, any and all products applied
                        topically to the skin that are intended to exfoliate, compromised skin such
                        as skin that has been exposed to the sun, dehydrated or dry, and caffeine
                        and alcohol consumption are all items that can affect the service.
                      </p>
                    </div>
                    <div className="my-[15px]">
                      <p className="font-bold">
                        I understand my aesthetician will take every precaution to minimize or
                        eliminate negative reactions as much as possible, and as such I hereby
                        release the aesthetician and Hello Sugar from any and all liability or
                        responsibility for any such injury or damage. The Company and its owners,
                        affiliates, subsidiaries, employees, agents, and authorized persons do not
                        make any promises, guarantees, etc. regarding the results one may achieve
                        following completion of the treatment.
                      </p>
                    </div>
                    <div className="my-[15px]">
                      <div
                        className={errors.signature && touched.signature ? 'border-red-500' : ''}
                      >
                        <Field
                          as={TixelInput}
                          id="signature"
                          type="text"
                          title="Signature"
                          placeholder="John Smith"
                          value={signatureDate.signature}
                          onChange={handleSignatureChange}
                          errors={errors}
                        />
                        {touched.signature && errors.signature && (
                          <p className="text-xs text-red-500 mt-2">{errors.signature}</p>
                        )}
                      </div>
                    </div>
                    <div className="my-[15px]">
                      <div
                        className={
                          errors.signatureDate && touched.signatureDate ? 'border-red-500' : ''
                        }
                      >
                        <Field
                          as={TixelInput}
                          id="exp-date"
                          type="date"
                          title="Signature date"
                          placeholder="mm"
                          value={signatureDate.signatureDate}
                          onChange={handleExpDateChange}
                          errors={errors}
                        />
                        {touched && errors && (
                          <p className="text-xs text-red-500 mt-2">{errors.signatureDate}</p>
                        )}
                      </div>
                    </div>
                    <div>
                      <Button e2eTitle="Edit">Edit</Button>
                    </div>
                  </div>
                </Form>
              )}
            </Formik>
          </div>
        </div>
      </TixelConsent>
    </div>
  )
}

export default TixelConsentMain
