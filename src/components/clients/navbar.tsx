'use client'

import { useRouter, usePathname } from 'next/navigation'
import { useState, useEffect } from 'react'
import { mainLogoImage, rightArrowImage } from '../../utils/images'
import { useDispatch } from 'react-redux'
import { setCartId } from '../../redux/reducers/cartReducer'

const ClientNavbarComponent = () => {
  const router = useRouter()
  const pathname = usePathname()
  const dispatch = useDispatch()
  const [timeLeft, setTimeLeft] = useState(1216) // 20m:16s
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prevTime) => (prevTime > 0 ? prevTime - 1 : 0))
    }, 1000)

    return () => clearInterval(timer)
  }, [])
  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60
  const payload = {
    cartId: '',
    location: '',
    state: '',
    specialist: '',
    specialistId: '',
    bookedDate: '',
    bookedTime: '',
    isNewClient: false,
    latitude: '',
    longitude: '',
    locationTz: '',
    openModal: false,
  }
  const shouldShowBackButton = pathname !== '/v2-booked'

  return (
    <div className="sticky md:sticky w-full top-0 left-0 z-[100]">
      <div className="flex py-4 justify-center items-center bg-white relative">
        {shouldShowBackButton && (
          <button
            className="absolute left-0 top-1/2 -translate-y-1/2 bg-transparent border-none p-0 cursor-pointer hover:bg-transparent focus:outline-none focus:shadow-none active:bg-transparent"
            onClick={() => router.back()}
          >
            <img src={rightArrowImage} alt="Go back" className="h-[18px] md:h-6" />
          </button>
        )}

        <div
          className="relative hover:cursor-pointer"
          onClick={() => {
            dispatch(setCartId(payload))
            router.push('/')
          }}
        >
          <img src={mainLogoImage} alt="Hello Skin logo" />
        </div>
      </div>
    </div>
  )
}

export default ClientNavbarComponent
