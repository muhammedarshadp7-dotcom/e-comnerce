
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import {
  removeFromWishlistAsync,
} from "../redux/wishlistSlice";

import {
  addToCartAsync,
} from "../redux/cartSlice";

import { getProductById } from "../services/productService";

import "../styles/Wishlist.css";

function Wishlist() {
  const dispatch = useDispatch();

  const wishlistItems = useSelector(
    (state) => state.wishlist.items
  );

  const user = useSelector(
    (state) => state.auth.user
  );

  const cartItems = useSelector(
    (state) => state.cart.items
  );

  // MOVE TO CART
  const handleMoveToCart = async (wishlistItem) => {
    if (!user) {
      alert("Please login to move products to cart.");
      return;
    }

    try {
      // Fetch latest product details
      const product = await getProductById(
        wishlistItem.productId
      );

      const stock = Number(product.stock ?? 0);

      if (stock <= 0) {
        alert("Sorry, this product is out of stock!");
        return;
      }

      const selectedSize = 8;

      const alreadyInCart = cartItems.some(
        (item) =>
          String(item.productId) === String(product.id) &&
          String(item.selectedSize) === String(selectedSize)
      );

      if (alreadyInCart) {
        alert("This product is already in your cart!");
        return;
      }

      const result = await dispatch(
        addToCartAsync({
          userId: user.id,
          product: {
            ...product,
            selectedSize,
            quantity: 1,
          },
        })
      );

      if (addToCartAsync.fulfilled.match(result)) {
        // Remove using wishlist record ID
        dispatch(
          removeFromWishlistAsync(wishlistItem.id)
        );
      } else {
        alert("Unable to move product to cart. Please try again.");
      }
    } catch (error) {
      console.error("Move to cart error:", error);
      alert("Unable to fetch product details. Please try again.");
    }
  };

  // REMOVE FROM WISHLIST
  const handleRemove = (wishlistId) => {
    dispatch(removeFromWishlistAsync(wishlistId));
  };

  return (
    <>
      <Navbar />

      <section className="wishlist-page">
        <div className="wishlist-heading">
          <span>YOUR FAVOURITES</span>

          <h1>
            My Wishlist<span>.</span>
          </h1>

          <p>
            Your favourite styles, all in one place.
          </p>
        </div>

        {wishlistItems.length === 0 ? (
          <div className="wishlist-empty">
            <div className="empty-heart">♡</div>

            <h2>Your wishlist is empty</h2>

            <p>
              Save your favourite shoes and find them here.
            </p>

            <Link
              to="/products"
              className="wishlist-shop-btn"
            >
              Explore Products →
            </Link>
          </div>
        ) : (
          <div className="wishlist-grid">
            {wishlistItems.map((wishlistItem) => {
              return (
                <div
                  className="wishlist-card"
                  key={wishlistItem.id}
                >
                  <div className="wishlist-image">
                    {wishlistItem.image ? (
                      <img
                        src={wishlistItem.image}
                        alt={wishlistItem.name}
                        className="wishlist-product-image"
                      />
                    ) : (
                      <span>👟</span>
                    )}
                  </div>

                  <div className="wishlist-info">
                    <p>{wishlistItem.category}</p>

                    <h3>{wishlistItem.name}</h3>

                    <strong>
                      ₹{Number(wishlistItem.price).toLocaleString("en-IN")}
                    </strong>

                    <div className="wishlist-actions">
                      <Link
                        to={`/products/${wishlistItem.productId}`}
                      >
                        View Details
                      </Link>

                      <button
                        className="move-cart-btn"
                        onClick={() =>
                          handleMoveToCart(wishlistItem)
                        }
                      >
                        Move to Cart
                      </button>

                      <button
                        onClick={() =>
                          handleRemove(wishlistItem.id)
                        }
                      >
                        Remove ♥
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <Footer />
    </>
  );
}

export default Wishlist;
