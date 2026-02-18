'use client'

import React, { useState, useEffect } from 'react'
import './style.css' // Ensure styles are included
import { IoIosArrowBack, IoIosArrowForward } from 'react-icons/io'
import { format } from 'date-fns'
import { useDispatch } from 'react-redux'
import { setCartId } from '../../redux/reducers/cartReducer'

// Custom logic: A date is available only if it's in the list
const isAvailable = (date, includedDates) => includedDates.includes(date)

// Get week (Sunday - Saturday) for a given date in UTC
const getWeekDates = (date) => {
  const startOfWeek = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  )
  startOfWeek.setUTCDate(startOfWeek.getUTCDate() - startOfWeek.getUTCDay())

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startOfWeek)
    d.setUTCDate(startOfWeek.getUTCDate() + i)
    return d.toISOString().split('T')[0] // Format: YYYY-MM-DD (UTC)
  })
}

const WeekSelector = ({
  startDate,
  includedDates = [],
  setStartDate,
  setExpandDate,
  expandDate,
  onDateChange,
}: {
  startDate?: any
  includedDates?: any[]
  setStartDate?: any
  setExpandDate?: any
  expandDate?: any
  onDateChange?: any
} = {}) => {
  const dispatch = useDispatch()

  // Convert includedDates into "yyyy-MM-dd" format
  const formattedIncludedDates = includedDates.map((date) => format(new Date(date), 'yyyy-MM-dd'))

  // Find the first available date
  const firstAvailableDate = new Date(formattedIncludedDates[0] + 'T00:00:00Z')

  // Set initial state
  const [currentDate, setCurrentDate] = useState(firstAvailableDate)
  const [currentWeek, setCurrentWeek] = useState([])
  const [selectedDate, setSelectedDate] = useState(startDate)

  useEffect(() => {
    if (startDate) {
      const parsedDate = new Date(startDate) // Convert string to Date
      const formattedStartDate = format(parsedDate, 'yyyy-MM-dd')
      setSelectedDate(formattedStartDate)
      // Convert parsedDate to UTC
      const utcStartDate = new Date(
        Date.UTC(parsedDate.getFullYear(), parsedDate.getMonth(), parsedDate.getDate()),
      )

      setCurrentDate(utcStartDate)
    }
  }, [selectedDate, startDate])

  useEffect(() => {
    setCurrentWeek(getWeekDates(currentDate))
  }, [currentDate])

  // Week navigation (UTC)
  const handlePrevWeek = () => {
    const prevWeek = new Date(currentDate)
    prevWeek.setUTCDate(prevWeek.getUTCDate() - 7)

    if (prevWeek >= new Date(formattedIncludedDates[0] + 'T00:00:00Z')) {
      setCurrentDate(prevWeek)
    }
  }

  const handleNextWeek = () => {
    const nextWeek = new Date(currentDate)
    nextWeek.setUTCDate(nextWeek.getUTCDate() + 7)

    if (
      nextWeek <= new Date(formattedIncludedDates[formattedIncludedDates.length - 1] + 'T00:00:00Z')
    ) {
      setCurrentDate(nextWeek)
    }
  }

  // Handle date selection
  const handleDateClick = (date) => {
    if (isAvailable(date, formattedIncludedDates)) {
      dispatch(
        setCartId({
          bookedDate: date, // Store as UTC date
        }),
      )
      setSelectedDate(date)
      onDateChange()
    }
  }
  // // Extract start and end dates
  const startDates = new Date(currentWeek[0] + 'T00:00:00Z')
  const endDate = new Date(currentWeek[currentWeek.length - 1] + 'T00:00:00Z')

  // Format month-year
  const startMonthYear = startDates.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
  const endMonthYear = endDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

  // Check if the week spans two different months
  const monthYear =
    startMonthYear === endMonthYear ? startMonthYear : `${startMonthYear} - ${endMonthYear}`

  return (
    <div className="week-container">
      <h3 className="title-month">{monthYear}</h3>
      <div className="week-header">
        <button
          className="nav-btn"
          onClick={handlePrevWeek}
          disabled={
            new Date(currentWeek[0] + 'T00:00:00Z') <=
            new Date(formattedIncludedDates[0] + 'T00:00:00Z')
          }
        >
          <IoIosArrowBack />
        </button>

        <div className="week-days">
          {currentWeek.length > 0 &&
            ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day, i) => {
              const date = currentWeek[i]
              if (!date) return null
              const isDateAvailable = isAvailable(date, formattedIncludedDates)
              return (
                <div className="date-wrap" key={i}>
                  <span>{day}</span>

                  <strong
                    className={`day ${isDateAvailable ? 'active' : 'disabled'} ${
                      selectedDate === date ? 'selected' : ''
                    }`}
                    onClick={() => handleDateClick(date)}
                  >
                    {new Date(date).getUTCDate()}
                  </strong>
                </div>
              )
            })}
        </div>

        <button
          className="nav-btn"
          onClick={handleNextWeek}
          disabled={
            new Date(currentWeek[6] + 'T00:00:00Z') >=
            new Date(formattedIncludedDates[formattedIncludedDates.length - 1] + 'T00:00:00Z')
          }
        >
          <IoIosArrowForward />
        </button>
      </div>
    </div>
  )
}

export default WeekSelector
