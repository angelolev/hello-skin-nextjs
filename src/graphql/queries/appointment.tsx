import { gql } from '@apollo/client'
export const GET_APPOINTMENT = gql`
  query Appointment($cartId: String!, $id: String!) {
    appointment(cartId: $cartId, id: $id) {
      calendarLinks {
        googleCalendar
        icsDownload
        microsoftOffice
        microsoftOutlook
        yahooCalendar
      }
      cancellable
      createdAt
      duration
      endAt
      startAt
      state
      appointmentServices {
        duration
        endAt
        price
        serviceId
        staffId
        staffRequested
        startAt
        startTimeOffset
        totalDuration
        staff {
          avatar
          bio
          displayName
          firstName
          id
          insertedAt
          lastName
          nickname
          updatedAt
        }
      }
      id
    }
  }
`
