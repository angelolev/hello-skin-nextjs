'use client'

import { useRef, useLayoutEffect, memo } from 'react'
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'

interface MapProps {
  apiKey: string
  center?: [number, number] // user-selected coordinates
  zoom?: number
}

const Mapv2Component = ({ apiKey, center = [-112.047211, 33.537041], zoom = 12 }: MapProps) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)

  useLayoutEffect(() => {
    if (!mapContainerRef.current) return // wait for DOM
    if (mapRef.current) return // prevent re-init

    mapRef.current = new maplibregl.Map({
      container: mapContainerRef.current,
      style: `https://api.maptiler.com/maps/bright/style.json?key=${apiKey}`,
      center,
      zoom,
    })

    // Handle missing images from the MapTiler style to suppress warnings
    mapRef.current.on('styleimagemissing', (e) => {
      const id = e.id
      if (!mapRef.current?.hasImage(id)) {
        // Add an empty placeholder image to prevent repeated warnings
        mapRef.current?.addImage(id, { width: 1, height: 1, data: new Uint8Array(4) })
      }
    })

    // Custom marker element with brand color
    const markerEl = document.createElement('div')
    markerEl.innerHTML = `<svg width="44" height="61" viewBox="0 0 44 61" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M22.4688 52.8091C27.8125 46.1461 40 29.9973 40 20.9266C40 9.92544 31.0417 1 20 1C8.95833 1 0 9.92544 0 20.9266C0 29.9973 12.1875 46.1461 17.5312 52.8091C18.8125 54.397 21.1875 54.397 22.4688 52.8091ZM20 14.2844C21.7681 14.2844 23.4638 14.9842 24.714 16.2298C25.9643 17.4755 26.6667 19.1649 26.6667 20.9266C26.6667 22.6882 25.9643 24.3777 24.714 25.6233C23.4638 26.869 21.7681 27.5688 20 27.5688C18.2319 27.5688 16.5362 26.869 15.286 25.6233C14.0357 24.3777 13.3333 22.6882 13.3333 20.9266C13.3333 19.1649 14.0357 17.4755 15.286 16.2298C16.5362 14.9842 18.2319 14.2844 20 14.2844Z" fill="white"/>
<g clip-path="url(#clip0_53_353)">
<path d="M22.3453 51.725C27.4219 45.3301 39 29.8309 39 21.125C39 10.5664 30.4896 2 20 2C9.51042 2 1 10.5664 1 21.125C1 29.8309 12.5781 45.3301 17.6547 51.725C18.8719 53.249 21.1281 53.249 22.3453 51.725ZM20 14.75C21.6797 14.75 23.2906 15.4216 24.4783 16.6172C25.6661 17.8127 26.3333 19.4342 26.3333 21.125C26.3333 22.8158 25.6661 24.4373 24.4783 25.6328C23.2906 26.8284 21.6797 27.5 20 27.5C18.3203 27.5 16.7094 26.8284 15.5217 25.6328C14.3339 24.4373 13.6667 22.8158 13.6667 21.125C13.6667 19.4342 14.3339 17.8127 15.5217 16.6172C16.7094 15.4216 18.3203 14.75 20 14.75Z" fill="#C1948F"/>
<circle cx="20" cy="20" r="7" fill="white"/>
</g>
<defs>
<clipPath id="clip0_53_353">
<rect width="38" height="51" fill="white" transform="translate(1 2)"/>
</clipPath>
</defs>
</svg>`

    new maplibregl.Marker({ element: markerEl }).setLngLat(center).addTo(mapRef.current)

    // Fix rendering inside flex layouts
    setTimeout(() => mapRef.current?.resize(), 150)

    return () => {
      try {
        mapRef.current?.remove() // correct cleanup
      } catch (_error) {
        console.error('Error removing map:', _error)
      }
      mapRef.current = null
    }
  }, [apiKey, center, zoom])

  return (
    <div
      ref={mapContainerRef}
      className="w-full h-[45vh] lg:h-[80vh] rounded-[10px] overflow-hidden"
    />
  )
}

const Mapv2 = memo(Mapv2Component)
Mapv2.displayName = 'Mapv2'

export default Mapv2
