'use client'

import mixpanel from 'mixpanel-browser'

const MIXPANEL_TOKEN = process.env.NEXT_PUBLIC_API_MIXPANEL_TOKEN

const isProd =
  process.env.NEXT_PUBLIC_API_ENVIRONMENT && process.env.NEXT_PUBLIC_API_ENVIRONMENT === 'production'

export const initMixpanel = () => {
  if (MIXPANEL_TOKEN) {
    mixpanel.init(MIXPANEL_TOKEN, {
      debug: false,
      track_pageview: true,
      persistence: 'localStorage',
    })

    trackMixPanelEvent('Step 1: Web page loaded')
  }
}

export const trackMixPanelEvent = (event: string, properties?: Record<string, any>) => {
  if (!isProd) return
  // if (event.includes('Web page loaded')) {
  // }
  mixpanel.track(event, properties)
}

export const identifyUser = (userId: string) => {
  if (!isProd) return
  const current = mixpanel.get_distinct_id()
  if (current !== userId) {
    mixpanel.identify(userId)
  }
}

export const setUserProperties = (properties: Record<string, any>) => {
  if (!isProd) return
  mixpanel.people.set(properties)
}

// This extra method was added as we were using the same method to add events in various
// analytics platform, and for mixpanel we had to use a different event name.
export const getFormattedService = (service: string) => {
  if (service === 'continued_from_booking_page') {
    return 'continue_to_time_selection'
  }

  if (service === 'service_booked') {
    return 'date_and_time_selected'
  }

  if (service === 'new_client_confirmed') {
    return 'client_confirmed'
  }

  return service
}
