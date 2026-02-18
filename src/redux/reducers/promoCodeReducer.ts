import { createSlice } from '@reduxjs/toolkit'

import { PayloadAction } from '@reduxjs/toolkit'

interface PromoCodeState {
  promo_code: string | null
}

const initialState: PromoCodeState = {
  promo_code: '',
}

export const promoCodeSlice = createSlice({
  name: 'promo_code_slice',
  initialState,
  reducers: {
    setPromoCode: (state, action: PayloadAction<string>) => {
      state.promo_code = action.payload
    },
    removePromoCode: (state) => {
      state.promo_code = null
    },
  },
})

export const { removePromoCode, setPromoCode } = promoCodeSlice.actions
export default promoCodeSlice.reducer
