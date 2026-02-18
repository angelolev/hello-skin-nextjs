'use client'

import { useRouter } from 'next/navigation'
import { useBreakpointValue } from '@/hooks/useBreakpoint'
import { logoLetters } from '../utils/images'
import { useEffect, useState } from 'react'
const WelcomePage = () => {
  const router = useRouter()
  const [currentLetterIndex, setCurrentLetterIndex] = useState(0)
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      router.push('/booking')
    }, 2700)

    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentLetterIndex((prevIndex) =>
        prevIndex < logoLetters.length - 1 ? prevIndex + 1 : prevIndex,
      )
    }, 80)

    return () => clearInterval(interval)
  }, [])

  const largeImageHeight = useBreakpointValue({ base: '67px', md: '118px' })
  const smallImageHeight = useBreakpointValue({ base: '49px', md: '78px' })

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsReady(true)
    }, 50)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div>
      <div className="container mx-auto">
        <div className="welcome-container h-dvh flex items-center justify-center relative">
          <div className="relative flex items-end">
            {logoLetters.map((letter, index) => (
              <img
                key={index}
                src={letter}
                alt={`logo letter ${index + 1}`}
                style={{
                  height:
                    index === 0 || index === 2 || index === 3 || index === 5 || index === 6
                      ? largeImageHeight
                      : smallImageHeight,
                  display: index <= currentLetterIndex ? 'block' : 'none',
                }}
                className={index <= currentLetterIndex ? 'fade-in' : ''}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default WelcomePage
