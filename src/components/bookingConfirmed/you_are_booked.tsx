'use client'


import { useLocationState } from '@/hooks/useAppRouter'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { useQuery } from '@apollo/client'
import Button from '../button'
import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { MyBookingSummary } from '../../graphql/queries/bookingDetail'
import { GET_MY_REFERRAL_CODES } from '../../graphql/queries/client.tsx'
import { RootState } from '../../redux/store/store.ts'
import { CartBookableItem } from '../../types/payment.ts'
import {
  bookedServiceImage,
  mainLogoImage,
  imageTreatment,
  helpTreatmentPng,
} from '../../utils/images'
import LogoSpinner from '../loading/logoSpinner'
import { GET_APPOINTMENT } from '../../graphql/queries/appointment.tsx'
import { extractTimeFromDate, formatToUTCDate } from '../../utils/date.ts'
import { StaffDetails } from '../../types/staff.ts'
import { AppointmentCCartAvailableCategory } from '../../types/appointment.ts'
import { cleanServiceName } from '../../utils/helper.ts'
import { CalendarIcon, ClockIcon, LocationIcon, TitleLabel, UserIcon } from '../shared'
import { getImageByName } from '../service/getImage'
import { fetchReferralCodeByPhone } from '../../services/referralCode'
import ServiceListItem from './ServiceListItem'
import ReferralCard from './ReferralCard'
import WhatToExpect from './WhatToExpect'
import _bookedImage from '../../assets/images/booked.jpg'
const bookedImage = typeof _bookedImage === 'string' ? _bookedImage : (_bookedImage as any)?.src ?? _bookedImage
interface ServiceComponentProps {
  onContinue?: () => void
}

