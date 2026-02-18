'use client'

import React, { useState } from 'react'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { startOfWeek, addWeeks, format } from 'date-fns'

const WeekPicker = () => {
  const [selectedDate, setSelectedDate] = useState(new Date())

  // Format the selected week as desired (e.g., start of the week)
  const formatWeek = (date) => format(startOfWeek(date), 'MMM dd, yyyy')

  // Change the selected date to the start of the selected week
  const handleChange = (date) => {
    setSelectedDate(startOfWeek(date)) // Set the selected date to the start of the week
  }

  return (
    <div>
      <DatePicker
        selected={selectedDate}
        onChange={handleChange}
        showWeekNumbers
        dateFormat="yyyy/MM/dd"
        minDate={new Date()}
        maxDate={addWeeks(new Date(), 12)} // Limit the range of weeks displayed (12 weeks from now)
        renderCustomHeader={({ date, changeYear, changeMonth }) => (
          <div>
            <button onClick={() => changeMonth(date.getMonth() - 1)}>Prev</button>
            <span>{format(date, 'MMMM yyyy')}</span>
            <button onClick={() => changeMonth(date.getMonth() + 1)}>Next</button>
          </div>
        )}
        weekStart={0} // Sunday as the start of the week
      />
      <div>
        {/* Display the start of the selected week */}
        <p>Selected Week: {formatWeek(selectedDate)}</p>
      </div>
    </div>
  )
}

export default WeekPicker
