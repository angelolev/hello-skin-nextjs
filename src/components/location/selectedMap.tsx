'use client'

import { useRouter } from 'next/navigation'
import React, { useRef, useEffect, useState } from 'react'
import ReactDOM from 'react-dom/client'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import MarkerPopup from './MarkerPopup'
import { createRoot } from 'react-dom/client'
import { LocationType, MapComponentProps, MarkerType } from '../../types'
import { dropPinImage } from '../../utils/images'
const MapSelectComponent: React.FC<MapComponentProps> = ({ currentLocation, locations }) => {
  const [activeLocations, setActiveLocations] = useState<LocationType[] | any>(locations?.[0] || [])
  const todayDateNumber = new Date().getDay()
  const router = useRouter()
  const mapContainerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<mapboxgl.Map | null>(null)
  const popupRef = useRef<{ root: any; content: HTMLElement } | null>(null)
  const currentPopupRef = useRef<mapboxgl.Popup | null>(null) // Track current popup

  mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAP_TOKEN

  // Set up the map once on component mount
  useEffect(() => {
    if (!mapContainerRef.current) return
    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      zoom: 9, // Default zoom
    })
    mapRef.current = map

    // Setup for popup root
    const popupContent = document.createElement('div')
    popupRef.current = {
      root: createRoot(popupContent),
      content: popupContent,
    }

    return () => {
      map.remove()
      popupRef.current?.root?.unmount() // Cleanup the root
    }
  }, [])

  useEffect(() => {
    if (!mapRef.current) return

    locations?.forEach((marker) => {
      const markerEl = document.createElement('div')
      markerEl.innerHTML = dropPinImage
      const popupContent = document.createElement('div')
      const root = ReactDOM.createRoot(popupContent) // Use ReactDOM.createRoot to render the component
      root.render(
        <MarkerPopup todayDateNumber={todayDateNumber} navigate={navigate} location={marker} />,
      )
      // Setup popup
      const popup = new mapboxgl.Popup({
        closeButton: true,
        closeOnClick: false,
        maxWidth: '425px',
      }).setDOMContent(popupContent)
      // Close any existing popup
      markerEl.addEventListener('click', () => {
        if (currentPopupRef.current) {
          currentPopupRef.current.remove()
        }
        currentPopupRef.current = popup
      })
      new mapboxgl.Marker(markerEl)
        .setLngLat([marker?.coordinates.longitude, marker?.coordinates.latitude])
        .setPopup(popup)
        .addTo(mapRef.current as any)
    })

    mapRef.current.flyTo({
      center: [activeLocations?.coordinates.longitude, activeLocations?.coordinates.latitude],
      essential: true,
      zoom: 5,
    })
  }, [activeLocations, locations])

  return (
    <div className="absolute top-0 right-0 bottom-0 left-0">
      <div
        id="map-container"
        ref={mapContainerRef}
        style={{ minHeight: '230px', width: '100%', height: '100%' }}
      />
    </div>
  )
}

export default MapSelectComponent
