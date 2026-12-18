
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

import {
  getOrders,
  createNewOrder,
} from "../services/orderService";

import {
  getProductById,
  updateProductStock,
} from "../services/productService";

// CREATE ORDER
export const createOrder = createAsyncThunk(
  "orders/createOrder",
  async (orderData, { rejectWithValue }) => {
    const updatedProducts = [];

    try {
      // Combine quantities for the same product
      const quantityMap = {};

      orderData.items.forEach((item) => {
        quantityMap[item.id] =
          (quantityMap[item.id] || 0) + Number(item.quantity);
      });

      // Check stock and update products
      for (const [id, quantity] of Object.entries(quantityMap)) {
        const product = await getProductById(id);

        const currentStock = Number(product.stock ?? 0);

        if (currentStock < quantity) {
          throw new Error(
            `${product.name}: Only ${currentStock} items available.`
          );
        }

        const newStock = currentStock - quantity;

        await updateProductStock(id, newStock);

        updatedProducts.push({
          id,
          stock: currentStock,
        });
      }

      // Create order after stock update
      const newOrder = await createNewOrder(orderData);

      return newOrder;

    } catch (error) {
      // Restore stock if order creation or stock update fails
      await Promise.allSettled(
        updatedProducts.map((product) =>
          updateProductStock(product.id, product.stock)
        )
      );

      return rejectWithValue(
        error.message || "Failed to place order"
      );
    }
  }
);

// FETCH USER ORDERS
export const fetchOrders = createAsyncThunk(
  "orders/fetchOrders",
  async (userId, { rejectWithValue }) => {
    try {
      return await getOrders(userId);
    } catch (error) {
      return rejectWithValue("Failed to fetch orders");
    }
  }
);

const ordersSlice = createSlice({
  name: "orders",

  initialState: {
    orders: [],
    loading: false,
    error: null,
  },

  reducers: {},

  extraReducers: (builder) => {
    builder
      // Create order
      .addCase(createOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.orders.unshift(action.payload);
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch orders
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default ordersSlice.reducer;
