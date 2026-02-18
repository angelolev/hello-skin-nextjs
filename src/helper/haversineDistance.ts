interface ICords {
  currentLat: number
  currentLon: number
  locationLat: number
  locationLon: number
}

export const haversineDistance = ({
  currentLat,
  currentLon,
  locationLat,
  locationLon,
}: ICords): number => {
  const R = 3959 // Radius of the Earth in miles
  const toRad = (deg: number) => deg * (Math.PI / 180)

  // Correct the latitude and longitude difference
  const dLat = toRad(locationLat - currentLat)
  const dLon = toRad(locationLon - currentLon)

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(currentLat)) *
      Math.cos(toRad(locationLat)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

  return R * c // Distance in miles
}
