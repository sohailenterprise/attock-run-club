import { createSlice } from '@reduxjs/toolkit';

const loadInitial = () => {
  try {
    return JSON.parse(localStorage.getItem('arc_cart') || '[]');
  } catch {
    return [];
  }
};

const save = (items) => {
  try {
    localStorage.setItem('arc_cart', JSON.stringify(items));
  } catch {}
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: loadInitial(),
    isDrawerOpen: false,
    checkoutEventSlug: null,
    checkoutTickets: [],
    accessCode: '',
    discountPercent: 0,
  },
  reducers: {
    openDrawer: (state) => {
      state.isDrawerOpen = true;
    },
    closeDrawer: (state) => {
      state.isDrawerOpen = false;
    },
    addToCart: (state, action) => {
      const item = action.payload;
      const key = `${item.id}_${item.size || ''}_${item.color || ''}_${item.engraving || ''}`;
      const existing = state.items.find((i) => i.key === key);
      if (existing) {
        existing.qty += item.qty || 1;
      } else {
        state.items.push({ ...item, key, qty: item.qty || 1 });
      }
      save(state.items);
      state.isDrawerOpen = true;
    },
    updateCartQty: (state, action) => {
      const { key, qty } = action.payload;
      const target = state.items.find((i) => i.key === key);
      if (target) {
        target.qty = Math.max(1, qty);
        save(state.items);
      }
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter((i) => i.key !== action.payload);
      save(state.items);
    },
    clearCart: (state) => {
      state.items = [];
      save(state.items);
    },
    setRaceCheckout: (state, action) => {
      state.checkoutEventSlug = action.payload.eventSlug;
      state.checkoutTickets = action.payload.tickets;
      state.accessCode = action.payload.accessCode || '';
      state.discountPercent = action.payload.discountPercent || 0;
    },
    clearRaceCheckout: (state) => {
      state.checkoutEventSlug = null;
      state.checkoutTickets = [];
      state.accessCode = '';
      state.discountPercent = 0;
    },
  },
});

export const {
  openDrawer,
  closeDrawer,
  addToCart,
  updateCartQty,
  removeFromCart,
  clearCart,
  setRaceCheckout,
  clearRaceCheckout,
} = cartSlice.actions;

export default cartSlice.reducer;
