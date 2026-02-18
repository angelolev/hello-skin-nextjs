'use client'

import { useDispatch } from 'react-redux'

import { setCartId } from '../../redux/reducers/cartReducer'
import { ICords } from '../../types/location'
import { IEdges, ILocation } from '../../types/mapbox'
import RightArrowButton from '../RightArrowButton'
import { useUrlParams } from '../../hooks/useUrlParams'

interface SelectStateProps {
  locations?: ILocation[]
  fontSize?: string | { base?: string; md?: string }
  setNestedLocations?: (location: ILocation[]) => void
  setNewCenter: (data: ICords) => void
  setFilteredLocation: (locations: IEdges[]) => void
}

export default function SelectState({
  setFilteredLocation,
  setNewCenter,
  locations,
  setNestedLocations,
  fontSize,
}: SelectStateProps) {
  const dispatch = useDispatch()
  const { setParam } = useUrlParams()

  const dummyLocations: ILocation[] = [
    {
      state: 'Arizona',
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
      locations: [
        {
          id: 'dummy-az-1',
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

  const handleClick = (location: ILocation) => {
    setFilteredLocation([])

    const { latitude, longitude } = location.locations?.[0]?.coordinates ?? {}
    dispatch(
      setCartId({
        location: location.state,
      }),
    )

    const newLocation = location.locations.map((item) => ({
      state: item.address.city,
      locations: [item],
    }))

    setNestedLocations?.([...newLocation, ...dummyLocations])
    setParam('state', location.state)

    if (latitude && longitude)
      setNewCenter({
        latitude,
        longitude,
      })
  }

  if (locations?.length === 0)
    return (
      <div className="text-left py-5">
        <h2 className="text-base">No data found</h2>
        <p className="text-base">There are no locations available at the moment.</p>
      </div>
    )

  const isActiveLocation = (locationName: string) => locationName.includes('Arizona')

  // Get font size class
  const getFontSizeClass = () => {
    if (!fontSize) return 'text-[18px] md:text-[30px]'
    if (typeof fontSize === 'string') return `text-[${fontSize}]`
    return `text-[${fontSize.base || '18px'}] md:text-[${fontSize.md || '30px'}]`
  }

  return (
    <div>
      {locations?.map((location, index) => (
        <div
          key={index}
          className={`flex gap-2 my-2 px-3 py-[5px] border-b border-[rgba(217,217,217,1)] max-w-[623px] justify-between transition-transform duration-200 hover:shadow-[0px_10px_26px_0px_rgba(0,0,0,0.16)] hover:rounded-[10px] hover:scale-[1.01] hover:z-[1000] ${
            isActiveLocation(location.state)
              ? 'cursor-pointer pointer-events-auto'
              : 'cursor-default pointer-events-none'
          }`}
          onClick={() => handleClick(location)}
        >
          <div
            className={`flex items-center ${
              isActiveLocation(location.state) ? 'text-black' : 'text-[#8C9691]'
            }`}
          >
            <h2 className={`flex ${getFontSizeClass()}`}>
              {location.state}
              {isActiveLocation(location.state) ? (
                ''
              ) : (
                <span className="font-light text-[10px] mt-[5px]"> &nbsp; Coming Soon</span>
              )}
            </h2>
          </div>
          <div className="m-2 min-h-5">
            {isActiveLocation(location.state) && <RightArrowButton />}
          </div>
        </div>
      ))}
    </div>
  )
}
