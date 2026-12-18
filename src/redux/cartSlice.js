
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

import {
  getUserCart,
  addCartItem,
  updateCartItem,
  deleteCartItem,
  clearUserCart,
} from "../services/cartService";

// FETCH CART
export const fetchCart = createAsyncThunk(
  "cart/fetchCart",
  async (userId, { rejectWithValue }) => {
    try {
      return await getUserCart(userId);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// ADD TO CART
export const addToCartAsync = createAsyncThunk(
  "cart/addToCart",
  async ({ userId, product }, { getState, rejectWithValue }) => {
    try {
      const items = getState().cart.items;

      const cartItemId = `${product.id}-${product.selectedSize}`;

      const existingItem = items.find(
        (item) => item.cartItemId === cartItemId
      );

      // Already exists: update quantity
      if (existingItem) {
        return await updateCartItem(existingItem.id, {
          quantity: existingItem.quantity + product.quantity,
        });
      }

      // Create a new cart record
      const newCartItem = {
        userId,
        productId: product.id,
        cartItemId,
        name: product.name,
        category: product.category,
        price: product.price,
        image: product.image,
        selectedSize: product.selectedSize,
        quantity: product.quantity,
      };

      return await addCartItem(newCartItem);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// UPDATE QUANTITY
export const updateQuantityAsync = createAsyncThunk(
  "cart/updateQuantity",
  async ({ id, quantity }, { rejectWithValue }) => {
    try {
      return await updateCartItem(id, { quantity });
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// REMOVE FROM CART
export const removeFromCartAsync = createAsyncThunk(
  "cart/removeFromCart",
  async (id, { rejectWithValue }) => {
    try {
      await deleteCartItem(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// CLEAR CART
export const clearCartAsync = createAsyncThunk(
  "cart/clearCart",
  async (userId, { rejectWithValue }) => {
    try {
      await clearUserCart(userId);
      return true;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  items: [],
  loading: false,
  error: null,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,

  reducers: {
    clearCart: (state) => {
      state.items = [];
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // FETCH CART
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ADD TO CART
      .addCase(addToCartAsync.fulfilled, (state, action) => {
        const existingIndex = state.items.findIndex(
          (item) => item.id === action.payload.id
        );

        if (existingIndex !== -1) {
          state.items[existingIndex] = action.payload;
        } else {
          state.items.push(action.payload);
        }
      })

      // UPDATE QUANTITY
      .addCase(updateQuantityAsync.fulfilled, (state, action) => {
        const index = state.items.findIndex(
          (item) => item.id === action.payload.id
        );

        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })

      // REMOVE FROM CART
      .addCase(removeFromCartAsync.fulfilled, (state, action) => {
        state.items = state.items.filter(
          (item) => item.id !== action.payload
        );
      })

      // CLEAR CART
      .addCase(clearCartAsync.fulfilled, (state) => {
        state.items = [];
      });
  },
});

export const { clearCart } = cartSlice.actions;

export default cartSlice.reducer;
