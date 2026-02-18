'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useMutation } from '@apollo/client/react'
import { useCallback, useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import clsx from 'clsx'

import { CREATE_CART_MUTATION } from '../../graphql/queries/service'
import { useAppSelector } from '../../hooks/useAppSelector'

import { clearStateList } from '../../redux/reducers/addonReducer'
import { setCartId } from '../../redux/reducers/cartReducer'
import { setUserLocation } from '../../redux/reducers/locationReducer'

import { ICords } from '../../types/location'
import { IEdges, ILocation, INode } from '../../types/mapbox'

import { trackEventAcrossAnalyticsPlatforms } from '../../utils/helper'
import { getStateNameByCode } from '../../utils/usState'

import SelectSubLocation, { StudioLocationData } from './select-sublocation'
import { useUrlParams } from '../../hooks/useUrlParams'
import Mapv2 from './mapv2.tsx'
import { TitleLabel } from '../shared/index.ts'

export default function Location() {
  // Internal States
  const [filteredLocations, setFilteredLocations] = useState<IEdges[]>([])
  const [userLocationCheck, setUserLocationCheck] = useState<boolean>(false)
  const [popUpId, setPopUpId] = useState<string | null>(null)
  const [nestedLocations, setNestedLocations] = useState<ILocation[]>([])
  const [mapZoomIn, setMapZoomIn] = useState(false)
  const { userLocation, allLocations } = useAppSelector((state) => state.location)
  const dispatch = useDispatch()
  const defaultCenter = allLocations?.locations?.edges?.[0]?.node?.coordinates
  const [newCenter, setNewCenter] = useState<ICords>({
    latitude: defaultCenter?.latitude ?? 0,
    longitude: defaultCenter?.longitude ?? 0,
  })

  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const { setParams } = useUrlParams()
  const [createCart] = useMutation(CREATE_CART_MUTATION)

  // Tab state for mobile
  const [activeTab, setActiveTab] = useState<'list' | 'map'>('list')

  const requestUserLocation = useCallback(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords
          dispatch(setUserLocation({ latitude, longitude }))
        },
        (error) => {
          console.error('Error getting user location:', error)
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        },
      )
    } else {
      console.error('Geolocation is not supported by this browser.')
    }
  }, [dispatch])

  const handleSearchClear = useCallback(() => {
    setNestedLocations([])
    if (allLocations.locations?.edges) setFilteredLocations(allLocations.locations.edges)
    setNewCenter({
      latitude: defaultCenter?.latitude ?? 0,
      longitude: defaultCenter?.longitude ?? 0,
    })
    setMapZoomIn(false)
  }, [allLocations?.locations?.edges, defaultCenter?.latitude, defaultCenter?.longitude])

  const handleSeeAllLocation = () => {
    setUserLocationCheck(false)
    // setFilteredLocations(allLocations?.locations?.edges);
    handleSearchClear()
  }

  const handleCreateCart = async (newDat?: INode) => {
    if (!newDat) return

    trackEventAcrossAnalyticsPlatforms('appointment_made')
    setPopUpId('')
    try {
      const response = await createCart({
        variables: {
          locationId: newDat.id,
        },
      })
      dispatch(
        setCartId({
          cartId: response.data.createCart.cart.id,
          latitude: String(newDat.coordinates.latitude),
          longitude: String(newDat.coordinates.longitude),
          state: newDat.name,
        }),
      )
      // const currentParams = Object.fromEntries([...searchParams])
      // currentParams['cartId'] = response.data.createCart.cart.id;
      // TODO: Store Cart ID in redux store
      localStorage.setItem('cartId', response.data.createCart.cart.id) //TODO
      //   setParam("location", newDat.name);
      setParams({
        location: newDat.name,
        state: getStateNameByCode(newDat.address.state),
        current_page: 'help',
      })
      //   dispatch(setCartId({ cartId: response.data.createCart.cart.id }));
      // currentParams["location"] = encodeURI(newDat.name)
      // setSearchParams(currentParams)

      dispatch(clearStateList())
    } catch (err) {
      console.error('Error creating cart:', err)
    }
  }

  const handleStudioLocation = (newDat: StudioLocationData): void => {
    setPopUpId('')
    if (newDat.disabled) {
      return
    }
    // const studio = searchParams.get("location")
    // console.log(decodeURIComponent(studio as string), studio, newDat.locations[0].name)
    // debugger;
    dispatch(
      setCartId({
        locationTz: newDat?.locations[0]?.tz,
        studio: newDat.locations[0].name,
      }),
    )
    handleCreateCart(newDat?.locations?.[0])

    if (!popUpId) {
      setPopUpId(newDat?.locations[0]?.id)
    } else {
      setPopUpId('')
    }
  }

  useEffect(() => {
    if (!window.location.search) {
      handleSearchClear()
      return
    }
  }, [handleSearchClear, window.location.search])

  useEffect(() => {
    if (pathname === '/booking' || pathname === '/') {
      // Push a new state to prevent back navigation
      window.history.pushState(null, '', window.location.href)
      setPopUpId('')
      const handleBackNavigation = (event: Event) => {
        event.preventDefault()
        window.history.pushState(null, '', window.location.href)
        router.push(pathname, { replace: true }) // Ensure user stays on the same page
      }
      window.addEventListener('popstate', handleBackNavigation)
      return () => {
        window.removeEventListener('popstate', handleBackNavigation)
      }
    }
  }, [pathname, router])

  useEffect(() => {
    if (searchParams.size === 0) {
      const payload = {
        cartId: '',
        location: '',
        state: '',
        specialist: '',
        specialistId: '',
        bookedDate: '',
        bookedTime: '',
        isNewClient: false,
        latitude: '',
        longitude: '',
        locationTz: '',
        openModal: false,
      }
      dispatch(setCartId(payload))
    }
  }, [dispatch, searchParams])

  useEffect(() => {
    if (!userLocation.latitude && !userLocation.longitude) {
      requestUserLocation()
    }
  }, [userLocation, dispatch, requestUserLocation])

  useEffect(() => {
    if (!window.location.search) {
      handleSearchClear()
      return
    }
  }, [handleSearchClear, window.location.search])

  useEffect(() => {
    setParams({
      current_page: null,
    })
  }, [setParams])

  const dummyLocations: ILocation[] = [
    {
      state: 'Arizona',
      disabled: true,
      locations: [
        {
          id: 'dummy-az-1',
          name: 'AZ Scottsdale | Fashion Square',
          coordinates: {
            latitude: 33.537041,
            longitude: -112.047211,
          },
          address: {
            line1: '',
            line2: '',
            state: '',
            zip: '',
          },
          distance: '0.7 mi',
          tz: 'America/Phoenix',
        },
      ],
    },

    {
      state: 'Arizona',
      disabled: true,
      locations: [
        {
          id: 'dummy-az-2',
          name: 'UT Salt Lake City | Sugarhouse',
          coordinates: {
            latitude: 33.537041,
            longitude: -112.047211,
          },
          address: {
            line1: '',
            line2: '',
            state: '',
            zip: '',
          },
          distance: '0.7 mi',
          tz: 'America/Phoenix',
        },
      ],
    },
  ]

  useEffect(() => {
    if (!allLocations?.locations?.edges) return

    const azLocations = allLocations.locations.edges
      .filter((edge) => edge.node.address.state === 'AZ')
      .map((edge) => ({
        state: 'Arizona',
        locations: [edge.node],
      }))

    setNestedLocations(azLocations)

    const first = azLocations?.[0]?.locations?.[0]
    if (first?.coordinates) {
      setNewCenter({
        latitude: first.coordinates.latitude,
        longitude: first.coordinates.longitude,
      })
    }
  }, [allLocations])

  const combinedLocations = [...nestedLocations, ...dummyLocations].filter(
    (item, index, self) =>
      index === self.findIndex((other) => other.locations[0]?.id === item.locations[0]?.id),
  )

  const renderLocationList = () => (
    <>
      {nestedLocations.length > 0 ? (
        combinedLocations.map((location, index) => (
          <SelectSubLocation
            key={index}
            index={index}
            location={location}
            onCartCreate={handleCreateCart}
            onBoxClick={() => handleStudioLocation(location)}
            mainFontSize={'md'}
            secondaryFontSize={'sm'}
          />
        ))
      ) : (
        <div>
          <p className="text-base text-gray-500 text-center">
            No location within 50 miles.
            <span className="text-[#c7908b] cursor-pointer" onClick={() => handleSeeAllLocation()}>
              See all
            </span>
          </p>
        </div>
      )}
    </>
  )

  return (
    <div className="w-full max-w-full lg:max-w-[1440px] mx-auto p-0">
      <div
        className={clsx(
          'grid grid-cols-1 lg:grid-cols-2',
          'gap-2 md:gap-12',
          'pt-2 lg:pt-[45px]',
          'h-full md:h-[calc(100dvh-90px)]',
          'mt-2.5 lg:mt-0',
          'mb-2.5 lg:mb-2.5',
        )}
      >
        {/* Mobile View: Tabs */}
        <div className="lg:hidden h-full overflow-y-scroll no-scrollbar">
          <div className="w-full p-0">
            <TitleLabel title="Select your Location" />

            {/* Custom Tabs */}
            <div className="w-full mt-4">
              {/* Tab List */}
              <div className="flex justify-center border-b border-gray-300 p-0">
                {['List', 'Map'].map((item) => (
                  <button
                    key={item}
                    onClick={() => setActiveTab(item.toLowerCase() as 'list' | 'map')}
                    className={clsx(
                      'font-medium bg-transparent border-none rounded-none shadow-none p-0 pb-2 px-20 min-w-auto w-full cursor-pointer',
                      'focus:outline-none focus:shadow-none',
                      activeTab === item.toLowerCase()
                        ? 'text-black border-b-2 border-gray-700'
                        : 'text-gray-600',
                    )}
                  >
                    {item}
                  </button>
                ))}
              </div>

              {/* Tab Panels */}
              <div className="mt-6 p-0">
                {activeTab === 'list' && (
                  <div className="p-0">
                    <div>{renderLocationList()}</div>
                  </div>
                )}

                {activeTab === 'map' && (
                  <div className="p-0 block h-full">
                    <div className="relative w-full min-h-[300px]">
                      <Mapv2 apiKey={process.env.NEXT_PUBLIC_MAP_API_KEY} zoom={18} />
                    </div>
                    <div>{renderLocationList()}</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Desktop View */}
        <div className="hidden lg:block">
          <div className="flex justify-center flex-col h-full">
            <TitleLabel title="Select your Location" />
            <div className="block">
              {combinedLocations.map((location, index) => (
                <SelectSubLocation
                  key={index}
                  index={index}
                  location={location}
                  onCartCreate={handleCreateCart}
                  onBoxClick={() => handleStudioLocation(location)}
                  mainFontSize={'md'}
                  secondaryFontSize={'sm'}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="hidden lg:block relative">
          <Mapv2 apiKey={process.env.NEXT_PUBLIC_MAP_API_KEY} zoom={18} />
        </div>
      </div>
    </div>
  )
}
