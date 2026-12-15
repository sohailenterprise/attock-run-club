import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import cartReducer from './cartSlice';
import apiKeyReducer from './apiKeySlice';
import uiReducer from './uiSlice';

export const store = createStore();

function createStore() {
  return configureStore({
    reducer: {
      auth: authReducer,
      cart: cartReducer,
      apiKey: apiKeyReducer,
      ui: uiReducer,
    },
  });
}

export default store;
