import { configureStore } from '@reduxjs/toolkit'
import { persistStore } from 'redux-persist'
import persistedReducer from '../reducers/rootReducer'

const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
  devTools: process.env.NODE_ENV !== 'production',
})

const persistor = persistStore(store)
export type RootState = ReturnType<typeof store.getState> // This extracts the correct state type

export default store
export { persistor }
