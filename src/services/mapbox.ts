import { IMapSearch } from '../types/mapbox'

export const searchLocations = async (data: IMapSearch) => {
  const { country, limit, sessionToken, value } = data
  try {
    // const response = await fetch(
    //   `${process.env.NEXT_PUBLIC_MAP_BOX_SEARCH_URL}${encodeURIComponent(
    //     value
    //   )}&language=en&limit=${limit}&session_token=${sessionToken}&country=${country}&access_token=${process.env.NEXT_PUBLIC_MAP_TOKEN}`
    // );

    const response = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${country}.json?&access_token=${process.env.NEXT_PUBLIC_MAP_TOKEN}`,
    )
    //
    // Check if the response is ok (status code 200)
    if (!response.ok) {
      throw new Error(`Error: ${response.statusText}`)
    }

    const result = await response.json()
    return result
  } catch (error) {
    console.error('Error fetching location data:', error)
    throw error
  }
}
