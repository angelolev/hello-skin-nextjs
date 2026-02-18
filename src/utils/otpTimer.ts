'use client'

import { useEffect, useState } from 'react'
export const useOtpTimer = (duration = 30, storageKey = 'timer_start_time') => {
  const getRemainingTime = () => {
    const startTime = localStorage.getItem(storageKey)
    if (!startTime) return duration

    const elapsedTime = Math.floor((Date.now() - Number(startTime)) / 1000)
    return Math.max(duration - elapsedTime, 0)
  }

  const [timeLeft, setTimeLeft] = useState(getRemainingTime)

  useEffect(() => {
    if (timeLeft === 0) {
      localStorage.removeItem(storageKey)
      return
    }

    if (!localStorage.getItem(storageKey)) {
      localStorage.setItem(storageKey, Date.now().toString())
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          localStorage.removeItem(storageKey)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [timeLeft])

  const resetTimer = () => {
    localStorage.setItem(storageKey, Date.now().toString())
    setTimeLeft(duration)
  }

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${minutes}:${secs.toString().padStart(2, '0')}`
  }

  return { timeLeft, resetTimer, formattedTime: formatTime(timeLeft) }
}
