'use client'

import { PixelClient } from '../types/client.ts'
import {
  getFormattedService,
  identifyUser,
  setUserProperties,
  trackMixPanelEvent,
} from './mixpanel.ts'

const isProd =
  process.env.NEXT_PUBLIC_API_ENVIRONMENT && process.env.NEXT_PUBLIC_API_ENVIRONMENT === 'production'

function splitName(fullName: string): { first: string; last: string } {
  const parts = fullName.trim().split(' ')
  return {
    first: parts[0],
    last: parts.length > 1 ? parts[parts.length - 1] : '',
  }
}

export const formatPrice = (price: number | string, name?: string): string => {
  const suffix = name?.toLowerCase().includes('extra large') ? '+' : ''
  return `$${price}${suffix}`
}

export const removeEmptyStrings = <T extends Record<string, any>>(obj: T): Partial<T> =>
  Object.fromEntries(Object.entries(obj).filter(([_, v]) => v !== '')) as Partial<T>

/**
 * Check if a string is a UUID (referral codes from Boulevard return UUIDs instead of human-readable codes)
 */
export const isUUID = (str: string): boolean =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str)

/**
 * Check if an error message indicates a "first time client only" restriction
 * This includes explicit first-time messages, "could not be applied", etc.
 */
export const isFirstTimeClientError = (errorMessage: string): boolean => {
  const lowerMessage = errorMessage.toLowerCase()
  return (
    lowerMessage.includes('first') ||
    lowerMessage.includes('new') ||
    lowerMessage.includes('existing') ||
    (lowerMessage.includes('referral') &&
      (lowerMessage.includes('could not') ||
        lowerMessage.includes('cannot') ||
        lowerMessage.includes('not be applied')))
  )
}

export const trackEventAcrossAnalyticsPlatforms = async (
  service: string,
  client: PixelClient | null = null,
  shouldCallCapi = true,
  fromPromo = false,
) => {
  if (!isProd) return
  const user_ip = localStorage.getItem('user_ip')
  const payload = {
    user_ip,
    ...client,
  }

  // Saves events in Mix panel.
  if (client) {
    identifyUser(client.clientId || '')
    setUserProperties({
      name: client.name,
      Email: client.email,
      phone_number: client.number,
      created_at: new Date().toISOString(),
    })
  }
  const services = [
    'appointment_made',
    'service_added',
    'service_booked',
    'client_confirmed',
    'client_verified',
    'booking_confirmed',
  ]

  function snakeToTitle(str: string): string {
    return str
      .split('_')
      .map((word: string, index: number): string =>
        index === 0 ? word.charAt(0).toUpperCase() + word.slice(1) : word,
      )
      .join(' ')
  }

  function formatService(service: string) {
    const idx = services.findIndex((singleService) => singleService === service)
    let dynamicServicePrefix = ''
    if (idx === 0) {
      dynamicServicePrefix = 'Step 2: Location selected'
    }

    const formattedTitle = snakeToTitle(service)
    if (service === 'continue_to_time_selection') {
      dynamicServicePrefix = 'Step 4: ' + formattedTitle
    } else if (service === 'service_selected') {
      dynamicServicePrefix = 'Step 3: ' + formattedTitle
    } else if (service === 'date_and_time_selected') {
      dynamicServicePrefix = 'Step 5: ' + formattedTitle
    } else if (service === 'client_confirmed') {
      dynamicServicePrefix = 'Step 7: ' + formattedTitle
    } else if (service === 'client_verified') {
      dynamicServicePrefix = 'Step 8: ' + formattedTitle
    } else if (service === 'booking_confirmed') {
      dynamicServicePrefix = 'Step 9' + ': ' + formattedTitle
    }

    return dynamicServicePrefix ? dynamicServicePrefix : formattedTitle
  }

  const formattedClient = client ?? {}
  if (fromPromo) {
    // @ts-ignore
    formattedClient.fromPromo = true
  }
  trackMixPanelEvent(
    formatService(getFormattedService(service)),
    removeEmptyStrings(formattedClient),
  )

  // Save events in Pixel.
  if (window.fbq) {
    window.fbq('trackCustom', service, payload)
  }

  // Save events in Google
  trackGoogleEvent(service, payload)
  reportConversion()

  if (shouldCallCapi && client) {
    const hashedClient = {
      name: client.name ? await hashUserData(client.name) : undefined,
      email: client.email ? await hashUserData(client.email) : undefined,
      number: client.number ? await hashUserData(client.number) : undefined,
      services: client.services,
      state: client.state,
      first_name: client.name ? await hashUserData(splitName(client.name).first) : undefined,
      last_name: client.name ? await hashUserData(splitName(client.name).last) : undefined,
    }
    fetch(process.env.NEXT_PUBLIC_API_URL + 'send-capi-event/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: 'mailo_language=en',
      },
      body: JSON.stringify({
        eventName: service,
        eventData: {
          hashedClient,
          client_ip_address: localStorage.getItem('user_ip') || null,
          client_user_agent: localStorage.getItem('user_agent') || null,
        },
      }),
    })
      .then((response) => response.json())
      .catch((err) => {
        console.error('Error fetching client info:', err)
      })
  }
}

export async function hashUserData(value: string | null | undefined): Promise<string> {
  if (!value) return ''

  const normalized = value.trim().toLowerCase()

  const encoder = new TextEncoder()
  const data = encoder.encode(normalized)

  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))

  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
}

declare global {
  interface Window {
    gtag_report_conversion?: (url?: string) => void
    gtag?: (...args: any[]) => void
    fbq?: (...args: any[]) => void
  }
}

export function reportConversion(url?: string) {
  if (typeof window.gtag_report_conversion === 'function') {
    window.gtag_report_conversion(url)
  }
}

export function trackGoogleEvent(eventName: string, params?: Record<string, any>) {
  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params)
  }
}

export const getUnitsCount = (packageName: string) => {
  const match = packageName.match(/\((\d+)\s*Units\)/)
  return match ? parseInt(match[1], 10) : 0
}

export const cleanServiceName = (name = '') => {
  if (typeof name !== 'string') return ''

  return (
    name
      // remove leading "1." / "2." / "10." etc.
      .replace(/^\s*\d+\.\s*/g, '')
      // remove "- New Client Promo" with any dash type
      .replace(/\s*[-–—]\s*New Client Promo/gi, '')
      // remove trailing "- CategoryName" suffixes (e.g. "- Tattoo Removal", "- CO2")
      .replace(/\s*[-–—]\s*(?:Tattoo Removal|CO2|Microneedling)\s*$/gi, '')
      // clean extra spaces
      .trim()
  ) // trim spaces
}

export const noHover = {
  _hover: { bg: 'inherit', borderColor: 'inherit', color: 'inherit' },
  _active: { bg: 'inherit' },
  _focus: { boxShadow: 'none', outline: 'none' },
  _focusVisible: { boxShadow: 'none', outline: 'none' },
  _focusWithin: { boxShadow: 'none', outline: 'none' },
  transition: 'none',
}
