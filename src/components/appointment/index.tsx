'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import clsx from 'clsx'
import React, { useEffect, useState } from 'react'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import './datePickerStyles.scss' // Custom styles
import { IoIosArrowUp } from 'react-icons/io'
import { toggleSelect } from '../../utils/selectToggle'
import { AvailableSlotComponent } from './availableSlot'
import Button from '../button'
import { registerLocale } from 'react-datepicker'
import { enGB } from 'date-fns/locale/en-GB' // Import locale
import { useMutation, useQuery } from '@apollo/client'
import { GET_CART_QUERY } from '../../graphql/queries/cart'
import { GET_CART_BOOKABLE_DATES } from '../../graphql/queries/cartBookingDate'
import { GET_CART_BOOKABLE_TIMES } from '../../graphql/queries/cartBookableTimes'
import { addDays, format } from 'date-fns' // Import format function from date-fns
import { RESERVE_CART_BOOKABLE_ITEMS } from '../../graphql/queries/reservebookableitem'
import { clearStateList } from '../../redux/reducers/servicelistReducer'
import { useDispatch, useSelector } from 'react-redux'
import LogoSpinner from '../loading/logoSpinner'
import { UPDATE_CART_SELECTED_BOOKABLE_ITEM } from '../../graphql/queries/UpdateCartSelectedBookableItem'
import { setCartId } from '../../redux/reducers/cartReducer'
import { RootState } from '../../redux/store/store'
import { GET_LOCATION } from '../../graphql/queries/location'
import { CREATE_CART_MUTATION } from '../../graphql/queries/service'
import { ADD_CART_SELECTED_BOOKABLE_ITEM_MUTATION } from '../../graphql/queries/addCartSelectedBookableItem'
import CustomSelect from '../customSelect'
import { GET_STAFF_QUERY } from '../../graphql/queries/staff'
import { CartAvailableBookableItemStaffVariant } from '../../types/staff'
import { getTimeZoneForState } from '../../utils/timeZone'
import WeekSelector from '../customSelect/weekDate'
import { CartBookableTime, FormattedCartBookableTime } from '../../types/appointment'
import { CartBookableItem } from '../../types/payment'
import { LocationApiType } from '../../types/location'
import { trackEventAcrossAnalyticsPlatforms } from '../../utils/helper.ts'
import { afternoonImage, eveningImage, morningImage } from '../../utils/images.tsx'
import { TitleLabel } from '../shared'
import { Spinner } from '@/components/ui'
import { useToast } from '@/hooks/useToast'
import { sanitizeErrorMessage } from '@/utils/errorSanitizer'

// Register the locale with react-datepicker
registerLocale('en-GB', enGB)

