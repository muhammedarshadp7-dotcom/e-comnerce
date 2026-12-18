
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, Link, useNavigate } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { fetchProducts } from "../redux/productSlice";

import {
  addToWishlistAsync,
  removeFromWishlistAsync,
} from "../redux/wishlistSlice";

import "../styles/Products.css";

function Products() {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();

  const { allProducts, loading, error } = useSelector(
    (state) => state.products
  );

  const wishlistItems = useSelector(
    (state) => state.wishlist.items
  );

  const user = useSelector((state) => state.auth.user);

  const searchParams = new URLSearchParams(location.search);
  const searchQuery = searchParams.get("search") || "";
  const urlCategory = searchParams.get("category") || "";

  const [search, setSearch] = useState(searchQuery);
  const [category, setCategory] = useState(urlCategory);
  const [sort, setSort] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [categories, setCategories] = useState([]);

  const productsPerPage = 4;

  // SCROLL TO TOP
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, []);

  // FETCH PRODUCTS
  useEffect(() => {
    if (allProducts.length === 0) {
      dispatch(fetchProducts());
    }
  }, [dispatch, allProducts.length]);

  // UPDATE SEARCH AND CATEGORY FROM URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);

    setSearch(params.get("search") || "");
    setCategory(params.get("category") || "");
    setSort("");
    setCurrentPage(1);
  }, [location.search]);

  // WISHLIST HANDLER
  const handleWishlist = (product) => {
    if (!user) {
      navigate("/login");
      return;
    }

    const existingItem = wishlistItems.find(
      (item) =>
        String(item.productId) === String(product.id)
    );

    if (existingItem) {
      dispatch(
        removeFromWishlistAsync(existingItem.id)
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

  // FILTER PRODUCTS
  const filteredProducts = allProducts.filter((product) => {
    const matchesSearch = product.name
      ?.toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      !category || product.category === category;

    return matchesSearch && matchesCategory;
  });

  // FETCH CATEGORIES
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/categories`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch categories");
        }

        const data = await response.json();
        setCategories(data);
      } catch (err) {
        console.error("Category fetch error:", err);
      }
    };

    fetchCategories();
  }, []);

  // SORT PRODUCTS
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sort === "low") return a.price - b.price;
    if (sort === "high") return b.price - a.price;
    return 0;
  });

  // PAGINATION
  const totalPages = Math.ceil(
    sortedProducts.length / productsPerPage
  );

  const startIndex = (currentPage - 1) * productsPerPage;

  const currentProducts = sortedProducts.slice(
    startIndex,
    startIndex + productsPerPage
  );

  // SEARCH HANDLER
  const handleSearch = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  // CATEGORY HANDLER
  const handleCategory = (value) => {
    setCategory(value);
    setCurrentPage(1);
  };

  return (
    <>
      <Navbar />

      <section className="products-page">
        <div className="products-heading">
          <h1>Explore Sneakers</h1>
          <p>Find your perfect pair.</p>
        </div>

        <div className="products-toolbar">
          <input
            type="text"
            placeholder="Search sneakers..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
          />

          <select
            value={category}
            onChange={(e) => handleCategory(e.target.value)}
          >
            <option value="">All Categories</option>

            {categories.map((item) => (
              <option key={item.id} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="">Sort By</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
          </select>
        </div>

        {loading && <p>Loading products...</p>}

        {error && (
          <p className="no-products">{String(error)}</p>
        )}

        {!loading && !error && (
          <>
            <p className="products-count">
              {sortedProducts.length} products found
            </p>

            {currentProducts.length === 0 ? (
              <div className="no-products">
                No products found.
              </div>
            ) : (
              <div className="products-grid">
                {currentProducts.map((product) => {
                  const isWishlisted = wishlistItems.some(
                    (item) =>
                      String(item.productId) === String(product.id)
                  );

                  return (
                    <div
                      className="shop-product-card"
                      key={product.id}
                    >
                      <div className="shop-product-image">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                          />
                        ) : (
                          <span className="shop-shoe">👟</span>
                        )}

                        <button
                          type="button"
                          className={`shop-wishlist-btn ${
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

                        {Number(product.stock ?? 0) <= 0 && (
                          <span className="out-of-stock-badge">
                            Out of Stock
                          </span>
                        )}
                      </div>

                      <div className="shop-product-info">
                        <h3>{product.name}</h3>

                        <p className="shop-rating">
                          ⭐ {product.rating}
                        </p>

                        <div className="shop-product-bottom">
                          <strong>
                            ₹{Number(product.price).toLocaleString("en-IN")}
                          </strong>

                          <Link to={`/products/${product.id}`}>
                            View Details
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {totalPages > 1 && (
              <div className="pagination">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(currentPage - 1)}
                >
                  Previous
                </button>

                {Array.from({ length: totalPages }, (_, index) => (
                  <button
                    key={index}
                    className={
                      currentPage === index + 1 ? "active" : ""
                    }
                    onClick={() => setCurrentPage(index + 1)}
                  >
                    {index + 1}
                  </button>
                ))}

                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(currentPage + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </section>

      <Footer />
    </>
  );
}

export default Products;
