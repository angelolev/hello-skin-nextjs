'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import React, { ChangeEvent, useCallback, useState } from 'react'
import styles from './location.module.scss'
import clsx from 'clsx'
import { FaMapMarkerAlt } from 'react-icons/fa'
import { MdArrowOutward } from 'react-icons/md'
import { searchIconImg } from '../../utils/images'
import debounce from 'lodash.debounce'
import Button from '../button'
import locations from '../../utils/data'
import MapSelectComponent from './selectedMap'
import { useDispatch, useSelector } from 'react-redux'
import { setLocation } from '../../redux/reducers/locationReducer'
import { useMutation, useQuery } from '@apollo/client'
import { GET_LOCATION } from '../../graphql/queries/location'
import { getStateNameByCode } from '../../utils/usState'
import SectionHeader from './Heading'
import { CREATE_CART_MUTATION } from '../../graphql/queries/service'
import { clearStateList } from '../../redux/reducers/servicelistReducer'
import { RootState } from '../../redux/store/store'
import { setCartId } from '../../redux/reducers/cartReducer'
import StudioLocation from './studioLoaction'

const ChooseStudioComponent = () => {
  // const siteLocation = useLocation();
  const router = useRouter()
  const dispatch = useDispatch()

  const { cartId } = useSelector((state: RootState) => state.cart)
  const searchParams = useSearchParams()
  const pathname = usePathname()
  let storeData = []
  const [filteredLocations, setFilteredLocations] = useState([])
  const [searchValue, setSearchValue] = useState('')
  const { userLocation } = useSelector((state: RootState) => state.location)

  useQuery(GET_LOCATION, {
    onCompleted: (locationDetails) => {
      const grouped = locationDetails?.locations?.edges?.reduce((acc, item) => {
        const state = item.node.address.state
        if (!acc[state]) {
          acc[state] = []
        }
        acc[state].push(item.node)
        return acc
      }, {})

      const mapped = grouped
        ? Object.entries(grouped).map(([state, locations]) => ({
            state: getStateNameByCode(state),
            locations,
          }))
        : []

      const filteredData = filterMappedDataByState(mapped, searchParams.get('state') as string)
      storeData = filteredData
      setFilteredLocations(filteredData)
    },
    onError: () => {},
  })
  const filterMappedDataByState = (mappedData, stateToFilter) => {
    const filteredData = mappedData?.find((item) => item.state === stateToFilter)
    return filteredData ? filteredData.locations : []
  }
  const [createCart] = useMutation(CREATE_CART_MUTATION)
  const handleCreateCart = async (location: any) => {
    try {
      const response = await createCart({
        variables: {
          locationId: location.id,
        },
      })
      dispatch(setCartId({ cartId: response.data.createCart.cart.id }))
      const currentParams = Object.fromEntries([...searchParams])
      // // currentParams['cartId'] = response.data.createCart.cart.id;
      // // TODO: Store Cart ID in redux store
      localStorage.setItem('cartId', response.data.createCart.cart.id) //TODO
      currentParams['studio'] = encodeURI(location.name)
      router.replace(pathname + '?' + new URLSearchParams(currentParams).toString())
      // router.push(`/location/${siteLocation.state.location}/${locationId}`, {
      //   state: {
      //     location: siteLocation.state.location,
      //     studio: locationId,
      //     cartId: response.data.createCart.cart.id,
      //   },
      // });
      dispatch(clearStateList())
    } catch (err) {
      console.error('Error creating cart:', err)
    }
  }

  const debouncedSearch = useCallback(
    debounce((query) => {
      if (!query) {
        setFilteredLocations(storeData)
        return
      }
      const filtered = storeData?.filter(
        (location) =>
          location.address?.city?.toLowerCase().includes(query.toLowerCase()) ||
          location.address?.zip?.toLowerCase().includes(query.toLowerCase()),
      )
      setFilteredLocations(filtered)
    }, 500),
    [],
  )

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { value } = event.target
    setSearchValue(value)
    debouncedSearch(value)
  }

  const handleLocationClick = () => {}

  const handleLocation = (location: any) => {
    handleCreateCart(location)
  }

  return (
    <div className="max-w-[1440px] w-full mx-auto px-4">
      <div
        className={clsx(
          'grid grid-cols-1 md:grid-cols-2',
          'gap-6',
          'pt-[45px]',
          'h-auto md:h-[calc(100dvh-90px)]',
        )}
      >
        {/* Left Pane */}
        <div className="h-full overflow-y-scroll no-scrollbar">
          <SectionHeader
            title="Select a"
            highlightedText="med spa"
            description="Find the Nearest Med Spa for You"
          />
          <div
            className={clsx('flex gap-5 max-w-[550px]', 'mb-[15px] lg:mb-[31px]', 'items-center')}
          >
            <div className="relative flex-1">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center h-[30px] md:h-[55px]">
                <img
                  src={searchIconImg}
                  alt="Search icon"
                  className={clsx(
                    styles.searchIcon,
                    'absolute top-1/2 left-1/2 -translate-y-1/2 max-h-[18px]',
                  )}
                />
              </div>
              <input
                type="search"
                placeholder="Enter location name or ZIP code"
                value={searchValue}
                onChange={handleSearchChange}
                className={clsx(
                  'text-xs lg:text-sm',
                  'border border-[#D9D9D9]',
                  'max-w-[300px]',
                  'h-8 md:h-[55px]',
                  'opacity-80',
                  'pl-10 pr-4 py-2',
                  'rounded-md',
                  'focus:outline-none focus:ring-1 focus:ring-gray-300',
                )}
              />
            </div>
            <div>
              <Button
                size="lg"
                leftIcon={<FaMapMarkerAlt />}
                e2eTitle="location"
                onClick={handleLocationClick}
                className="capitalize"
              >
                Use My Location
              </Button>
            </div>
          </div>
          <div className="px-6 hidden md:block">
            {filteredLocations?.length > 0 &&
              filteredLocations.map((location, index) => (
                <div
                  key={index}
                  onClick={() => handleLocation(location)}
                  className={clsx(
                    'flex gap-2 my-2 px-5 py-5',
                    'border-t border-[rgba(217,217,217,1)]',
                    'max-w-[623px]',
                    'justify-between',
                    'transition-transform duration-200',
                    'hover:shadow-[0px_10px_26px_0px_rgba(0,0,0,0.16)] hover:rounded-[10px] hover:scale-[1.01] hover:z-[1000]',
                    'cursor-pointer',
                  )}
                >
                  <div>
                    <h2 className="text-base md:text-[30px] font-bold">{location.name}</h2>
                    <p className="text-[10px] md:text-lg">
                      {location.address.line1 ? location.address.line1 + ', ' : ''}
                      {location.address.line2 ? location.address.line2 + ', ' : ''}
                      {location.address.state
                        ? location.address.state + ' ' + location.address.zip
                        : ''}
                    </p>
                  </div>
                  <div className="m-2">
                    <div
                      className={clsx(
                        'rounded-full',
                        'h-7 md:h-[53px]',
                        'w-7 md:w-[53px]',
                        'bg-peach',
                        'flex justify-center items-center',
                        'text-base md:text-2xl',
                        'text-white',
                      )}
                    >
                      <MdArrowOutward />
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
        {/* Right Pane */}
        <div
          className={clsx(
            'shadow-[0px_4px_16px_0px_rgba(110,110,110,0.25)]',
            'rounded-tl-[18px]',
            'relative',
            'min-h-[230px]',
          )}
        >
          {filteredLocations && filteredLocations.length > 0 && (
            <MapSelectComponent locations={filteredLocations} />
          )}
        </div>
        <div className="px-0 lg:px-6 block md:hidden">
          {filteredLocations?.length > 0 &&
            filteredLocations.map((location, index) => (
              <StudioLocation
                key={index}
                name={location.name}
                address={`${location.address.line1 ? location.address.line1 + ', ' : ''}
                       ${location.address.line2 ? location.address.line2 + ', ' : ''}
                       ${
                         location.address.state
                           ? location.address.state + ' ' + location.address.zip
                           : ''
                       }`.trim()}
                onClick={() => handleLocation(location)}
              />
            ))}
        </div>
      </div>
    </div>
  )
}

export default ChooseStudioComponent