const YouAreBooked = ({ onContinue }: ServiceComponentProps) => {
  const [forceShowLoader, setForceShowLoader] = useState(false)
  const [staffDetails, setStaffDetails] = useState<StaffDetails | null>(null)
  const [_withAddons, setWithAddons] = useState<CartBookableItem[]>([])
  const [_withoutAddons, setWithoutAddons] = useState<CartBookableItem[]>([])
  const [restReferralCode, setRestReferralCode] = useState<string | null>(null)
  const cartState = useSelector((state: RootState) => state.cart)

  const pathname = usePathname()
  const location = { state: useLocationState() }
  const router = useRouter()

  // Fetch client's referral codes from Boulevard (GraphQL - fallback)
  const { data: referralData } = useQuery(GET_MY_REFERRAL_CODES, {
    context: { clientToken: location.state?.clientToken },
    skip: !location.state?.clientToken,
  })

  // Fetch referral code via REST API (primary method)
  useEffect(() => {
    const phoneNumber = cartState.phoneNumber || location.state?.number
    if (phoneNumber) {
      fetchReferralCodeByPhone(phoneNumber)
        .then((code) => setRestReferralCode(code))
        .catch(() => setRestReferralCode(null))
    }
  }, [cartState.phoneNumber, location.state?.number])

  const addToCalendar = (appointment) => {
    window.open(appointment?.calendarLinks['googleCalendar'], '_blank')
  }

  const { data: summaryData, loading: summmaryLoading } = useQuery(MyBookingSummary, {
    variables: { id: cartState.cartId },
    onCompleted: (response) => {
      if (!response?.cart) return // Ensure response and cart exist
      const availableItems =
        response.cart.availableCategories?.flatMap(
          (category: AppointmentCCartAvailableCategory) => category.availableItems || [],
        ) || []

      const matchedItems:
        | CartBookableItem[]
        | ((prevState: CartBookableItem[]) => CartBookableItem[]) = []
      const unmatchedItems:
        | CartBookableItem[]
        | ((prevState: CartBookableItem[]) => CartBookableItem[]) = []

      response.cart.selectedItems.forEach((list: CartBookableItem) => {
        // Check if any cart item matches the available item name
        const matched = availableItems.some(
          (cartItem: { name: string }) => list.item && cartItem && list.item.name === cartItem.name,
        )
        if (matched) {
          matchedItems.push(list)
        } else {
          unmatchedItems.push(list)
        }
      })

      setWithAddons(matchedItems)
      setWithoutAddons(unmatchedItems)
      setStaffDetails(response.cart.selectedItems.at(-1).item.staffVariants[0].staff)
    },
  })

  const { data } = useQuery(GET_APPOINTMENT, {
    variables: { cartId: cartState.cartId, id: cartState.appointmentId },
  })

  const getEstheticianName = () => {
    let estheticianName = ''

    if (data?.appointment?.appointmentServices && data?.appointment?.appointmentServices.length) {
      estheticianName = data?.appointment?.appointmentServices[0]?.staff?.displayName || ''
    } else {
      estheticianName = cartState.specialist
        ? cartState.specialist
        : staffDetails?.displayName || ''
    }

    return estheticianName
  }

  const getReferralCode = () => {
    // Priority 1: REST API response (works for both new and existing users)
    if (restReferralCode) {
      return restReferralCode
    }

    // Priority 2: GraphQL response (fallback, requires client token)
    const referralCodes = referralData?.me?.referralCodes
    if (referralCodes?.length > 0) {
      // Prefer active referral code, otherwise use first one
      const activeCode = referralCodes.find((rc: { active: boolean }) => rc.active)
      return activeCode?.code || referralCodes[0].code
    }

    // Priority 3: Generated code (last resort)
    const id = cartState.cartId || cartState.appointmentId || 'HSBK00'
    return id.slice(-6).toUpperCase()
  }

  // Check if any selected service is a CO2 service
  const hasCO2Service = summaryData?.cart?.selectedItems?.some((item: CartBookableItem) =>
    item?.item?.name?.toLowerCase().includes('co2'),
  )

  const getLocationAddress = () => {
    const address = summaryData?.cart?.location?.address
    if (!address) return ''
    const streetParts = [address.line1, address.line2].filter(Boolean).join(', ')
    const parts = [streetParts, address.city, `${address.state} ${address.zip}`]
    return parts.filter(Boolean).join(', ')
  }

  return (
    <div className="min-h-screen overflow-auto bg-white">
      {!forceShowLoader ? (
        <>
          {/* Main Content */}
          <div className="pb-12">
            {/* Mobile: Image at top */}
            <div className="md:hidden mb-8">
              <img
                src={bookedImage}
                className="w-full h-[163px] rounded-[10px] object-cover"
                alt="Treatment Room"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-6 max-w-7xl mx-auto">
              {/* Left Column - Content */}
              <div className="space-y-[10px] lg:border lg:border-[#F9F0EF] lg:p-[20px] lg:rounded-[24px]">
                {/* You're Booked Heading */}
                <TitleLabel title="You're booked!" />

                {/* Booking Details - 2 Column Layout */}
                <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                  {/* Left Column */}
                  <div className="flex items-start gap-2">
                    <CalendarIcon className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <p className="font-normal text-xs lg:text-base">
                      {data?.appointment && formatToUTCDate(data?.appointment?.startAt)}
                    </p>
                  </div>

                  {/* Right Column */}
                  <div className="flex items-start gap-2">
                    <UserIcon className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <p className="font-normal text-xs lg:text-base">{getEstheticianName()}</p>
                  </div>

                  {/* Left Column - Time */}
                  <div className="flex items-start gap-2">
                    <ClockIcon className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <p className="font-normal text-xs lg:text-base">
                      {data?.appointment
                        ? `${extractTimeFromDate(data?.appointment?.startAt)} - ${extractTimeFromDate(data?.appointment?.endAt)}`
                        : ''}
                    </p>
                  </div>

                  {/* Right Column - Location */}
                  <div className="flex items-start gap-2">
                    <LocationIcon className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <p className="font-normal text-xs lg:text-base">{getLocationAddress()}</p>
                  </div>
                </div>

                {/* Add to Calendar Button */}
                <Button
                  variant="outline"
                  className="w-fit !px-3 py-[6px] md:!text-[20px] md:!px-12"
                  onClick={() => addToCalendar(data?.appointment)}
                >
                  Add to Calendar
                </Button>

                {/* Referral Card */}
                <ReferralCard referralCode={getReferralCode()} hasCO2Service={hasCO2Service} />

                {/* Services Section */}
                <div>
                  <h2 className="text-[16px] font-bold mb-4">Your Services</h2>
                  <div>
                    {(() => {
                      // Try Redux first, fall back to query
                      const servicesFromRedux = cartState.selectedServices || []
                      const servicesFromQuery =
                        summaryData?.cart?.selectedItems?.map((singleTreatment) => ({
                          name: cleanServiceName(singleTreatment?.item?.name),
                          duration: singleTreatment?.item?.listDuration,
                          price: singleTreatment?.price,
                        })) || []

                      const services =
                        servicesFromRedux.length > 0 ? servicesFromRedux : servicesFromQuery

                      return services.map((service, index) => (
                        <ServiceListItem
                          key={index}
                          name={service.name}
                          image={getImageByName(service.name) || imageTreatment}
                          duration={service.duration}
                        />
                      ))
                    })()}
                  </div>
                </div>

                {/* What to Expect Section */}
                {/* <WhatToExpect /> */}

                {/* Back to Home Button */}
                <div className="flex justify-center md:hidden pt-6">
                  <Button size="lg" onClick={() => router.push('/')}>
                    Back to Home
                  </Button>
                </div>

                {/* Help Text - Desktop Only */}
                <div className="hidden md:block text-center space-y-1 pt-4">
                  <p className="text-base font-semibold">Need help or have more questions?</p>
                  <p className="text-base font-normal">
                    Text us at{' '}
                    <Link href="tel:+15204823738" className="underline !text-[#5D5959]">
                      (520) 482-3738
                    </Link>
                  </p>
                </div>
              </div>

              {/* Right Column - Image (Desktop Only) */}
              <div className="hidden md:block">
                <img
                  src={helpTreatmentPng}
                  className="w-full h-auto rounded-[10px] object-cover sticky top-8"
                  alt="Treatment Room"
                />
              </div>
            </div>
          </div>
        </>
      ) : (
        <LogoSpinner />
      )}
    </div>
  )
}

export default YouAreBooked
