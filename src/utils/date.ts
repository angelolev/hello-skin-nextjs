export const getDayNumber = () => {
  const today = new Date()
  return today.getDay() // 0 (Sunday) to 6 (Saturday)
}

export const formatDate = (dateString: string): string => {
  // Convert the date string to a Date object
  const date = new Date(dateString)
  // Format date
  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })?.format(date)
  // Format time
  const formattedTime = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: 'numeric',
    hour12: true,
  })?.format(date)

  return `${formattedDate} at ${formattedTime}`
}

export const formatDateTime = (isoString: string): string => {
  const date = new Date(isoString)

  // Format the date as MM/DD/YY
  const formattedDate = new Intl.DateTimeFormat('en-US', {
    year: '2-digit',
    month: '2-digit',
    day: '2-digit',
  })?.format(date)

  // Format the time as h:mm A
  const formattedTime = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: 'numeric',
    hour12: true,
  }).format(date)

  return `${formattedDate}, ${formattedTime}`
}
export const getUTCDate = (date: string) => {
  if (!date) return null

  const parsedDate = new Date(date) // Convert string to Date object
  // Convert to UTC string and then create a new Date object in UTC
  const utcDate = new Date(
    parsedDate.getUTCFullYear(),
    parsedDate.getUTCMonth(),
    parsedDate.getUTCDate(),
    parsedDate.getUTCHours(),
    parsedDate.getUTCMinutes(),
    parsedDate.getUTCSeconds(),
  )

  return utcDate
}
export function separateDateAndTime(datetime: string) {
  const [date] = datetime.split('T')
  return { date }
}
// Function to extract time in "HH:MM AM/PM" format without creating a new Date object
export function extractTimeFromDate(datetime: string) {
  const [date, time] = datetime.split('T') // Split to get date and time
  let [hours, minutes] = time.split(':') // Split time into hours and minutes

  // Determine AM/PM
  const ampm = parseInt(hours) >= 12 ? 'PM' : 'AM'

  // Convert hours to 12-hour format and ensure it stays a string
  hours = parseInt(hours) % 12 || 12 // Convert to 12-hour format and handle 0 as 12 for 12 AM

  // Convert hours back to string if needed (for correct string concatenation)
  hours = String(hours)

  // Format time in "HH:MM AM/PM"
  return `${hours}:${minutes} ${ampm}`
}
export function convertTo12HourFormat(dateString: string) {
  const time24 = dateString.split('T')[1].split('-')[0]

  const [hour, minute, second] = time24.split(':').map(Number)
  const period = hour >= 12 ? 'PM' : 'AM'
  const hour12 = hour % 12 === 0 ? 12 : hour % 12 // Convert 0 or 12 to 12

  return `${hour12}:${minute.toString().padStart(2, '0')} ${period}`
}
export function formatDateTimeWithTimezone(dateString: string, timeZone: string) {
  const date = new Date(dateString)

  const options = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: timeZone, // Adds timezone abbreviation
  }

  return date.toLocaleString('en-US', options)
}

export function formatToUTCDate(isoString: string, timeZone: string) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: timeZone,
  }).format(Date.parse(isoString)) // Subtract 1 day in milliseconds
}

// Example usage
