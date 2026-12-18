
import { configureStore } from "@reduxjs/toolkit";

import cartReducer, {
  clearCart,
  fetchCart,
} from "./cartSlice";

import productReducer from "./productSlice";

import wishlistReducer, {
  clearWishlist,
  fetchWishlist,
} from "./wishlistSlice";

import authReducer from "./authSlice";
import ordersReducer from "./ordersSlice";
import adminAuthReducer from "./adminAuthSlice";

// Load saved data safely
const loadFromStorage = (key) => {
  try {
    const savedData = localStorage.getItem(key);
    return savedData ? JSON.parse(savedData) : null;
  } catch (error) {
    return null;
  }
};

// Get saved customer
const savedUser = loadFromStorage("user");

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    products: productReducer,
    wishlist: wishlistReducer,
    auth: authReducer,
    orders: ordersReducer,
    adminAuth: adminAuthReducer,
  },
});

// Track currently logged-in customer
let activeUserId = store.getState().auth.user?.id ?? null;

// Fetch customer data when already logged in
if (activeUserId !== null) {
  store.dispatch(fetchCart(activeUserId));
  store.dispatch(fetchWishlist(activeUserId));
}

// Listen to Redux changes
store.subscribe(() => {
  const state = store.getState();
  const nextUserId = state.auth.user?.id ?? null;

  // Detect login or logout
  if (String(nextUserId) !== String(activeUserId)) {
    activeUserId = nextUserId;

    if (nextUserId !== null) {
      // Fetch logged-in customer's data
      store.dispatch(fetchCart(nextUserId));
      store.dispatch(fetchWishlist(nextUserId));
    } else {
      // Clear customer data after logout
      store.dispatch(clearCart());
      store.dispatch(clearWishlist());
    }
  }
});
