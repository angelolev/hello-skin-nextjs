import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { cardType } from '../../types'

const initialState: cardType = {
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
  serviceId: '',
  openModal: false,
  locationTz: '',
  consult: '',
  tixelName: '',
  tixelNameId: '',
  locationId: '',
  serviceDetailId: '',
  serviceDetailName: '',
  studio: '',
  appointmentId: '',
  phoneNumber: '',
  shouldScheduleFreeConsultation: false,
  selectedServices: [],
}

export const cartIdSlice = createSlice({
  name: 'cart_id_slice', // Changed the name here
  initialState: initialState,
  reducers: {
    setCartId: (state, action: PayloadAction<Partial<cardType>>) => {
      // Merge the payload into the current state
      return { ...state, ...action.payload }
    },
  },
})

export const { setCartId } = cartIdSlice.actions // Changed the constant name here
export default cartIdSlice.reducer // Changed the constant name here
