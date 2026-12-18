
import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

import { getProducts } from "../services/productService";
import {
  addToWishlistAsync,
  removeFromWishlistAsync,
} from "../redux/wishlistSlice";
import { addToCartAsync } from "../redux/cartSlice";

import "../styles/NewArrivals.css";

function NewArrivals() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const wishlistItems = useSelector(
    (state) => state.wishlist.items
  );

  const cartItems = useSelector(
    (state) => state.cart.items
  );

  const user = useSelector((state) => state.auth.user);

  // FETCH LATEST PRODUCTS FROM DATABASE
  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        setError(false);

        const products = await getProducts();

        setAllProducts(products);
      } catch (err) {
        console.error("Failed to fetch products:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, []);

  // ADD TO CART
  // ADD TO CART
const handleAddToCart = (product) => {
  if (!user) {
    navigate("/login");
    return;
  }

  const stock = Number(product.stock ?? 0);

  if (stock <= 0) {
    alert("Sorry, this product is Out of Stock!");
    return;
  }

  const alreadyInCart = cartItems.some(
    (item) => String(item.productId) === String(product.id)
  );

  if (alreadyInCart) {
    navigate("/cart");
    return;
  }

  dispatch(
    addToCartAsync({
      userId: user.id,
      product: {
        ...product,
        quantity: 1,
      },
    })
  );
};
  

  // WISHLIST
const handleWishlist = (product) => {
  if (!user) {
    navigate("/login");
    return;
  }

  const alreadyExists = wishlistItems.find(
    (item) =>
      String(item.productId) === String(product.id)
  );

  if (alreadyExists) {
    dispatch(removeFromWishlistAsync(alreadyExists.id));
  } else {
    dispatch(
      addToWishlistAsync({
        userId: user.id,
        product,
      })
    );
  }
};
  // SORT BY LATEST UPDATED DATE
  const newProducts = [...allProducts]
    .sort((a, b) => {
      const dateA = new Date(
        a.updatedAt || a.createdAt || 0
      ).getTime();

      const dateB = new Date(
        b.updatedAt || b.createdAt || 0
      ).getTime();

      return dateB - dateA;
    })
    .slice(0, 4);

  return (
    <section className="new-arrivals">
      <div className="section-header">
        <div>
          <span className="section-tag">JUST DROPPED</span>

          <h2>
            New Arrivals<span>.</span>
          </h2>

          <p>
            Fresh styles. New energy. Find your next favorite pair.
          </p>
        </div>

        <Link to="/products" className="view-all-btn">
          View All Products →
        </Link>
      </div>

      {loading && <p>Loading products...</p>}

      {error && <p>Unable to load products.</p>}

      {!loading && !error && (
        <div className="product-grid">
          {newProducts.map((product, index) => {
      const isWishlisted = wishlistItems.some(
  (item) => String(item.productId) === String(product.id)
);    
    const isInCart = cartItems.some(
  (item) => String(item.productId) === String(product.id)
);
          

            const isOutOfStock =
              Number(product.stock ?? 0) <= 0;

            return (
              <div className="product-card" key={product.id}>
                <div className="product-image">
                  <span className="product-tag">
                    {index === 0
                      ? "BEST SELLER"
                      : index === 1
                      ? "NEW"
                      : index === 2
                      ? "POPULAR"
                      : "SALE"}
                  </span>

                  {isOutOfStock && (
                    <span className="out-of-stock-badge">
                      Out of Stock
                    </span>
                  )}

                  <button
                    type="button"
                    className={`wishlist-btn ${
                      isWishlisted ? "wishlisted" : ""
                    }`}
                    onClick={() => handleWishlist(product)}
                    aria-label={
                      isWishlisted
                        ? "Remove from wishlist"
                        : "Add to wishlist"
                    }
                  >
                    {isWishlisted ? "♥" : "♡"}
                  </button>

                  <Link
                    to={`/products/${product.id}`}
                    className="product-image-link"
                  >
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="arrival-shoe-image"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                          e.currentTarget.nextSibling.style.display = "block";
                        }}
                      />
                    ) : null}

                    <span
                      className="shoe-placeholder"
                      style={{
                        display: product.image ? "none" : "block",
                      }}
                    >
                      👟
                    </span>
                  </Link>

                  <button
                    type="button"
                    className="quick-add-btn"
                    onClick={() => handleAddToCart(product)}
                    disabled={isOutOfStock}
                  >
                    {isOutOfStock
                      ? "Out of Stock"
                      : isInCart
                      ? "Go to Cart"
                      : "+ Add to Cart"}
                  </button>
                </div>

                <div className="product-info">
                  <p className="product-category">
                    {product.category}
                  </p>

                  <h3>{product.name}</h3>

                  <div className="product-rating">
                    <span>★</span> {product.rating}
                  </div>

                  <div className="product-price">
                    <strong>
                      ₹{Number(product.price).toLocaleString("en-IN")}
                    </strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default NewArrivals;
