
import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import {
  removeFromCartAsync,
  updateQuantityAsync,
} from "../redux/cartSlice";

import { getProductById } from "../services/productService";

import "../styles/Cart.css";

function Cart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const cartItems = useSelector((state) => state.cart.items);
  const cartLoading = useSelector((state) => state.cart.loading);

  const [stockData, setStockData] = useState({});
  const [stockLoading, setStockLoading] = useState(false);
  const [stockError, setStockError] = useState(false);

  // FETCH LATEST STOCK
  useEffect(() => {
    let isMounted = true;

    const fetchStock = async () => {
      if (cartItems.length === 0) {
        setStockData({});
        setStockError(false);
        return;
      }

      setStockLoading(true);
      setStockError(false);

      try {
        const uniqueIds = [
          ...new Set(
            cartItems.map((item) => String(item.productId))
          ),
        ];

        const products = await Promise.all(
          uniqueIds.map((id) => getProductById(id))
        );

        const stockMap = {};

        products.forEach((product) => {
          stockMap[String(product.id)] = {
            stock: Number(product.stock ?? 0),
          };
        });

        if (isMounted) {
          setStockData(stockMap);
        }
      } catch (error) {
        if (isMounted) {
          setStockError(true);
        }
      } finally {
        if (isMounted) {
          setStockLoading(false);
        }
      }
    };

    fetchStock();

    return () => {
      isMounted = false;
    };
  }, [cartItems]);

  // CHECK STOCK
  const hasStockIssue = cartItems.some((item) => {
    const productStock = stockData[String(item.productId)];

    if (!productStock) return true;

    return (
      productStock.stock <= 0 ||
      item.quantity > productStock.stock
    );
  });

  // PRICE CALCULATION
  const subtotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const delivery =
    subtotal === 0 || subtotal >= 2000 ? 0 : 100;

  const total = subtotal + delivery;

  // CHECKOUT
  const handleCheckout = () => {
    if (stockLoading || stockError || hasStockIssue) {
      alert("Please check the stock availability before checkout.");
      return;
    }

    navigate("/checkout");
  };

  // UPDATE QUANTITY
  const handleQuantityChange = (item, quantity) => {
    if (quantity < 1) return;

    dispatch(
      updateQuantityAsync({
        id: item.id,
        quantity,
      })
    );
  };

  // REMOVE ITEM
  const handleRemove = (item) => {
    dispatch(removeFromCartAsync(item.id));
  };

  if (cartLoading) {
    return (
      <>
        <Navbar />
        <section className="cart-page">
          <h2>Loading your cart...</h2>
        </section>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <section className="cart-page">
        <div className="cart-heading">
          <h1>Shopping Cart</h1>

          <p>
            You have{" "}
            {cartItems.reduce(
              (sum, item) => sum + item.quantity,
              0
            )}{" "}
            items in your cart
          </p>
        </div>

        {cartItems.length === 0 ? (
          <div className="empty-cart">
            <div className="empty-cart-icon">🛒</div>
            <h2>Your cart is empty</h2>
            <p>Looks like you haven't added anything yet.</p>

            <Link to="/products" className="continue-shopping">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-items">
              {cartItems.map((item) => {
                const productStock =
                  stockData[String(item.productId)];

                const isOutOfStock =
                  productStock && productStock.stock <= 0;

                const isStockInsufficient =
                  productStock &&
                  productStock.stock > 0 &&
                  item.quantity > productStock.stock;

                return (
                  <div className="cart-item" key={item.id}>
                    <div className="cart-item-image">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="cart-product-image"
                        />
                      ) : (
                        <span>👟</span>
                      )}
                    </div>

                    <div className="cart-item-info">
                      <span>{item.category}</span>
                      <h3>{item.name}</h3>
                      <p>Size: UK {item.selectedSize}</p>

                      <h4>
                        ₹{item.price.toLocaleString("en-IN")}
                      </h4>

                      {isOutOfStock ? (
                        <p className="cart-out-of-stock">
                          Out of Stock
                        </p>
                      ) : (
                        <>
                          <div className="cart-quantity">
                            <button
                              onClick={() =>
                                handleQuantityChange(
                                  item,
                                  item.quantity - 1
                                )
                              }
                              disabled={
                                item.quantity <= 1 ||
                                !productStock
                              }
                            >
                              -
                            </button>

                            <span>{item.quantity}</span>

                            <button
                              onClick={() =>
                                handleQuantityChange(
                                  item,
                                  item.quantity + 1
                                )
                              }
                              disabled={
                                !productStock ||
                                item.quantity >= productStock.stock
                              }
                            >
                              +
                            </button>
                          </div>

                          {isStockInsufficient && (
                            <p className="cart-stock-warning">
                              Only {productStock.stock} available.
                              Please reduce the quantity.
                            </p>
                          )}
                        </>
                      )}
                    </div>

                    <div className="cart-item-actions">
                      <h3>
                        ₹{(
                          item.price * item.quantity
                        ).toLocaleString("en-IN")}
                      </h3>

                      <button
                        className="remove-btn"
                        onClick={() => handleRemove(item)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}

              <Link to="/products" className="back-to-shop">
                ← Continue Shopping
              </Link>
            </div>

            <div className="cart-summary">
              <h2>Order Summary</h2>

              <div className="summary-row">
                <span>Subtotal</span>
                <span>
                  ₹{subtotal.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="summary-row">
                <span>Delivery</span>
                <span>
                  {delivery === 0 ? "FREE" : `₹${delivery}`}
                </span>
              </div>

              <div className="summary-total">
                <span>Total</span>
                <span>
                  ₹{total.toLocaleString("en-IN")}
                </span>
              </div>

              {stockLoading && (
                <p className="cart-stock-warning">
                  Checking stock availability...
                </p>
              )}

              {stockError && (
                <p className="cart-stock-warning">
                  Unable to check stock. Please refresh the page.
                </p>
              )}

              {!stockLoading &&
                !stockError &&
                hasStockIssue && (
                  <p className="cart-stock-warning">
                    Please remove unavailable products or reduce
                    the quantity before checkout.
                  </p>
                )}

              <button
                className="checkout-btn"
                onClick={handleCheckout}
                disabled={
                  stockLoading || stockError || hasStockIssue
                }
              >
                Proceed to Checkout
              </button>

              <p className="secure-text">
                🔒 Secure checkout
              </p>
            </div>
          </div>
        )}
      </section>

      <Footer />
    </>
  );
}

export default Cart;
