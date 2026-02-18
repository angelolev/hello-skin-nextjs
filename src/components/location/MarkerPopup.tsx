'use client'

import clsx from 'clsx'
import Button from '../button'
import { arizonaImg, turnRightIcon } from '../../utils/images'
interface MarkerPopupProps {
  location: any
  navigate: NavigateFunction
  todayDateNumber: number
  handleCreateCart(): any
  handleDirection: any
  setPopUpId?: any
}

function addLeadingZero(number: number) {
  return number < 10 ? `0${number}` : `${number}`
}

const formatPhoneNumber = (phone: any) => {
  // Remove +1 and ensure the rest has 10 digits
  const cleaned = phone.replace('+1', '')

  // Format as (XXX) XXX-XXXX
  return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`
}

const MarkerPopup: React.FC<MarkerPopupProps> = ({
  location,
  todayDateNumber,
  handleCreateCart,
  handleDirection,
  setPopUpId,
}) => {
  const { locations, state } = location

  if (!location || !locations?.[0]?.hours) {
    return <p>Loading location data...</p>
  }
  const locationAvatar = location.locations[0].avatar
  const closingHour = locations[0]?.hours?.[todayDateNumber]?.finish?.hour || 0
  const closingMinute = locations[0]?.hours?.[todayDateNumber]?.finish?.minute || 0
  const formattedTime = closingHour >= 12 ? closingHour - 12 : closingHour || 'N/A'
  const period = closingHour >= 12 ? 'PM' : 'AM'
  return (
    <div className={clsx('rounded-[18px] mapPopCard', 'h-[150px] md:h-[200px]')}>
      <div className="flex flex-row gap-1">
        <div className="image-left">
          <img
            src={arizonaImg || 'fallback-image-url'}
            alt="Location Detail"
            className={clsx(
              '!h-[150px] md:!h-[200px]',
              '!object-cover',
              'rounded-tl-lg rounded-bl-lg',
              'popup-main-image',
            )}
          />
        </div>
        <div
          className={clsx(
            'w-[92px] md:w-[202px]',
            'flex-1',
            'p-10',
            'overflow-y-auto',
            'flex flex-col',
            'justify-between',
          )}
        >
          <h2
            className={clsx(
              'text-[8px] md:text-[10px] lg:text-[30px]',
              'text-[#696463]',
              'custom-marker-right-heading',
              'my-4',
            )}
          >
            {locations[0]?.name || 'Unknown City'}
          </h2>
          <div className="flex items-center gap-1 cursor-pointer my-4" onClick={handleDirection}>
            <p className={clsx('mapText', 'text-[8px] md:text-lg', 'text-[#696463]')}>
              {locations[0]?.address?.line1 ? locations[0]?.address?.line1 + ', ' : ''}
              {locations[0]?.address?.line2 ? locations[0]?.address?.line2 + ', ' : ''}
              {locations[0]?.address?.state
                ? locations[0]?.address?.state + ' ' + locations[0]?.address?.zip
                : ''}
            </p>
            <span>
              <img
                style={{ width: '20px', height: '20px', objectFit: 'contain' }}
                src={turnRightIcon}
              />
            </span>
          </div>

          {/* Phone Number */}
          <p
            className={clsx(
              'text-[8px] md:text-lg',
              'text-[#696463]',
              'my-4',
              'custom-marker-right-text',
            )}
          >
            {formatPhoneNumber(locations[0]?.phoneNumber) ||
              locations[0]?.phoneNumber ||
              'No phone number available'}
          </p>

          {/* Open Hours */}
          <p
            className={clsx(
              'text-[8px] md:text-lg',
              'text-[#A4A4A4]',
              'custom-marker-right-text',
              'my-4',
            )}
          >
            Open until {formattedTime}:{addLeadingZero(closingMinute)} {period}
          </p>
          <Button
            onClick={() => handleCreateCart(locations[0])}
            noHoverEffect
            className="w-full h-12 rounded-3xl border-none bg-[#C8918C] text-white hover:bg-[#C8918C] active:bg-[#C8918C]"
          >
            Select
          </Button>
        </div>
      </div>
    </div>
  )
}

export default MarkerPopup
