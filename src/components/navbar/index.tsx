'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useDispatch } from 'react-redux'
import { usePreservedUrl } from '../../hooks/usePreservedUrl'
import { useUrlParams } from '../../hooks/useUrlParams'
import { setCartId } from '../../redux/reducers/cartReducer'
import { mainLogoImage, rightArrowImage } from '../../utils/images'
import { treatments } from '../service/treatments'
import styles from './navbar.module.scss'

type NavigationObjectType = {
  url: string // pathname
  args?: {
    // params to include when navigating
    [key: string]: string | null
  }
  urlStates?: string[] // params to delete when navigating away (back)
  before?: string // "key" of route that occurs before this route
}
const navigationObjects: Record<string, NavigationObjectType> = {
  location: {
    url: '/booking',
    urlStates: ['state', 'location', 'current_page', 'newUser'],
    args: {
      location: null,
      category: null,
      state: null,
      newUser: null,
      current_page: null,
    },
  },
  help: {
    url: '/booking',
    args: {
      current_page: 'help',
      newUser: null,
    },
    urlStates: ['newUser'],
    before: 'location',
  },
  category: {
    url: '/booking',
    args: {
      current_page: 'treatment_page',
      category: null,
      subcategory: null,
    },
    urlStates: ['category'],
    before: 'help',
  },
  subcategory: {
    url: '/booking',
    args: {
      current_page: 'choose_a_treatment_page',
      subcategory: null,
    },
    urlStates: ['subcategory'],
    before: 'category',
  },
  serviceDetail: {
    url: '/service-detail',
    urlStates: ['items'],
    before: 'subcategory',
  },
  treatmentDetail: {
    url: '/treatment-detail',
    urlStates: [],
    before: 'serviceDetail',
  },
  appointmentBookPage: {
    url: '/book-time',
    urlStates: [],
    before: 'treatmentDetail',
  },
}

type FilterKey = {
  current_page?: string
  urlState?: string
}

const NavbarComponent = () => {
  const router = useRouter()
  const pathname = usePathname()
  const dispatch = useDispatch()
  const { getParam, setParams } = useUrlParams()

  const getPreservedUrl = usePreservedUrl()

  const findCurrentKey = (pathname: string, filters?: FilterKey) => {
    return Object.keys(navigationObjects).find((key) => {
      const item = navigationObjects[key]

      if (item.url !== pathname) return false

      if (filters?.current_page && item.args?.current_page !== filters.current_page) {
        return false
      }

      if (filters?.urlState && (!item.urlStates || !item.urlStates.includes(filters.urlState))) {
        return false
      }

      return true
    })
  }

  const handleNavBack = () => {
    const { pathname } = location
    const category = getParam('category')

    let currentKey = findCurrentKey(pathname)
    if (pathname === navigationObjects['help'].url) {
      const current_page = getParam('current_page') ?? ''

      currentKey = findCurrentKey(pathname, {
        current_page,
      })
    }
    if (!currentKey) return

    const currentObject = navigationObjects[currentKey]!
    const removableParams = Object.fromEntries(
      currentObject.urlStates?.map((p) => [p, undefined]) ?? [],
    )

    let previousNav: NavigationObjectType | null = null
    let skipped: boolean = false
    if (pathname === navigationObjects['serviceDetail'].url) {
      if (category) {
        const treatment = treatments.find((t) => t.slug.toLowerCase() === category.toLowerCase())
        if (treatment?.subCategories?.length === 1) {
          previousNav = navigationObjects['category']
          skipped = true
        }
      }
    }

    const beforeCurrentIfSkip: NavigationObjectType | null =
      navigationObjects?.[currentObject?.before ?? ''] ?? null

    // This checks is fallback if above "if condition" didn't satisfied
    if (!previousNav) {
      previousNav = beforeCurrentIfSkip
    }
    // This check to see if we have previous nav or not
    if (!previousNav) return

    let beforeRemovalParams = {}
    if (beforeCurrentIfSkip && skipped) {
      beforeRemovalParams = Object.fromEntries(
        beforeCurrentIfSkip.urlStates?.map((p) => [p, undefined]) ?? [],
      )
    }

    setParams(removableParams ?? {})

    const args = {
      category: category ? category : null,
      ...(previousNav?.args ?? {}),
    }

    const url = getPreservedUrl(previousNav.url, undefined, args)
    router.push(url)
  }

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

  return (
    <div className="flex py-4 justify-center sticky md:sticky w-full top-0 left-0 bg-white z-[100]">
      {pathname.includes('booking-confirmed') ||
      !window.location.search.includes('location') ? null : (
        <button
          type="button"
          aria-label="Go back"
          className="absolute left-0 top-1/2 -translate-y-1/2 bg-transparent border-none p-0 cursor-pointer hover:bg-transparent focus:outline-none focus:shadow-none active:bg-transparent"
          onClick={handleNavBack}
        >
          <img src={rightArrowImage} alt="Go back" className="h-[18px] md:h-6" />
        </button>
      )}

      <button
        type="button"
        aria-label="Go to homepage"
        className="relative cursor-pointer"
        onClick={() => {
          if (pathname.includes('booking-confirmed')) {
            dispatch(setCartId(payload))
          }
          router.push('/')
        }}
      >
        <img src={mainLogoImage} alt="Hello Skin logo" />
      </button>
    </div>
  )
}

export default NavbarComponent
