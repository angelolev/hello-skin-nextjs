'use client'

import { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState, AppDispatch } from '../redux/store/store'
import { setUserLocation } from '../redux/slices/LocationSlice' // Adjust the path as needed

const LocationHandler = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { userLocation } = useSelector((state: RootState) => state.location)

  useEffect(() => {
    // If userLocation is missing, request it
    if (!userLocation || (userLocation.latitude === 0 && userLocation.longitude === 0)) {
      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords

            // Dispatch to Redux store
            dispatch(setUserLocation({ latitude, longitude }))
          },
          (error) => {
            console.error('Error getting location:', error.message)
            alert('Location access denied. Please enable location to proceed.')
          },
        )
      } else {
        alert('Geolocation is not supported by your browser.')
      }
    }
  }, [userLocation, dispatch])

  return null // This component only runs logic, no UI needed
}

export default LocationHandler
