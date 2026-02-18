'use client'


import { useLocationState } from '@/hooks/useAppRouter'
import { useRouter, usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import { airlineImg, calenderImg, paymentInfoImg } from '../../utils/images'
import Button from '../button'
import ClientImageGrid from '../clients/clientImageGrid'
import { useMutation, useQuery } from '@apollo/client'
import { MyBookingSummary } from '../../graphql/queries/bookingDetail'
import { useSelector } from 'react-redux'
import { RootState } from '../../redux/store/store'
import { UPDATE_APPOINTMENT_TAG } from '../../graphql/mutation/payment'
import { extractTimeFromDate, formatToUTCDate } from '../../utils/date'
import { GET_APPOINTMENT } from '../../graphql/queries/appointment'
import { HiArrowTurnDownRight } from 'react-icons/hi2'
import { StaffDetails } from '../../types/staff'
import { CartBookableItem } from '../../types/payment'
import { NodeProps } from '../../types/booked'
import { AppointmentCCartAvailableCategory } from '../../types/appointment'
import { WRINKLE_RELAXER_PACKAGE_PART } from '../../hooks/useCartData.tsx'
import { useToast } from '@/hooks/useToast'

const BookingConfirmedComponent = () => {
  const cartState = useSelector((state: RootState) => state.cart)
  const userLocation = useSelector((state: RootState) => state.location)
  const router = useRouter()
  const [allTags, setAllTags] = useState<NodeProps[]>([])
  const [clientNote, setClientNote] = useState('')
  const [updateAppointmentTag] = useMutation(UPDATE_APPOINTMENT_TAG)
  const [buttonStatus, setButtonStatus] = useState('')
  const [isLoading, setIsloading] = useState(false)
  const [isDisable, setIsDisable] = useState(false)
  const toast = useToast()
  const [withAddons, setWithAddons] = useState<CartBookableItem[]>([])
  const [withoutAddons, setWithoutAddons] = useState<CartBookableItem[]>([])
  const [staffDetails, setStaffDetails] = useState<StaffDetails | null>(null)
  const [rightRef, setRightRef] = useState<HTMLDivElement | null>(null)

  const pathname = usePathname()
  const location = { state: useLocationState() }
  const { data } = useQuery(GET_APPOINTMENT, {
    variables: { cartId: cartState.cartId, id: location.state.appointmentId },
  })
  const leftRef = useRef<HTMLDivElement | null>(null)
  const content1Ref = useRef<HTMLDivElement>(null)
  const [isContent1Visible, setIsContent1Visible] = useState(false)
  const leftColumn = leftRef.current
  const [clientInfo, setClientInfo] = useState([])

  useEffect(() => {
    const handleBackButton = (event: PopStateEvent) => {
      event.preventDefault()
      if (pathname === '/booking-confirmed') {
        router.replace('/')
      } else {
        router.back()
      }
    }

    window.addEventListener('popstate', handleBackButton)
    return () => {
      window.removeEventListener('popstate', handleBackButton)
    }
  }, [navigate, location])

  useEffect(() => {
    fetch(process.env.NEXT_PUBLIC_API_GRAPHQL_PROXY, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: 'mailo_language=en',
      },
      body: JSON.stringify({
        method: 'rest',
        query_for: 'VERIFY_USER_PHONE_NUMBER',
        first: 10,
        query: `mobilePhone='${location.state.number}'`,
      }),
    })
      .then((response) => response.json())
      .then((data) => {
        setClientInfo(data?.data?.clients?.edges || [])
      })
      .catch((err) => {
        console.error('Error fetching client info:', err)
      })
  }, [location.state.number])

  useEffect(() => {
    const headers = new Headers()
    headers.append('Content-Type', 'application/json')

    const tagsPayload = JSON.stringify({
      method: 'graphql',
      query: `query {
        tags(first: 100) {
          edges {
            node {
              id
              name
              symbol
            }
          }
        }
      }`,
    })

    const tagFetchOptions = {
      method: 'POST',
      headers: headers,
      body: tagsPayload,
      redirect: 'follow',
    }

    fetch(process.env.NEXT_PUBLIC_API_GRAPHQL_PROXY, tagFetchOptions)
      .then((response) => response.json())
      .then((data) => {
        setAllTags(data.data.tags.edges)
      })
  }, [])

  useEffect(() => {
    if (allTags.length > 0) {
      handleTagUpdate()
      handleAppointmentTagUpdate()
    }
  }, [allTags])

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

  const handleAppointmentTagUpdate = () => {
    const selectedTag = allTags.find((x) => {
      try {
        if (!x?.node?.name) return false
        if (!location?.state?.appointmentTag) return false
        return (
          x.node.name.toLowerCase() ===
          decodeURIComponent(location.state.appointmentTag).toLowerCase()
        )
      } catch {
        return false
      }
    })

    if (selectedTag) {
      updateAppointmentTag({
        variables: {
          cartId: cartState.cartId,
          id: location.state.appointmentId,
          tagIds: selectedTag.node.id?.replace('urn:blvd:Tag:', ''),
        },
      })
    }
  }

  const openGoogleMaps = () => {
    const spaLongitude = summaryData?.cart?.location?.coordinates.longitude
    const spaLatitude = summaryData?.cart?.location?.coordinates.latitude

    const clientLatitude = userLocation.userLocation.latitude
    const clientLongitude = userLocation.userLocation.longitude

    const googleMapsUrl = `https://www.google.com/maps/dir/${clientLatitude},${clientLongitude}/${spaLatitude},${spaLongitude}`

    window.open(googleMapsUrl, '_blank')
  }

  const handleExport = async () => {
    window.open(data.appointment.calendarLinks.googleCalendar, '_blank')
  }

  const handleNote = () => {
    setIsloading(true)
    fetch(process.env.NEXT_PUBLIC_API_GRAPHQL_PROXY, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: 'mailo_language=en',
      },
      body: JSON.stringify({
        method: 'rest',
        query_for: 'UPDATE_APPOINTMENT_INTERNAL_NOTE',
        appointment_id: data.appointment.id,
        notes: clientNote,
      }),
    })
      .then(() => {
        toast({
          title: 'Comment added successfully',
          position: 'top-right',
          duration: 3000,
          isClosable: true,
          status: 'success',
        })
        setIsloading(false)
        setButtonStatus('edit')
        setIsDisable(true)
      })
      .then(() => {})
      .catch(() => {
        setIsloading(false)
      })
  }

  const handleTagUpdate = () => {
    const selectedTag = allTags.find((x) => {
      try {
        if (!x?.node?.name) return false
        if (!location?.state?.clientTag) return false
        return (
          x.node.name.toLowerCase() === decodeURIComponent(location.state.clientTag).toLowerCase()
        )
      } catch {
        return false
      }
    })

    if (selectedTag) {
      const myHeaders = new Headers()
      myHeaders.append('Content-Type', 'application/json')
      myHeaders.append('Cookie', 'mailo_language=en')
      const raw = JSON.stringify({
        method: 'graphql',
        query: `mutation AddTag { addTag( input: { entityId: "${location.state.clientId}" tagId: "${selectedTag.node.id}" } ) { tags { id } }}`,
      })
      const requestOptions: RequestInit = {
        method: 'POST',
        headers: myHeaders,
        body: raw,
        redirect: 'follow',
      }

      fetch(process.env.NEXT_PUBLIC_API_GRAPHQL_PROXY, requestOptions)
        .then((response) => response.text())
        .then(() => {})
        .catch((error) => console.error(error))
    }
  }

  useEffect(() => {
    confetti({
      particleCount: 70,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: ['E6DCB9', 'C6A877', '6C5B3E'],
    })

    confetti({
      particleCount: 70,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: ['E6DCB9', 'C6A877', '6C5B3E'],
    })
  }, [])

  const { data: summaryData, loading: summmaryLoading } = useQuery(MyBookingSummary, {
    variables: { id: cartState.cartId },
    onCompleted: (response) => {
      if (!response?.cart) return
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

  const handleScroll = (event: WheelEvent) => {
    event.preventDefault()
    if (leftColumn) {
      leftColumn.scrollTop += event.deltaY
    }
  }
  if (rightRef) {
    rightRef.current.addEventListener('wheel', handleScroll)
  }
  if (rightRef?.current) {
    rightRef?.current?.addEventListener('wheel', handleScroll)
  }

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsContent1Visible(entry.isIntersecting)
      },
      { threshold: 0.5 },
    )

    if (content1Ref.current) {
      observer.observe(content1Ref.current)
    }

    return () => {
      if (content1Ref.current) {
        observer.unobserve(content1Ref.current)
      }
    }
  }, [])

  const handleButtonClick = () => {
    setTimeout(() => {
      if (!isContent1Visible && content1Ref.current) {
        content1Ref.current.scrollIntoView({ behavior: 'smooth' })
      }
    }, 100)
  }

  const hasWrinkleBio = withAddons?.some(
    (addon: CartBookableItem) =>
      addon.item.name.includes('Wrinkle') || addon.item.name.includes('Bio'),
  )
  const hasWrinkle = withAddons?.some((addon: CartBookableItem) =>
    addon.item.name.includes('Wrinkle'),
  )

  return (
    <ClientImageGrid setRef={setRightRef} image={paymentInfoImg} firstOrder={1} secondOrder={0}>
      <div
        ref={leftRef}
        className="flex flex-col justify-start h-[calc(100dvh-90px)] w-full gap-3 lg:gap-10 overflow-hidden overflow-y-scroll no-scrollbar pb-[54px] pt-0 lg:pt-4"
      >
        <h1 className="text-[36px] lg:text-[65px] leading-[35px] lg:leading-[65px] font-semibold text-center lg:text-left">
          Booking <span className="spanPrimary">Confirmed </span>
        </h1>
        <p className="text-[14px] lg:text-[25px] leading-[16px] lg:leading-[25px] font-normal text-center lg:text-left mb-1">
          YAY! We are excited to see you.
        </p>

        <div className="bg-white p-[15px_20px] lg:p-[55px_30px]">
          <h2 className="text-[16px] md:text-[30px] font-semibold">Booking Details</h2>

          <div className="flex gap-2 justify-between p-2 items-center">
            <div>
              <p className="text-[#A4A4A4] text-[11px] md:text-[20px]">Med Spa Location</p>
              <p className="text-[13px] md:text-[25px]">{summaryData?.cart?.location?.name}</p>
            </div>
            <div
              className="flex items-center justify-start gap-2 min-w-[120px] lg:min-w-[180px] cursor-pointer"
              onClick={() => openGoogleMaps()}
            >
              <img src={airlineImg} alt="image" className="h-4 lg:h-7 w-4 lg:w-7 object-contain" />
              <span className="text-[10px] md:text-[18px] text-[#A4A4A4]">Get Directions</span>
            </div>
          </div>

          <div className="flex gap-2 justify-between p-2">
            <div>
              <p className="text-[11px] md:text-[20px]">Time & Date</p>
              <p className="text-[13px] md:text-[25px]">
                {data?.appointment &&
                  `${formatToUTCDate(
                    data?.appointment?.startAt,
                    summaryData?.cart?.location.tz,
                  )}, ${extractTimeFromDate(data?.appointment?.startAt)} - ${extractTimeFromDate(
                    data?.appointment?.endAt,
                  )}`}
              </p>
            </div>
            <div
              className="flex items-center justify-start gap-2 min-w-[120px] lg:min-w-[180px] cursor-pointer"
              onClick={() => handleExport()}
            >
              <img src={calenderImg} alt="image" className="h-4 lg:h-7 w-4 lg:w-7 object-contain" />
              <span className="text-[10px] md:text-[18px] text-[#A4A4A4]">Add to calendar</span>
            </div>
          </div>

          <div className="flex gap-2 justify-between p-2 items-center">
            <div>
              <p className="text-[11px] md:text-[20px]">Esthetician</p>
              {!summmaryLoading && (
                <p className="text-[13px] md:text-[25px]">{getEstheticianName()}</p>
              )}
            </div>
          </div>
          <div className="m-2"></div>
        </div>

        <div className="bg-white p-[15px_20px] lg:p-[55px_30px]">
          <h2 className="text-[16px] md:text-[30px] font-semibold">Summary of charges</h2>
          <ul>
            {withAddons.map((item, index) => {
              const matchedAddons = item.addons.filter((addon) =>
                withoutAddons.some((wItem) => wItem.item && wItem.item.name === addon.name),
              )
              let matchedWithoutAddons: CartBookableItem[] = []
              if (matchedAddons.length > 0) {
                const results = withoutAddons.filter((wItem) =>
                  matchedAddons.some((addon) => wItem.item && wItem.item.name === addon.name),
                )
                matchedWithoutAddons = results
              }

              return (
                <div key={index} className="px-2">
                  <div className="flex py-1 justify-between items-start">
                    <div>
                      <p className="text-[13px] md:text-[22px] font-normal">{item.item.name}</p>
                    </div>
                    {item.addons.length === 0 && (
                      <div>
                        {item?.lineTotal === item?.price ? (
                          <div className="flex gap-1 items-baseline lg:items-start">
                            <span className="text-[10px] md:text-[18px] text-[#A4A4A4]">
                              {(item?.item?.name?.includes(WRINKLE_RELAXER_PACKAGE_PART) ||
                                item?.item?.__typename === 'CartAvailablePurchasableItem') &&
                              item?.lineTotal === 0
                                ? 'Free'
                                : '$' + item?.lineTotal / 100}
                            </span>
                            {!(
                              item?.item?.name?.includes(WRINKLE_RELAXER_PACKAGE_PART) ||
                              item?.item?.__typename === 'CartAvailablePurchasableItem'
                            ) && (
                              <span className="text-[10px] md:text-[18px] text-[#A4A4A4]">
                                |{item.item.listDuration} minutes
                              </span>
                            )}
                          </div>
                        ) : (
                          <div className="flex gap-2">
                            <span className="text-[13px] md:text-[22px] font-normal line-through text-[#A4A4A4]">
                              ${item?.price / 100}
                            </span>
                            <span className="text-[13px] md:text-[22px] font-normal">
                              ${item?.lineTotal / 100}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                    {item.addons.length > 0 && (
                      <div>
                        <span className="text-[10px] md:text-[18px] text-[#A4A4A4]">
                          {item.item.listDuration} minutes
                        </span>
                      </div>
                    )}
                  </div>

                  {matchedWithoutAddons?.map((addon, key) => (
                    <div className="pl-4" key={key}>
                      <div className="flex py-1 justify-between items-center">
                        <div className="flex items-center gap-2">
                          <HiArrowTurnDownRight />
                          <span className="text-[13px] md:text-[22px] font-normal">
                            {addon.item.name}
                          </span>
                        </div>

                        <div>
                          {addon.lineTotal === addon.price ? (
                            <span className="text-[13px] lg:text-[22px] font-normal">
                              {addon?.item?.name.includes('Xeomin') ? ' ' : '$'}
                              {addon?.item?.name.includes('Xeomin')
                                ? ''
                                : addon.lineTotal
                                  ? addon.lineTotal / 100
                                  : 0}
                              {item.item.name.includes('Wrinkle Relaxer')
                                ? ''
                                : item.item.name.includes('Tixel')
                                  ? ' '
                                  : '/syringe'}
                            </span>
                          ) : (
                            <div className="flex gap-2">
                              <span className="text-[13px] md:text-[22px] font-normal">
                                starting at
                              </span>
                              <span className="text-[13px] md:text-[22px] font-normal line-through text-[#A4A4A4]">
                                ${addon?.price / 100}
                              </span>
                              <span className="text-[13px] md:text-[22px] font-normal">
                                ${addon?.lineTotal / 100}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )
            })}
          </ul>

          {summaryData?.cart?.summary?.depositAmount > 0 && (
            <div className="flex gap-2 justify-between p-2 items-center">
              <p className="text-[13px] md:text-[25px]">Deposit Amount</p>
              <p className="text-[13px] md:text-[25px]">
                ${summaryData?.cart?.summary?.depositAmount / 100}
              </p>
            </div>
          )}
          {summaryData?.cart?.summary?.feeAmount > 0 && (
            <div className="flex gap-2 justify-between p-2 items-center">
              <p className="text-[13px] md:text-[25px]">Fee Amount</p>
              <p className="text-[13px] md:text-[25px]">
                ${summaryData?.cart?.summary?.feeAmount / 100}
              </p>
            </div>
          )}
          {summaryData?.cart?.summary?.discountAmount > 0 && false && (
            <div className="flex gap-2 justify-between p-2 items-center">
              <p className="text-[13px] md:text-[25px] font-bold">Discount Amount</p>
              <p className="text-[13px] md:text-[25px]">
                ${summaryData?.cart?.summary?.discountAmount / 100}
              </p>
            </div>
          )}
          <div className="flex gap-2 justify-between p-2 items-center border-t border-[#D9D9D9]">
            <p className="text-[13px] md:text-[25px] font-bold">
              {hasWrinkleBio ? 'Total determined at appointment' : 'Subtotal'}
            </p>
            {!hasWrinkleBio && (
              <p className="text-[13px] md:text-[25px]">
                {summaryData?.cart?.summary?.total && `$${summaryData?.cart?.summary?.total / 100}`}
              </p>
            )}
          </div>
          {summaryData?.cart?.summary?.taxAmount > 0 && (
            <div className="flex gap-2 justify-between p-2 items-center">
              <p className="text-[13px] md:text-[25px]">Taxes</p>
              <p className="text-[13px] md:text-[25px]">
                ${summaryData?.cart?.summary?.taxAmount / 100}
              </p>
            </div>
          )}
          {!hasWrinkle && (
            <div className="flex gap-2 justify-between p-2 items-center">
              <p className="text-[13px] md:text-[25px]">Due at Appointment</p>
              <p className="text-[13px] md:text-[25px]">
                {summaryData?.cart?.summary?.total &&
                  `$${
                    (Number(summaryData?.cart?.summary?.total) -
                      Number(summaryData?.cart?.summary?.depositAmount)) /
                    100
                  }`}
              </p>
            </div>
          )}

          <div className="m-2"></div>
        </div>

        {buttonStatus && (
          <div ref={content1Ref} className="bg-white p-[15px_20px] lg:p-[55px_30px]">
            <h2 className="text-[16px] md:text-[30px] font-semibold mb-2.5">Leave a comment</h2>
            <textarea
              disabled={isLoading || isDisable}
              placeholder="Leave a comment"
              value={clientNote}
              onChange={(e) => {
                setClientNote(e.target.value)
              }}
              className="w-full min-h-[100px] p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#C1948F] disabled:bg-gray-100 disabled:cursor-not-allowed"
            />
          </div>
        )}

        <div className="w-full sticky lg:relative left-0 bg-white p-[1px_1px_1px_0px] lg:p-[0px_0px_32px_0px] z-[222] leaveComment">
          <div className="p-[0_16px] lg:p-0 mt-2.5 lg:mt-0 h-10 lg:h-20 flex-none z-[3]">
            <Button
              isDisable={clientNote === '' && buttonStatus === 'save' ? true : isLoading}
              e2eTitle="Continue"
              onClick={() => {
                if (buttonStatus === 'save') {
                  handleNote()
                } else if (buttonStatus === 'edit') {
                  setIsDisable(false)
                  setButtonStatus('save')
                } else {
                  setButtonStatus('save')
                  handleButtonClick()
                }
              }}
            >
              {buttonStatus === 'save'
                ? 'Save'
                : buttonStatus === 'edit'
                  ? 'edit'
                  : 'Leave a comment for your specialist'}
            </Button>
          </div>
        </div>
      </div>
    </ClientImageGrid>
  )
}

export default BookingConfirmedComponent
