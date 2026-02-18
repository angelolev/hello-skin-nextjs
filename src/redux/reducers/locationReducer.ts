import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { LocationType } from '../../types'
import { ILocations } from '../../types/mapbox'

interface IUSerLoc {
  latitude: number
  longitude: number
}

const initialState: LocationType = {
  name: '',
  locationCount: 0,
  zipcode: '',
  longitude: 0,
  latitude: 0,
  markers: [],
  userLocation: {
    latitude: 0,
    longitude: 0,
  },
  allLocations: {
    locations: null,
  },
}

export const LocationSlice = createSlice({
  name: 'location_slice',
  initialState: initialState,
  reducers: {
    setLocation: (state, action: PayloadAction<LocationType>) => {
      Object.assign(state, action.payload)
    },
    setUserLocation: (state, action: PayloadAction<IUSerLoc>) => {
      const { latitude, longitude } = action.payload
      state.userLocation = { latitude, longitude }
    },
    setAllLocation: (state, action: PayloadAction<{ locations: ILocations | null }>) => {
      const { locations } = action.payload
      if (state.allLocations) {
        state.allLocations.locations = locations
      } else {
        state.allLocations = { locations }
      }
    },
  },
})

export const { setLocation, setUserLocation, setAllLocation } = LocationSlice.actions
export default LocationSlice.reducer
