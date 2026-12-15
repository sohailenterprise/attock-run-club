import { createSlice } from '@reduxjs/toolkit';

const apiKeySlice = createSlice({
  name: 'apiKey',
  initialState: {
    keyValue: localStorage.getItem('arc_api_key') || '',
  },
  reducers: {
    setApiKey: (state, action) => {
      const cleaned = String(action.payload || '').trim();
      state.keyValue = cleaned;
      if (cleaned) {
        localStorage.setItem('arc_api_key', cleaned);
      } else {
        localStorage.removeItem('arc_api_key');
      }
    },
  },
});

export const { setApiKey } = apiKeySlice.actions;
export default apiKeySlice.reducer;
