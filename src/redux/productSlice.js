
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getProducts } from "../services/productService";

export const fetchProducts = createAsyncThunk(
  "products/fetchProducts",
  async (filters = {}, { rejectWithValue }) => {
    try {
      return await getProducts(filters);
    } catch (error) {
      return rejectWithValue("Failed to fetch products");
    }
  }
);

const productSlice = createSlice({
  name: "products",

  initialState: {
    products: [],
    allProducts: [],
    loading: false,
    error: null,
  },

  reducers: {
    clearProductFilter: (state) => {
      state.products = state.allProducts;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;

        const filters = action.meta.arg || {};

        const isFiltered = Object.values(filters).some(
          (value) =>
            value !== undefined &&
            value !== null &&
            value !== ""
        );

        if (isFiltered) {
          state.products = action.payload;
        } else {
          state.products = action.payload;
          state.allProducts = action.payload;
        }
      })

      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearProductFilter } = productSlice.actions;

export default productSlice.reducer;
