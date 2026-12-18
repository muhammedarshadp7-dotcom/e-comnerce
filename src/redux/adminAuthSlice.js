
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { loginAdmin } from "../services/adminService.js";

const getSavedAdmin = () => {
  try {
    const saved = localStorage.getItem("soleStreetAdmin");
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

// Admin login
export const adminLogin = createAsyncThunk(
  "adminAuth/login",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      return await loginAdmin(email, password);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const adminAuthSlice = createSlice({
  name: "adminAuth",

  initialState: {
    admin: getSavedAdmin(),
    isAuthenticated: !!getSavedAdmin(),
    loading: false,
    error: null,
  },

  reducers: {
    adminLogout: (state) => {
      state.admin = null;
      state.isAuthenticated = false;
      state.error = null;

      localStorage.removeItem("soleStreetAdmin");
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(adminLogin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(adminLogin.fulfilled, (state, action) => {
        state.loading = false;
        state.admin = action.payload;
        state.isAuthenticated = true;

        localStorage.setItem(
          "soleStreetAdmin",
          JSON.stringify(action.payload)
        );
      })
      .addCase(adminLogin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.isAuthenticated = false;
      });
  },
});

export const { adminLogout } = adminAuthSlice.actions;

export default adminAuthSlice.reducer;
