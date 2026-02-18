'use client'

import Button from '../../components/button'
import CreditCardInput from '../../components/payment/creditCardInput'
import PaymentInputComponent from '../../components/payment/paymentInput'
import { yourTreatments } from '../../components/service/treatments'
import { Dispatch, SetStateAction } from 'react'
import { motion } from 'framer-motion'

type ConfirmAppointmentPageProps = {
  scheduleServiceClicked: (pageType: string, isNew?: boolean) => void
  handleApplyOffer: () => void
  promoCode: string
  setPromoCode: Dispatch<SetStateAction<string>>
  summaryData: {
    cart: {
      offers: {
        code: string
      }[]
    }
  }
  paymentInfo: {
    cardNumber: string
    expDate: string
    cvv: string
    zipCode: string
    id: string
  }
  setPaymentInfo: (paymentInfo: {
    cardNumber: string
    expDate: string
    cvv: string
    zipCode: string
    id: string
  }) => void
  uniqueCards: {
    last4: string
    brand: string
    id: string
  }[]
}

const ConfirmAppointmentPage = ({
  scheduleServiceClicked,
  handleApplyOffer,
  setPromoCode,
  promoCode,
  summaryData,
  paymentInfo,
  setPaymentInfo,
  uniqueCards,
}: ConfirmAppointmentPageProps) => {
  return (
    <motion.div
      className="p-2 lg:p-[30px]"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      <p className="text-lg font-bold mb-4">Jordan, let's confirm your appointment</p>

      <p className="text-sm">
        A $25 deposit towards your service is required to secure your appointment. The remainder of
        your total will be due upon service.
      </p>

      <h2 className="text-[1px] lg:text-[30px] font-medium mt-3">Payment Details</h2>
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
            placeholder="1234 5678 9101 1234"
            defaultValue={paymentInfo.cardNumber}
            value={paymentInfo.cardNumber}
            isNewDesign={true}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              let value = e.target.value.replace(/\D/g, '') // Remove all non-numeric characters

              // Limit to 16 digits (for credit card number length)
              if (value.length > 16) {
                value = value.slice(0, 16)
              }

              // Insert spaces after every 4 digits
              value = value.replace(/(.{4})(?=.)/g, '$1 ')

              // Update the payment info state with the formatted value
              setPaymentInfo({
                ...paymentInfo,
                cardNumber: value,
              })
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
                  setPaymentInfo({
                    ...paymentInfo,
                    expDate: value,
                  })
                }
              }}
            />

            <PaymentInputComponent
              id="cvv"
              type="text"
              title="CVV"
              placeholder="123"
              value={paymentInfo.cvv}
              isNewDesign={true}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                const value = e.target.value
                if (/^\d{0,4}$/.test(value)) {
                  setPaymentInfo({
                    ...paymentInfo,
                    cvv: value,
                  })
                }
              }}
            />
          </div>
          <div>
            <PaymentInputComponent
              id="zipcode"
              type="text"
              title="Postal Code"
              isNewDesign={true}
              placeholder="12345"
              value={paymentInfo.zipCode}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setPaymentInfo({
                  ...paymentInfo,
                  zipCode: e.target.value,
                })
              }
            />
          </div>
          {/* <div margin={2} ref={content1Ref}>
<Checkbox
size={"lg"}
sx={{
".chakra-checkbox__control": {
height: { base: "18px", lg: "20px" },
width: { base: "18px", lg: "20px" },
borderRadius: "4px", // optional for rounded corners
borderColor: "#696463",
},
".chakra-checkbox__label": {
// fontSize: { base: "14px", lg: "25px" }, // adjust the label size
},
}}
onChange={(e) => {
setSaveFuturePayment(e.target.checked);
}}
fontSize={"18px"}
fontWeight={"200"}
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
          title="Promo or Referral Code"
          placeholder="Have Promo or Referral Code?"
          value={promoCode}
          isNewDesign={true}
          showButton={true}
          buttonClick={handleApplyOffer}
          btnDisable={promoCode.toLowerCase() === summaryData?.cart?.offers[0]?.code.toLowerCase()}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            setPromoCode(e.target.value)
          }}
        />
      </div>

      <div>
        <p className="text-xl">Appointment Details</p>

        <p className="text-base font-semibold mt-2">Location</p>

        <p>Thursday, October 30, 2025 at 11:30 AM</p>

        <p>241 N 590 E, Vineyard, UT 84059</p>

        <p className="text-base font-semibold mt-3">Services</p>

        <div>
          {yourTreatments.map((treatmentArea, index) => (
            <div key={index} className="flex justify-between">
              <p>{treatmentArea.name}</p>
              <p>${treatmentArea.price}</p>
            </div>
          ))}

          <div className="flex justify-between font-bold">
            <p>Total</p>
            <p>$2222</p>
          </div>

          <hr className="border-none h-[2px] bg-[#D8D8D8] mt-5 mb-5" />
        </div>
      </div>

      <div className="flex justify-center">
        <Button
          background="#BB8985"
          fontSize="14px"
          color="white"
          size="lg"
          borderRadius="4rem"
          borderColor="#D8D8D8"
          width="100%"
          onClick={() => scheduleServiceClicked('you_are_booked')}
          sx={{ marginTop: '16px', position: 'relative' }}
        >
          Book Appointment
        </Button>
      </div>
    </motion.div>
  )
}

export default ConfirmAppointmentPage
