'use client'

import { useRouter } from 'next/navigation'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { useEffect, useRef } from 'react'
import ReactDOM from 'react-dom/client'
import { useSelector } from 'react-redux'
import { RootState } from '../../redux/store/store'
import { MapComponentProps } from '../../types'
import { ICords } from '../../types/location'
import { dropPinImage } from '../../utils/images'
import MarkerPopup from './MarkerPopup'

interface IProps {
  locations:
    | MapComponentProps
    | {
        locations: {
          coordinates: { latitude: number; longitude: number }
        }[]
        source: string
      }[]
  centerLocation: ICords
  zoom: number
  handleCreateCart?: any
  handleDirection?: (marker: {
    locations: { coordinates: { latitude: number; longitude: number } }[]
  }) => void
  popUpId?: string
  setPopUpId?: (id: string | null) => void
}

const MapComponent = ({
  centerLocation,
  locations,
  zoom,
  handleCreateCart,
  popUpId,
  setPopUpId,
}: IProps) => {
  const router = useRouter()
  const mapContainerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<mapboxgl.Map | null>(null)
  const currentPopupRef = useRef<mapboxgl.Popup | null>(null)
  const markerRefs = useRef<mapboxgl.Marker[]>([])
  const todayDateNumber = new Date().getDay()

  mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAP_TOKEN
  const { userLocation } = useSelector((state: RootState) => state.location)

  const openGoogleMaps = (marker: {
    locations: { coordinates: { latitude: number; longitude: number } }[]
  }) => {
    const spaLatitude = marker?.locations[0]?.coordinates.latitude
    const spaLongitude = marker?.locations[0]?.coordinates.longitude
    const clientLatitude = userLocation.latitude
    const clientLongitude = userLocation.longitude
    // Google Maps URL for directions
    const googleMapsUrl = `https://www.google.com/maps/dir/${clientLatitude},${clientLongitude}/${spaLatitude},${spaLongitude}`
    window.open(googleMapsUrl, '_blank')
  }
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return

    mapRef.current = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [centerLocation?.longitude || 0, centerLocation?.latitude || 0],
      zoom: zoom || 6,
    })
  }, [])

  // Smoothly transition the map without refreshing when centerLocation changes
  useEffect(() => {
    if (!mapRef.current) return

    mapRef.current.flyTo({
      center: [centerLocation?.longitude || 0, centerLocation?.latitude || 0],
      zoom: zoom,
      essential: true, // Ensures the animation completes
      speed: 4, // Adjust speed for a smoother effect
      curve: 4.5, // Adjust the zoom transition curve
    })
  }, [centerLocation, zoom])

  // Update markers dynamically without refreshing the map
  useEffect(() => {
    if (!mapRef.current) return

    // Remove existing markers
    markerRefs.current.forEach((marker) => marker.remove())
    markerRefs.current = []

    if (Array.isArray(locations) && locations.length > 0) {
      locations.forEach(
        (
          marker: {
            locations: {
              coordinates: { latitude: number; longitude: number }
            }[]
            source: string
          },
          index: number,
        ) => {
          const markerEl = document.createElement('div')
          markerEl.innerHTML = dropPinImage
          const popupContent = document.createElement('div')
          const root = ReactDOM.createRoot(popupContent)
          root.render(
            <MarkerPopup
              key={index}
              todayDateNumber={todayDateNumber}
              navigate={navigate}
              location={marker}
              handleCreateCart={handleCreateCart}
              handleDirection={() => {
                openGoogleMaps(marker)
              }}
              setPopUpId={setPopUpId}
            />,
          )

          const popup = new mapboxgl.Popup({
            closeButton: false,
            closeOnClick: false,
            maxWidth: '425px',
          }).setDOMContent(popupContent)

          popup.on('onclose', () => {
            setPopUpId?.('') // Reset popUpId when popup closes
            currentPopupRef.current = null // Clear the reference to the popup
          })

          const markerInstance = new mapboxgl.Marker(markerEl)
            .setLngLat([
              marker?.locations[0]?.coordinates.longitude,
              marker?.locations[0]?.coordinates.latitude,
            ])
            .addTo(mapRef.current as any)

          if (marker.source === 'nestedLocations') {
            markerInstance.setPopup(popup)
          }

          markerRefs.current.push(markerInstance)

          markerEl.addEventListener('click', () => {
            if (marker.source === 'nestedLocations') {
              return false
            }
            if (currentPopupRef.current) {
              currentPopupRef.current.remove() // Remove any existing popup
            }
            const popUpId = marker.locations[0].id
            const markerId = marker.locations[0].id

            if (setPopUpId) {
              setPopUpId(popUpId === markerId ? null : markerId)
            }
          })

          // Animate zoom and show popup when popUpId matches a location ID
          if (popUpId === marker.locations[0].id) {
            if (currentPopupRef.current) {
              currentPopupRef.current.remove()
            }

            // Animate map to focus on location
            mapRef.current?.flyTo({
              center: [
                marker?.locations[0]?.coordinates.longitude,
                marker?.locations[0]?.coordinates.latitude,
              ],
              speed: 4,
              zoom: 15, // Adjust zoom level as needed
              essential: true,
            })

            // Wait for the map to finish moving before showing the popup
            mapRef.current?.once('moveend', () => {
              currentPopupRef.current = popup
              markerInstance.setPopup(popup).togglePopup()
            })
          }
        },
      )
    }

    // Cleanup function to remove markers and event listeners
    return () => {
      markerRefs.current.forEach((marker) => marker.remove())
      markerRefs.current = []
    }
  }, [popUpId])

  return (
    <div className="absolute top-0 right-0 bottom-0 left-0 pb-8">
      <div
        id="map-container"
        ref={mapContainerRef}
        style={{
          minHeight: '300px',
          width: '100%',
          height: '100%',
          boxShadow: '0px 4px 16px 0px rgba(110, 110, 110, 0.25)',
        }}
      />
    </div>
  )
}

export default MapComponent
