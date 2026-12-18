
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getUsers, createUser } from "../services/userService";

// Get saved user safely
const getSavedUser = () => {
  try {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  } catch (error) {
    return null;
  }
};

// REGISTER USER
export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async (userData, { rejectWithValue }) => {
    try {
      const existingUsers = await getUsers({
        email: userData.email,
      });

      if (existingUsers.length > 0) {
        return rejectWithValue("Email already registered");
      }

      const response = await createUser({
        ...userData,
        blocked: false,
      });

      return {
        id: response.id,
        name: response.name,
        email: response.email,
      };
    } catch (error) {
      return rejectWithValue("Registration failed");
    }
  }
);

// LOGIN USER
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const users = await getUsers({ email,password});

      if (users.length === 0) {
        return rejectWithValue("Invalid email or password");
      }
    
     

      const user = users[0];

      // CHECK BLOCKED STATUS
      if (user.blocked === true) {
        return rejectWithValue(
          "Your account has been blocked by admin. Please contact support."
        );
      }

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        blocked: false,
      };
    } catch (error) {
      return rejectWithValue("Login failed");
    }
  }
);

const authSlice = createSlice({
  name: "auth",

  initialState: {
    user: getSavedUser(),
    loading: false,
    error: null,
  },

  reducers: {
    logout: (state) => {
      state.user = null;
      state.error = null;
      localStorage.removeItem("user");
    },

    clearAuthError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder
      // REGISTER
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(registerUser.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
      })

      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // LOGIN
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;

        localStorage.setItem(
          "user",
          JSON.stringify(action.payload)
        );
      })

      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { logout, clearAuthError } = authSlice.actions;

export default authSlice.reducer;
