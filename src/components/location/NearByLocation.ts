interface Coordinates {
  latitude: number
  longitude: number
}

interface Address {
  city: string
  country: string
  line1: string
  line2?: string | null
  province?: string | null
  state: string
  zip: string
}

interface Location {
  id: string
  name: string
  contactEmail: string
  phoneNumber: string
  googlePlaceId: string
  showPrepaidUnitPurchasesInOrderEmails: boolean
  coordinates: Coordinates
  address: Address
}

interface StateLocation {
  state: string
  locations: Location[]
}

interface NearbyLocationResult extends Location {
  distance: number
}

// Haversine formula to calculate distance between two coordinates
const haversineDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const toRadians = (degrees: number) => degrees * (Math.PI / 180)
  const R = 3958.8 // Earth radius in miles

  const dLat = toRadians(lat2 - lat1)
  const dLon = toRadians(lon2 - lon1)

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2)

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c // Distance in miles
}

/**
 * Function to filter locations within 50 miles of the user's location.
 * @param userLocation - User's current latitude and longitude
 * @param filteredLocation - List of state locations
 * @returns Array of nearby locations with distance
 */

export const getNearbyLocations = (
  userLocation: Coordinates | null,
  filteredLocation: StateLocation[],
): NearbyLocationResult[] => {
  if (!userLocation) return []

  const maxDistance = 50 // 50 miles
  const nearbyLocations: NearbyLocationResult[] = []

  filteredLocation.forEach((stateData) => {
    stateData.locations.forEach((location) => {
      const distance = haversineDistance(
        userLocation.latitude,
        userLocation.longitude,
        location.coordinates.latitude,
        location.coordinates.longitude,
      )

      if (distance <= maxDistance) {
        nearbyLocations.push({ ...location, distance: parseFloat(distance.toFixed(2)) })
      }
    })
  })

  return nearbyLocations
}
