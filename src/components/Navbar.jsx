
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { logout } from "../redux/authSlice";
import "../styles/Navbar.css";

function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [search, setSearch] = useState("");

  const cartItems = useSelector((state) => state.cart.items);
  const wishlistItems = useSelector((state) => state.wishlist.items);
  const user = useSelector((state) => state.auth.user);

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const wishlistCount = wishlistItems.length;

  const handleLogout = () => {
    dispatch(logout());
    alert("Logged out successfully!");
    navigate("/");
  };

  const handleSectionNavigation = (sectionId) => {
    navigate("/#" + sectionId);
  };

  const handleSearch = (e) => {
    e.preventDefault();

    if (search.trim()) {
      navigate(`/products?search=${encodeURIComponent(search.trim())}`);
      setSearch("");
    }
  };

  return (
    <nav className="navbar">
      <Link to="/#hero" className="nav-logo">
        <div className="logo-box">S</div>
        <h2>
          SoleStreet<span>.</span>
        </h2>
      </Link>

      <div className="nav-links">
        <button onClick={() => navigate("/#hero")}>Home</button>

        <Link to="/products?category=">All Products</Link>

        <button onClick={() => handleSectionNavigation("collections")}>
          Collections
        </button>

        <button onClick={() => handleSectionNavigation("new-arrivals")}>
          New Arrivals
        </button>

        <button onClick={() => handleSectionNavigation("contact")}>
          Contact
        </button>

        <button onClick={() => handleSectionNavigation("reviews")}>
          Reviews
        </button>
      </div>

      {/* Search */}
      <form className="nav-search" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search shoes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button type="submit">⌕</button>
      </form>

      <div className="nav-actions">
        {user && (
          <>
            <Link to="/wishlist" className="nav-icon wishlist-nav-icon">
              ♡
              {wishlistCount > 0 && (
                <span className="wishlist-count">{wishlistCount}</span>
              )}
            </Link>

            <Link to="/cart" className="nav-icon cart-icon">
              🛒
              {cartCount > 0 && (
                <span className="cart-count">{cartCount}</span>
              )}
            </Link>
          </>
        )}

        {user ? (
          <div className="user-menu">
            <Link to="/orders" className="orders-nav-link">
              My Orders
            </Link>

            <span className="user-name">Hi, {user.name}</span>

            <button className="login-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        ) : (
          <Link to="/login" className="login-btn">
            Sign In
          </Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
