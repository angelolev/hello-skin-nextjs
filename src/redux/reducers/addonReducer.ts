import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface AddOnItem {
  id: string
  name?: string
  price?: number
  [key: string]: unknown
}

interface AddOnState {
  addOns: AddOnItem[]
}

const initialState: AddOnState = {
  addOns: [],
}

export const addonsSlice = createSlice({
  name: 'addon_slice',
  initialState,
  reducers: {
    addAddons: (state, action: PayloadAction<AddOnItem>) => {
      if (!Array.isArray(state.addOns)) {
        state.addOns = []
      }
      state.addOns.push(action.payload)
    },
    removeAddons: (state, action: PayloadAction<string>) => {
      if (Array.isArray(state.addOns)) {
        state.addOns = state.addOns.filter((list) => list?.id !== action.payload)
      }
    },
    setState: (state, action: PayloadAction<Partial<AddOnState>>) => {
      Object.assign(state, action.payload)
    },
    clearStateList: () => initialState,
  },
})

export const { addAddons, removeAddons, clearStateList } = addonsSlice.actions

export default addonsSlice.reducer
