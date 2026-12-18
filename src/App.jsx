
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Customer Pages
import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Wishlist from "./pages/Wishlist";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Orders from "./pages/Orders";
import ForgotPassword from "./pages/ForgotPassword";
// Customer Route Protection
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";

// Admin Pages
import AdminLogin from "./admin/pages/AdminLogin";
import AdminDashboard from "./admin/pages/Dashboard";
import AdminProducts from "./admin/pages/Products";
import AdminUsers from "./admin/pages/Users";
import AdminOrders from "./admin/pages/Orders";
import AdminCategories from "./admin/pages/Categories";
import RecycleBin from "./admin/pages/RecycleBin";

// Admin Components
import AdminProtectedRoute from "./admin/components/AdminProtectedRoute";
import AdminLayout from "./admin/layouts/AdminLAyout";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ================= CUSTOMER ROUTES ================= */}

        <Route path="/" element={<Home />} />

        <Route path="/products" element={<Products />} />

        <Route
          path="/products/:id"
          element={<ProductDetails />}
        />

        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        <Route
  path="/forgot-password"
  element={<ForgotPassword />}
/>
        <Route
          path="/signup"
          element={
            <PublicRoute>
              <Signup />
            </PublicRoute>
          }
        />

        <Route
          path="/cart"
          element={
            <ProtectedRoute>
              <Cart />
            </ProtectedRoute>
          }
        />

        <Route
          path="/wishlist"
          element={
            <ProtectedRoute>
              <Wishlist />
            </ProtectedRoute>
          }
        />

        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          }
        />

        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <Orders />
            </ProtectedRoute>
          }
        />

        {/* ================= ADMIN ROUTES ================= */}

        {/* Admin Login */}
        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />

        {/* Admin Protected Layout */}
        <Route
          path="/admin"
          element={
            <AdminProtectedRoute>
              <AdminLayout />
            </AdminProtectedRoute>
          }
        >

          {/* Dashboard */}
          <Route
            index
            element={<AdminDashboard />}
          />

          {/* Products */}
          <Route
            path="products"
            element={<AdminProducts />}
          />

          {/* Users */}
          <Route
            path="users"
            element={<AdminUsers />}
          />

          {/* Orders */}
          <Route
            path="orders"
            element={<AdminOrders />}
          />

          {/* Categories */}
          <Route
            path="categories"
            element={<AdminCategories />}
          />

          {/* Recycle Bin */}
          <Route
            path="recycle-bin"
            element={<RecycleBin />}
          />

        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;


