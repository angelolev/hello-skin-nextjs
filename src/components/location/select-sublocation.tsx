'use client'

import { ComponentProps, useState } from 'react'

import { ILocation, INode } from '../../types/mapbox'
import RightArrowButton from '../RightArrowButton'

export interface StudioLocationData {
  disabled?: boolean
  locations: INode[]
}

interface SelectSubLocationProps {
  index: number
  location?: ILocation
  mainFontSize?: string | { base?: string; md?: string }
  secondaryFontSize?: string | { base?: string; md?: string }
  onBoxClick?: () => void
  onCartCreate?: (location?: INode) => void
}

export default function SelectSubLocation({
  index,
  location,
  onBoxClick,
  onCartCreate,
  mainFontSize,
  secondaryFontSize,
}: SelectSubLocationProps) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)

  const isActiveState = (stateName: string) => stateName.includes('Phoenix')

  // Convert responsive fontSize objects to Tailwind classes
  const getMainFontClass = () => {
    if (!mainFontSize) return 'text-[16px] md:text-[30px]'
    if (typeof mainFontSize === 'string') return `text-[${mainFontSize}]`
    return `text-[${mainFontSize.base || '16px'}] md:text-[${mainFontSize.md || '30px'}]`
  }

  const getSecondaryFontClass = () => {
    if (!secondaryFontSize) return 'text-[10px] md:text-[18px]'
    if (typeof secondaryFontSize === 'string') return `text-[${secondaryFontSize}]`
    return `text-[${secondaryFontSize.base || '10px'}] md:text-[${secondaryFontSize.md || '18px'}]`
  }

  return (
    <div
      className={`relative border-b border-[rgba(217,217,217,1)] my-2 px-3 py-4 transition-transform duration-200 ${
        hoverIndex === index ? 'shadow-[0px_10px_26px_0px_rgba(0,0,0,0.16)]' : ''
      }`}
      onClick={onBoxClick}
    >
      <div
        className={`flex gap-2 max-w-[623px] justify-between ${
          isActiveState(location?.locations?.[0]?.name)
            ? 'cursor-pointer pointer-events-auto'
            : 'cursor-default pointer-events-none'
        }`}
      >
        <div
          className={`flex flex-col justify-center ${
            isActiveState(location?.locations?.[0]?.name) ? 'text-[#696463]' : 'text-[#8C9691]'
          }`}
        >
          <h2 className={`flex font-['Montserrat',sans-serif] font-semibold text-[16px]`}>
            {location?.locations?.[0]?.name}
          </h2>
          <p className="text-[14px]">
            {location?.locations[0]?.address?.line1
              ? location?.locations?.[0]?.address?.line1 + ', '
              : ''}
            {location?.locations?.[0]?.address?.line2
              ? location?.locations?.[0]?.address?.line2 + ', '
              : ''}
            {location?.locations?.[0]?.address?.state
              ? location?.locations?.[0]?.address?.state +
                ' ' +
                location?.locations?.[0]?.address?.zip
              : ''}
          </p>
        </div>
        <div
          className="flex items-center justify-end"
          onClick={(e) => {
            e.preventDefault()
            onCartCreate?.(location?.locations?.[0])
          }}
        >
          {isActiveState(location?.locations?.[0]?.name) && <RightArrowButton />}
          {isActiveState(location?.locations?.[0]?.name) ? (
            ''
          ) : (
            <span className="font-light text-[10px]">Coming Soon</span>
          )}
        </div>
      </div>
    </div>
  )
}
