import { createSlice } from '@reduxjs/toolkit';
import { getCartFromStorage, saveCartToStorage, clearCartFromStorage } from '../../utils/cartStorage';

const initialState = {
  items: getCartFromStorage(),
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const { productId, name, price, image, size, quantity } = action.payload;
      
      const existingItem = state.items.find(
        item => item.productId === productId && item.size === size
      );

      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        state.items.push({
          productId,
          name,
          price,
          image,
          size,
          quantity
        });
      }

      saveCartToStorage(state.items);
    },
    updateCartItem: (state, action) => {
      const { productId, size, quantity } = action.payload;
      
      const item = state.items.find(
        item => item.productId === productId && item.size === size
      );

      if (item) {
        item.quantity = quantity;
      }

      saveCartToStorage(state.items);
    },
    removeFromCart: (state, action) => {
      const { productId, size } = action.payload;
      
      state.items = state.items.filter(
        item => !(item.productId === productId && item.size === size)
      );

      saveCartToStorage(state.items);
    },
    clearCart: (state) => {
      state.items = [];
      clearCartFromStorage();
    },
    setCart: (state, action) => {
      state.items = action.payload;
      saveCartToStorage(state.items);
    }
  },
});

export const { addToCart, updateCartItem, removeFromCart, clearCart, setCart } = cartSlice.actions;

// Selectors
export const selectCartItems = (state) => state.cart.items;
export const selectCartTotal = (state) => 
  state.cart.items.reduce((total, item) => total + (item.price * item.quantity), 0);
export const selectCartCount = (state) => 
  state.cart.items.reduce((count, item) => count + item.quantity, 0);

export default cartSlice.reducer;

