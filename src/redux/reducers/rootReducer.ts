import { combineReducers, AnyAction } from '@reduxjs/toolkit'
import { persistReducer } from 'redux-persist'
import storage from 'redux-persist/lib/storage'
import locationReducer from './locationReducer'
import servicereducer from './serviceReducer'
import serviceListReducer from './servicelistReducer'
import addonReducer from './addonReducer'
import cartReducer from './cartReducer' // Import the cartIdReducer
import promocodeReducer from './promoCodeReducer'

const persistConfig = {
  key: 'root',
  storage,
  // whitelist: ["location"],
}

const locationPersistConfig = {
  key: 'location',
  storage,
  // whitelist: ["location"],
}

const cartPersistConfig = {
  // Create a persist config for cartId
  key: 'cart',
  storage,
}

const serviceConfig = {
  key: 'service',
  storage,
}

const serviceListConfig = {
  key: 'serviceList',
  storage,
}

const addOnsConfig = {
  key: 'addOns',
  storage,
}

const promoCodeConfig = {
  key: 'promocode',
  storage,
}

const appReducer = combineReducers({
  location: persistReducer(locationPersistConfig, locationReducer),
  cart: persistReducer(cartPersistConfig, cartReducer), // Add cartId reducer with persistence
  service: persistReducer(serviceConfig, servicereducer),
  serviceList: persistReducer(serviceListConfig, serviceListReducer),
  addOns: persistReducer(addOnsConfig, addonReducer),
  promoCode: persistReducer(promoCodeConfig, promocodeReducer),
})

type AppState = ReturnType<typeof appReducer>

const rootReducer = (state: AppState | undefined, action: AnyAction) => {
  return appReducer(state, action)
}

const persistedReducer = persistReducer(persistConfig, rootReducer)

export default persistedReducer
