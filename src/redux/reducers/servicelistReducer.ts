import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface ServiceListItem {
  id: string
  serviceId?: string
  name?: string
  [key: string]: unknown
}

interface ServiceListState {
  services: ServiceListItem[]
}

const initialState: ServiceListState = {
  services: [],
}

export const serviceListSlice = createSlice({
  name: 'service_list_slice',
  initialState,
  reducers: {
    addServiceList: (state, action: PayloadAction<ServiceListItem>) => {
      if (!Array.isArray(state.services)) {
        state.services = []
      }
      state.services.push(action.payload)
    },
    removeServiceList: (state, action: PayloadAction<string>) => {
      if (Array.isArray(state.services)) {
        state.services = state.services.filter((service) => service.id !== action.payload)
      }
    },
    updateServiceList: (
      state,
      action: PayloadAction<{
        id: string
        updatedData: Partial<ServiceListItem>
      }>,
    ) => {
      if (Array.isArray(state.services)) {
        const service = state.services.find((service) => service.serviceId === action.payload.id)
        if (service) {
          Object.assign(service, action.payload.updatedData)
        }
      }
    },
    setState: (state, action: PayloadAction<Partial<ServiceListState>>) => {
      Object.assign(state, action.payload)
    },
    clearStateList: () => initialState,
  },
})

export const { addServiceList, removeServiceList, updateServiceList, clearStateList } =
  serviceListSlice.actions

export default serviceListSlice.reducer
