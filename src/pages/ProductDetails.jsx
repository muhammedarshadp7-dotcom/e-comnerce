
import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import { fetchProducts } from "../redux/productSlice";
import { addToCartAsync } from "../redux/cartSlice";

import {
  addToWishlistAsync,
  removeFromWishlistAsync,
} from "../redux/wishlistSlice";

import "../styles/ProductDetails.css";

function ProductDetails() {
  const { id } = useParams();

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { products, loading, error } = useSelector(
    (state) => state.products
  );

  const user = useSelector((state) => state.auth.user);

  const cartItems = useSelector(
    (state) => state.cart.items
  );

  const wishlistItems = useSelector(
    (state) => state.wishlist.items
  );

  const [selectedSize, setSelectedSize] = useState(8);

  // FETCH PRODUCTS
  useEffect(() => {
    if (products.length === 0) {
      dispatch(fetchProducts());
    }
  }, [dispatch, products.length]);

  // FIND PRODUCT
  const product = products.find(
    (item) => String(item.id) === id
  );

  const stock = Number(product?.stock ?? 0);

  const isOutOfStock = stock <= 0;

  // CHECK WISHLIST
  const isWishlisted = wishlistItems.some(
    (item) =>
      String(item.productId) === String(product?.id)
  );

  // CHECK CART
  const existingCartItem = cartItems.find(
    (item) =>
      String(item.productId) === String(product?.id) &&
      String(item.selectedSize) === String(selectedSize)
  );

  const isInCart = Boolean(existingCartItem);

  // WISHLIST HANDLER
  const handleWishlist = () => {
    if (!user) {
      navigate("/login");
      return;
    }

    const existingWishlistItem = wishlistItems.find(
      (item) =>
        String(item.productId) === String(product.id)
    );

    if (existingWishlistItem) {
      dispatch(
        removeFromWishlistAsync(existingWishlistItem.id)
      );
    } else {
      dispatch(
        addToWishlistAsync({
          userId: user.id,
          product,
        })
      );
    }
  };

  // ADD TO CART HANDLER
  const handleAddToCart = () => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (isOutOfStock) {
      alert("Sorry, this product is out of stock!");
      return;
    }

    if (isInCart) {
      navigate("/cart");
      return;
    }

    dispatch(
      addToCartAsync({
        userId: user.id,
        product: {
          ...product,
          selectedSize,
          quantity: 1,
        },
      })
    );
  };

  // LOADING
  if (loading && !product) {
    return (
      <>
        <Navbar />
        <p className="product-loading">
          Loading product...
        </p>
        <Footer />
      </>
    );
  }

  // PRODUCT NOT FOUND
  if (error || (!loading && !product)) {
    return (
      <>
        <Navbar />

        <div className="product-not-found">
          <h2>Product not found</h2>

          <Link to="/products">
            Back to Products
          </Link>
        </div>

        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <section className="product-details">
        <div className="details-image">

          {!isOutOfStock && (
            <span className="details-badge">
              NEW ARRIVAL
            </span>
          )}

          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="details-product-image"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <span className="details-shoe">
              👟
            </span>
          )}

          <button
            type="button"
            className={`details-wishlist-btn ${
              isWishlisted ? "wishlisted" : ""
            }`}
            onClick={handleWishlist}
            aria-label={
              isWishlisted
                ? "Remove from wishlist"
                : "Add to wishlist"
            }
          >
            {isWishlisted ? "♥" : "♡"}
          </button>
        </div>

        <div className="details-content">

          <p className="details-category">
            {product.category}
          </p>

          <h1>{product.name}</h1>

          <p className="details-rating">
            <span>★★★★★</span> ({product.rating} / 5)
          </p>

          <h2>
            ₹{Number(product.price).toLocaleString("en-IN")}
          </h2>

          <p className="details-description">
            {product.description}
          </p>

          {/* STOCK STATUS */}
          <div className="stock-status">
            {isOutOfStock ? (
              <span className="out-stock">
                Out of Stock
              </span>
            ) : (
              <span className="in-stock">
                In Stock ({stock} available)
              </span>
            )}
          </div>

          {/* SIZE SELECTION */}
          <div className="size-section">
            <h3>Select Size</h3>

            <div className="size-options">
              {[6, 7, 8, 9, 10, 11].map((size) => (
                <button
                  type="button"
                  key={size}
                  className={
                    selectedSize === size ? "selected" : ""
                  }
                  onClick={() => setSelectedSize(size)}
                  disabled={isOutOfStock}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* ADD TO CART */}
          <button
            type="button"
            className="details-cart-btn"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
          >
            {isOutOfStock
              ? "Out of Stock"
              : isInCart
              ? "Go to Cart"
              : "Add to Cart"}
          </button>

          <div className="delivery-info">
            <p>
              🚚 Free delivery on orders above ₹2,000
            </p>

            <p>
              ↩ Easy returns within 7 days
            </p>
          </div>

        </div>
      </section>

      <Footer />
    </>
  );
}

export default ProductDetails;