const AppointmentComponent = () => {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const dispatch = useDispatch()
  const toast = useToast()
  const [startDate, setStartDate] = useState<Date | null>(null)
  const [toUpdateAddons, setToUpdateAddons] = useState<string[]>([])
  const [expandDate, setExpandDate] = useState(false)
  const [selectedRoutine, setSelectedRoutine] = useState<Set<string>>(new Set())
  const cartState = useSelector((state: RootState) => state.cart)
  const [selectedValue, setSelectedValue] = useState('') // State to store selected value

  const [availabaleStaff, setAvailabaleStaff] = useState<{
    selectedItems?: CartBookableItem[]
    location?: LocationApiType
  }>({})
  const [isDisableBtn, setIsDisableBtn] = useState(false)
  const [isDisplay, setIsDisplay] = useState(false)
  const [createCart] = useMutation(CREATE_CART_MUTATION)
  const [includedDates, setIncludedDates] = useState([])
  const [withAddons, setWithAddons] = useState<CartBookableItem[]>([])
  const [withoutAddons, setWithoutAddons] = useState<CartBookableItem[]>([])
  const [dateIncrementCount, setDateIncrementCount] = useState(0)
  const [noDatesAvailable, setNoDatesAvailable] = useState(false)
  const [datesFetched, setDatesFetched] = useState(false)
  const selectedservices = decodeURIComponent(searchParams.get('state') as string).split(',')
  const findTimeZone = getTimeZoneForState(selectedservices[0])
  const studioName = decodeURIComponent(searchParams.get('location') as string).split(',')
  const [freeToxItem, setFreeToxItem] = useState([])
  const [shouldRefetchCart, setShouldRefetchCart] = useState(false)

  const { data: locationData } = useQuery(GET_LOCATION, {
    skip: !studioName,
  })

  useEffect(() => {
    if (!locationData) return

    const handleLocationData = async () => {
      const cartId = localStorage.getItem('cartId')
      const location = locationData.locations.edges.find(
        (x: { node: { name: string } }) =>
          x.node.name === decodeURIComponent(searchParams.get('location') as string),
      )
      if (cartId) {
        cartRefetch()
        refetchBookableData()
      } else {
        const response = await createCart({
          variables: {
            locationId: location.node.id,
          },
        })
        localStorage.setItem('cartId', response.data.createCart.cart.id)
        dispatch(
          setCartId({
            cartId: response.data.createCart.cart.id,
            bookedDate: '',
            bookedTime: '',
          }),
        )
      }
    }

    handleLocationData()
  }, [locationData])

  const setCartData = (fetchedData) => {
    const existingServices = decodeURIComponent(searchParams.get('services') as string)
    // Filter to only include categories with categoryType === 'service'
    const serviceCategories =
      fetchedData.cart.availableCategories?.filter(
        (category: any) => category.categoryType === 'SERVICE',
      ) || []

    // Flatten the availableItems from the filtered categories
    const availableItems = serviceCategories.flatMap(
      (category: any) => category.availableItems || [],
    )

    const matchedItems: CartBookableItem[] = []
    const unmatchedItems: CartBookableItem[] = []

    fetchedData.cart.selectedItems.forEach((list: CartBookableItem) => {
      // Check if any cart item matches the available item name
      const matched = availableItems.some(
        (cartItem: { name: string }) => list.item.name === cartItem.name,
      )
      if (matched) {
        matchedItems.push(list)
      } else {
        unmatchedItems.push(list)
      }
    })
    setWithAddons(matchedItems)
    setWithoutAddons(unmatchedItems)
    setFreeToxItem(
      unmatchedItems.find(
        (singleUnMatchedItem) =>
          singleUnMatchedItem &&
          singleUnMatchedItem.item &&
          singleUnMatchedItem.__typename === 'CartPurchasableItem',
      ),
    )
    let remainingItems
    if (existingServices) {
      const existingServiceArray = existingServices.split(',')
      if (fetchedData?.cart?.selectedItems.length > 0) {
        // exclude existing items
        remainingItems = existingServiceArray.filter(
          (str) =>
            !fetchedData?.cart?.selectedItems.some(
              (obj: CartBookableItem) => obj.item.name === str,
            ),
        )
      } else {
        remainingItems = existingServiceArray
      }
      if (remainingItems.length > 0) {
        remainingItems.forEach(async (service) => {
          const cartService = fetchedData?.cart?.availableCategories.find(
            (x: { name: string }) => x.name.toLowerCase() === 'services',
          )
          const serviceToUpdate = cartService.availableItems.find(
            (x: { name: string }) => x.name === service,
          )
          if (serviceToUpdate) {
            await addCartSelectedBookableItem({
              variables: {
                cartId: localStorage.getItem('cartId'),
                itemId: serviceToUpdate.id,
              },
            })
            cartRefetch()
            refetchBookableData()
            setShouldRefetchCart(true)
          } else {
            setToUpdateAddons((prev) => [...prev, service])
          }
        })
      }
    }
    // refetchBookableData();
    // refechBookabaleTimes();
    setAvailabaleStaff(fetchedData.cart || [])
  }

  const { refetch: cartRefetch, data: cartQueryData } = useQuery(GET_CART_QUERY, {
    fetchPolicy: 'cache-first',
    variables: { cartId: cartState.cartId }, // Properly define variables as an object
    skip: !cartState.cartId, // Skip execution until cartId is provided
  })

  useEffect(() => {
    if (cartQueryData) {
      setAvailabaleStaff(cartQueryData.cart || [])
    }
  }, [cartQueryData])

  useEffect(() => {
    if (!shouldRefetchCart) return

    let cancelled = false
    const timerId = setTimeout(async () => {
      try {
        const res = await cartRefetch()
        if (!cancelled) setCartData(res.data)
      } catch (err) {
        console.error('Cart refetch failed:', err)
      } finally {
        if (!cancelled) setShouldRefetchCart(false)
      }
    }, 1000)

    return () => {
      cancelled = true
      clearTimeout(timerId)
    }
  }, [shouldRefetchCart, cartRefetch])

  const [addCartSelectedBookableItem] = useMutation(ADD_CART_SELECTED_BOOKABLE_ITEM_MUTATION, {
    async onCompleted(data, clientOptions) {
      await toUpdateAddons.forEach(async (addon) => {
        const addonService = data.addCartSelectedBookableItem.cart.selectedItems.find(
          (x: { item: { id: string } }) => x.item.id === clientOptions?.variables?.itemId,
        )
        if (addonService) {
          const addonItem = addonService?.addons.find((x: { name: string }) => x.name === addon)
          addCartSelectedBookableItem({
            variables: {
              cartId: cartState.cartId,
              itemId: addonItem.id,
            },
          }).then((_) => {
            cartRefetch()
            refetchBookableData()
          })
        }
      })
    },
  })

  const [updateCartSelectedBookableItem] = useMutation(UPDATE_CART_SELECTED_BOOKABLE_ITEM)
  const getMountainTime = (date: any) => {
    // const currentDate = new Date(); // Get the current date
    const mountainTimeDate = date?.toLocaleString('en-US', {
      timeZone: 'utc', // Set to Mountain Time (MT)
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    })

    return new Date(mountainTimeDate) // Convert to Date object
  }
  const getUTCDate = (date: string) => {
    if (!date) return null

    const parsedDate = new Date(date) // Convert string to Date object
    // Convert to UTC string and then create a new Date object in UTC
    const utcDate = new Date(
      parsedDate.getUTCFullYear(),
      parsedDate.getUTCMonth(),
      parsedDate.getUTCDate(),
      parsedDate.getUTCHours(),
      parsedDate.getUTCMinutes(),
      parsedDate.getUTCSeconds(),
    )

    return utcDate
  }
  // Initialize the query with skip to prevent automatic execution
  const {
    refetch: refetchBookableData,
    loading: bookingDataLoading,
    data: bookableDatesData,
  } = useQuery(GET_CART_BOOKABLE_DATES, {
    variables: { id: cartState.cartId },
    fetchPolicy: 'network-only',
    skip: !cartState.cartId, // Skip the query if `cartId` is not set
  })

  useEffect(() => {
    if (!bookableDatesData) return

    setDatesFetched(true)
    const dates =
      bookableDatesData?.cartBookableDates.map(
        (item: { date: string }) => getUTCDate(item.date), // Convert each to Date object
      ) || []
    if (dates.length > 0) {
      const utcDate = format(dates[0], 'yyyy-MM-dd')
      setStartDate(utcDate as any)
    } else {
      setNoDatesAvailable(true)
    }
    setIncludedDates(dates)
  }, [bookableDatesData])
  const {
    loading: isloadingTimes,
    data: cartTime,
    refetch: refechBookabaleTimes,
  } = useQuery(GET_CART_BOOKABLE_TIMES, {
    variables: {
      id: cartState.cartId,
      searchDate: startDate && format(startDate, 'yyyy-MM-dd'),
    },
    skip: !startDate || startDate === null, // Skip query if `startDate` is not set
    fetchPolicy: 'network-only',
  })

  useEffect(() => {
    if (!cartTime) return

    if (cartState.bookedTime === '' && dateIncrementCount < 3) {
      if (cartTime.cartBookableTimes.length === 0) {
        setStartDate((prevDate) => addDays(prevDate, 1)) // Increment date by 1 day
        setDateIncrementCount((prevCount) => prevCount + 1) // Increase counter
      }
    }
  }, [cartTime, cartState.bookedTime, dateIncrementCount])

  const [reserveCartBookableItems] = useMutation(RESERVE_CART_BOOKABLE_ITEMS)
  const lastSelectedItem =
    availabaleStaff?.selectedItems?.[availabaleStaff.selectedItems.length - 1]

  const { data: staffData } = useQuery(GET_STAFF_QUERY, {
    variables: { id: cartState.cartId, itemId: lastSelectedItem?.item?.id },
    skip: !cartState.cartId || !lastSelectedItem, // Skip if cartId is not set or lastSelectedItem is missing
  })
  useEffect(() => {
    const staffVariant = staffData?.cart?.availableItem?.staffVariants?.find(
      (variant: CartAvailableBookableItemStaffVariant) =>
        variant.staff.id === cartState.specialistId,
    )

    const updateCart = async () => {
      if (staffVariant) {
        setSelectedValue(String(staffVariant.id))

        await updateCartSelectedBookableItem({
          variables: {
            itemStaffVariantId: staffVariant.id ?? null,
            id: cartState.cartId,
            itemId: lastSelectedItem?.id,
          },
        })
      }
    }

    updateCart() // Call async function inside useEffect

    if (cartState.bookedDate) {
      setStartDate(new Date(`${cartState.bookedDate}T00:00:00`)) // Adjust for local timezone
    }

    if (cartState.bookedTime) {
      const selectedTime = cartTime?.cartBookableTimes?.find(
        (timeSlot: { startTime: string }) => timeSlot.startTime === cartState.bookedTime,
      )

      if (selectedTime?.id) {
        setSelectedRoutine(new Set([selectedTime.id]))
      }
    }
  }, [
    cartState.bookedDate,
    cartState.bookedTime,
    cartState.cartId,
    cartState.specialistId,
    cartTime?.cartBookableTimes,
    lastSelectedItem?.id,
    staffData,
    updateCartSelectedBookableItem,
  ])

  const formatTime12Hour = (timeString: string | number | Date) => {
    const date = new Date(timeString)

    // Convert to MST (UTC-7) using `Intl.DateTimeFormat`
    const options: Intl.DateTimeFormatOptions = {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: cartState.locationTz ?? findTimeZone, // MST (does not observe Daylight Saving Time)
    }

    return new Intl.DateTimeFormat('en-US', options).format(date)
  }
  const separateTimes = (
    times: CartBookableTime[],
    locationTz: string,
  ): {
    morning: FormattedCartBookableTime[]
    afternoon: FormattedCartBookableTime[]
    evening: FormattedCartBookableTime[]
  } => {
    const morning: FormattedCartBookableTime[] = []
    const afternoon: FormattedCartBookableTime[] = []
    const evening: FormattedCartBookableTime[] = []

    times.forEach((time) => {
      const date = new Date(time.startTime)

      const mstHour = new Intl.DateTimeFormat('en-US', {
        hour: 'numeric',
        hour12: false,
        timeZone: locationTz,
      }).format(date)

      const hour = parseInt(mstHour, 10)
      const formattedTime = formatTime12Hour(time.startTime) // assumed to exist

      const formattedEntry = { ...time, formattedTime }

      if (hour >= 5 && hour < 12) {
        morning.push(formattedEntry)
      } else if (hour >= 12 && hour < 16) {
        afternoon.push(formattedEntry)
      } else {
        evening.push(formattedEntry)
      }
    })

    return { morning, afternoon, evening }
  }

  const categorizedTimes =
    cartTime && separateTimes(cartTime.cartBookableTimes, cartState.locationTz ?? findTimeZone)

  const handleSelectChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedValue(e.target.value)
    setIsDisplay(true)
    const staffName = staffData?.cart?.availableItem?.staffVariants?.find(
      (list: { id: string }) => list.id === e.target.value,
    )
    dispatch(
      setCartId({
        specialist: e.target.value && staffName ? `${staffName?.staff?.displayName}` : '',
        specialistId: staffName?.staff?.id,
      }),
    )
    try {
      await updateCartSelectedBookableItem({
        variables: {
          itemStaffVariantId: e.target.value === '' ? null : e.target.value,
          id: cartState.cartId,
          itemId: lastSelectedItem?.id,
        },
      })
      // setLoadinfDatePicker(true);
      // Refetch Bookable Data first and ensure it's completed
      const bookableDataResponse = await refetchBookableData()
      const includedDates =
        bookableDataResponse?.data &&
        bookableDataResponse?.data?.cartBookableDates.map((item: { date: string }) =>
          getUTCDate(item.date),
        )
      setIncludedDates(includedDates)
      if (bookableDataResponse?.data) {
        // Explicitly ensure bookableDataResponse resolves before proceeding
        await Promise.resolve(bookableDataResponse)
        // eslint-disable-next-line @typescript-eslint/no-unused-expressions
        startDate && (await refechBookabaleTimes())
        setIsDisplay(false)
      }
    } catch {
      setIsDisplay(false)
    }
  }

  // Create a function to pass to CustomSelect that extracts the string value
  const handleSelectChangeString = (value: string) => {
    const fakeEvent = {
      target: { value },
    } as React.ChangeEvent<HTMLSelectElement>
    handleSelectChange(fakeEvent) // Call the original handleSelectChange with a fake event
  }

  const handleUpdateStaffAndTime = async () => {
    try {
      trackEventAcrossAnalyticsPlatforms('date_and_time_booked')
      // Update staff for the selected bookable item
      // Reserve bookable time after staff update is successful
      setIsDisableBtn(true)
      const reserveResponse = await reserveCartBookableItems({
        variables: {
          bookableTimeId: Array.from(selectedRoutine)[0], // Replace with dynamic value
          id: cartState.cartId, // Replace with dynamic value
        },
      })

      router.push('/v2-phone-number', {
        state: {
          ...location.state,
          bookableTime: Array.from(selectedRoutine)[0],
        },
      })

      if (reserveResponse?.data) {
        // Clear the state and navigate to the next page
        dispatch(clearStateList())
        // const state = searchParams.get("state");
        // const studio = searchParams.get("location");
        // const service = searchParams.get("services");
        // const clientTag = searchParams.get("clientTag");
        // const promoCode = searchParams.get("promo_code");
        // const appointmentTag = searchParams.get("apptTag") || searchParams.get("appointmentTag");

        // const clientDetail = {
        //   services: service
        // }
        // trackEventAcrossAnalyticsPlatforms('service_booked', clientDetail);

        // router.push("/phone-number", {
        //   state: {
        //     // bookableTime: "t_2025-02-06T11:35:00",
        //     services: decodeURIComponent(service as string),
        //     state: decodeURIComponent(state as string),
        //     studio: decodeURIComponent(studio as string),
        //     bookableTime: Array.from(selectedRoutine)[0],
        //     clientTag: decodeURIComponent(clientTag as string),
        //     appointmentTag: decodeURIComponent(appointmentTag as string),
        //     promoCode: promoCode ? decodeURIComponent(promoCode as string): '',
        //   },
        // });
      }
    } catch (error: unknown) {
      setIsDisableBtn(false)
      toast({
        status: 'error',
        title: sanitizeErrorMessage(error, 'Unable to schedule appointment. Please try again.'),
        duration: 3000,
        position: 'top-right',
        isClosable: true,
      })
    }
  }

  const toggleAvailableSlot = (itemId: { startTime: string }): void => {
    dispatch(
      setCartId({
        bookedTime: itemId.startTime,
      }),
    )
    toggleSelect(itemId, setSelectedRoutine)
    const currentParams = Object.fromEntries([...searchParams])
    currentParams['appointmentDate'] = encodeURIComponent(itemId.startTime)
    router.replace(pathname + '?' + new URLSearchParams(currentParams).toString())
  }

  const handleDateSelected = (date: Date | null) => {
    // date = date?.toLocaleString();
    if (date) {
      dispatch(
        setCartId({
          bookedDate: format(date, 'yyyy-MM-dd'), // Store as local date
        }),
      )
      setStartDate(date)
      setSelectedRoutine(new Set())
    }
  }
  const safeFormatDate = (date: any) => {
    try {
      if (!date) return 'Invalid date'

      const d = date instanceof Date ? date : new Date(date)
      if (isNaN(d.getTime())) return 'Invalid date'
      return d.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      })
    } catch (err) {
      console.error('Date format error:', err)
      return 'Invalid date'
    }
  }

  return (
    <div>
      <TitleLabel title="Schedule Appointment" />
      {isDisplay ? (
        <LogoSpinner isFullHeight={false} />
      ) : bookingDataLoading ? (
        <LogoSpinner isFullHeight={false} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12 mt-6">
          <div>
            <p className="text-base lg:text-2xl leading-4 lg:leading-[25px] font-normal mb-2.5">
              Select Provider
            </p>
            <div>
              <CustomSelect
                options={staffData?.cart?.availableItem?.staffVariants}
                value={selectedValue}
                onChange={handleSelectChangeString}
                // setSelectedSpecialist={setSelectedSpecialist}
              />
            </div>
          </div>
          <div className="hidden lg:block"></div>
          <div>
            <div className={clsx(expandDate ? 'block' : 'hidden', 'lg:block')}>
              <div className="flex justify-center">
                {includedDates && (
                  <div className="appointmentData w-full relative">
                    <DatePicker
                      selected={startDate} // Ensure `startDate` is a UTC Date object
                      onChange={(date: Date | null) => handleDateSelected(date)}
                      open
                      onClickOutside={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                      }}
                      customInput={<input type="hidden" />}
                      dropdownMode="select"
                      showPopperArrow={false}
                      includeDates={includedDates}
                      minDate={getMountainTime(includedDates[0])} // Disable all previous dates
                      openToDate={startDate || new Date()}
                    ></DatePicker>
                    <div
                      className={clsx(
                        expandDate ? 'flex' : 'hidden',
                        'lg:hidden absolute bottom-1 left-1/2 z-[1000] -translate-x-1/2 cursor-pointer justify-center items-center gap-2',
                      )}
                      onClick={() => {
                        setExpandDate(false)
                      }}
                    >
                      Collapse
                      <IoIosArrowUp />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className={clsx(expandDate ? 'hidden' : 'block', 'lg:hidden')}>
              {includedDates.length > 0 && (
                <WeekSelector
                  startDate={startDate}
                  setStartDate={setStartDate}
                  includedDates={includedDates}
                  setExpandDate={setExpandDate}
                  expandDate={expandDate}
                  onDateChange={() => setSelectedRoutine(new Set())}
                />
              )}{' '}
            </div>
          </div>
          <div>
            {(!startDate || startDate === null) && noDatesAvailable && datesFetched && (
              <div>
                <p className="text-base lg:text-[25px] leading-4 lg:leading-[25px] font-medium mb-4">
                  No Available Date
                </p>
              </div>
            )}
            {(isloadingTimes && !cartTime) || !datesFetched ? (
              <LogoSpinner isFullHeight={false} />
            ) : (
              cartTime && (
                <div>
                  <p className="text-base lg:text-[25px] leading-4 lg:leading-[25px] font-medium mb-4">
                    Select a time for {safeFormatDate(startDate)}
                  </p>
                  <div className="flex flex-col gap-4 lg:gap-6 pb-[24px] lg:pb-0">
                    <AvailableSlotComponent
                      icon={morningImage}
                      title={'Morning'}
                      mapData={categorizedTimes.morning}
                      toggleHandler={toggleAvailableSlot}
                      selectedRoutine={selectedRoutine}
                    />
                    <AvailableSlotComponent
                      icon={afternoonImage}
                      title={'Afternoon'}
                      mapData={categorizedTimes.afternoon}
                      toggleHandler={toggleAvailableSlot}
                      selectedRoutine={selectedRoutine}
                    />
                    <AvailableSlotComponent
                      icon={eveningImage}
                      title={'Evening'}
                      mapData={categorizedTimes.evening}
                      toggleHandler={toggleAvailableSlot}
                      selectedRoutine={selectedRoutine}
                    />
                  </div>

                  {/* Mobile: Help text then button */}
                  <div className="lg:hidden">
                    <div className="text-xs text-center pb-4">
                      <p>Need help scheduling your appointment?</p>
                      <p>
                        Call us at{' '}
                        <Link href={'tel:+15204823787'} className="phone-number-link">
                          (520) 482-3787
                        </Link>
                      </p>
                    </div>
                    <div className="w-full bg-white py-2 z-20">
                      <div className="flex justify-center h-11 px-4">
                        <Button
                          e2eTitle="BookNow"
                          isDisable={
                            isDisableBtn
                              ? isDisableBtn
                              : Array.from(selectedRoutine)[0]
                                ? false
                                : true
                          }
                          onClick={() => handleUpdateStaffAndTime()}
                        >
                          {isDisableBtn && (
                            <div className="pr-4">
                              <Spinner />
                            </div>
                          )}
                          Schedule Appointment
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Desktop: Button then help text */}
                  <div className="hidden lg:block">
                    <div className="mt-8 w-full sticky bottom-0 left-0 bg-white py-2.5 z-20">
                      <div className="flex justify-center h-[50px]">
                        <Button
                          w={{ base: '70%', lg: '50%' }}
                          e2eTitle="BookNow"
                          isDisable={
                            isDisableBtn
                              ? isDisableBtn
                              : Array.from(selectedRoutine)[0]
                                ? false
                                : true
                          }
                          onClick={() => handleUpdateStaffAndTime()}
                        >
                          {isDisableBtn && (
                            <div className="pr-4">
                              <Spinner />
                            </div>
                          )}
                          Schedule Appointment
                        </Button>
                      </div>
                    </div>
                    <div className="mt-4 text-xs text-center">
                      <p>Need help or have more questions?</p>
                      <p>
                        Text us at{' '}
                        <Link href={'tel:+15204823787'} className="phone-number-link">
                          (520) 482-3738
                        </Link>
                      </p>
                    </div>
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default AppointmentComponent
