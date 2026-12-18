
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

import {
  getUserWishlist,
  addWishlistItem,
  deleteWishlistItem,
  clearUserWishlist,
} from "../services/wishlistService";

// FETCH WISHLIST
export const fetchWishlist = createAsyncThunk(
  "wishlist/fetchWishlist",
  async (userId, { rejectWithValue }) => {
    try {
      return await getUserWishlist(userId);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// ADD TO WISHLIST
export const addToWishlistAsync = createAsyncThunk(
  "wishlist/addToWishlist",
  async ({ userId, product }, { getState, rejectWithValue }) => {
    try {
      const items = getState().wishlist.items;

      const alreadyExists = items.find(
        (item) => String(item.productId) === String(product.id)
      );

      if (alreadyExists) {
        return alreadyExists;
      }

      const wishlistItem = {
        userId,
        productId: product.id,
        name: product.name,
        category: product.category,
        price: product.price,
        image: product.image,
        rating: product.rating,
      };

      return await addWishlistItem(wishlistItem);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// REMOVE FROM WISHLIST
export const removeFromWishlistAsync = createAsyncThunk(
  "wishlist/removeFromWishlist",
  async (id, { rejectWithValue }) => {
    try {
      await deleteWishlistItem(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// CLEAR WISHLIST
export const clearWishlistAsync = createAsyncThunk(
  "wishlist/clearWishlist",
  async (userId, { rejectWithValue }) => {
    try {
      await clearUserWishlist(userId);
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

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,

  reducers: {
    clearWishlist: (state) => {
      state.items = [];
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchWishlist.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(addToWishlistAsync.fulfilled, (state, action) => {
        const exists = state.items.some(
          (item) => item.id === action.payload.id
        );

        if (!exists) {
          state.items.push(action.payload);
        }
      })
      .addCase(removeFromWishlistAsync.fulfilled, (state, action) => {
        state.items = state.items.filter(
          (item) => item.id !== action.payload
        );
      })
      .addCase(clearWishlistAsync.fulfilled, (state) => {
        state.items = [];
      });
  },
});

export const { clearWishlist } = wishlistSlice.actions;

export default wishlistSlice.reducer;
