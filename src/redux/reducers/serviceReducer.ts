import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'

interface ServiceItem {
  serviceName: string
  serviceId: string
  addonItems?: Array<{ id: string; name?: string; [key: string]: unknown }>
}

interface ServiceState {
  services: ServiceItem[]
}

const initialState: ServiceState = {
  services: [],
}

export const serviceSlice = createSlice({
  name: 'service_slice',
  initialState: initialState,
  reducers: {
    addService: (state, action: PayloadAction<ServiceItem>) => {
      state.services.push(action.payload)
    },
    removeService: (state, action: PayloadAction<string>) => {
      state.services = state.services.filter((service) => service.serviceId !== action.payload)
    },
    updateService: (
      state,
      action: PayloadAction<{
        serviceId: string
        updatedData: Partial<ServiceItem>
      }>,
    ) => {
      const service = state.services.find(
        (service) => service.serviceId === action.payload.serviceId,
      )
      if (service) {
        Object.assign(service, action.payload.updatedData)
      }
    },
  },
})

export const { addService, removeService, updateService } = serviceSlice.actions
export default serviceSlice.reducer
