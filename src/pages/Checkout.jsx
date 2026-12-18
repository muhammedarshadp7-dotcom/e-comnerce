
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import { createOrder } from "../redux/ordersSlice";
import { clearCart } from "../redux/cartSlice";
import { getProductById } from "../services/productService";

import "../styles/Checkout.css";

function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const cartItems = useSelector((state) => state.cart.items);
  const user = useSelector((state) => state.auth.user);
  const { loading, error } = useSelector((state) => state.orders);

  const [checkingStock, setCheckingStock] = useState(false);

  const [formData, setFormData] = useState({
    fullName: user?.name || "",
    email: user?.email || "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
  });

  const subtotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const delivery = subtotal === 0 || subtotal >= 2000 ? 0 : 100;
  const total = subtotal + delivery;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (cartItems.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    if (!user) {
      navigate("/login");
      return;
    }

    setCheckingStock(true);

    try {
      // Combine quantities of the same product across sizes
      const quantityMap = {};

      cartItems.forEach((item) => {
        quantityMap[item.id] =
          (quantityMap[item.id] || 0) + Number(item.quantity);
      });

      // Check latest stock from JSON Server
      for (const [id, quantity] of Object.entries(quantityMap)) {
        const product = await getProductById(id);
        const availableStock = Number(product.stock ?? 0);

        if (availableStock <= 0) {
          alert(`${product.name} is Out of Stock. Please remove it from your cart.`);
          navigate("/cart");
          return;
        }

        if (quantity > availableStock) {
          alert(
            `${product.name}: Only ${availableStock} items are available. Please update your cart.`
          );
          navigate("/cart");
          return;
        }
      }

      const orderData = {
        userId: user.id,
        customer: formData,
        items: cartItems.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          image: item.image,
          selectedSize: item.selectedSize,
          quantity: item.quantity,
        })),
        subtotal,
        delivery,
        total,
        status: "Placed",
        createdAt: new Date().toISOString(),
      };

      // createOrder also checks and updates stock
      const result = await dispatch(createOrder(orderData));

      if (createOrder.fulfilled.match(result)) {
        dispatch(clearCart());

        // alert("Order placed successfully!");

        navigate("/orders");
      } else {
        alert(result.payload || "Unable to place order. Please try again.");
      }
    } catch (error) {
      alert(
        "Unable to check product stock. Please try again."
      );
    } finally {
      setCheckingStock(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <>
        <Navbar />

        <div className="checkout-empty">
          <h2>Your cart is empty</h2>
          <p>Add some shoes before proceeding to checkout.</p>
          <Link to="/products">Shop Now</Link>
        </div>

        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <section className="checkout-page">
        <div className="checkout-heading">
          <h1>Checkout</h1>
          <p>Complete your details to place your order.</p>
        </div>

        <div className="checkout-layout">
          {/* Delivery Form */}
          <div className="checkout-form-box">
            <h2>Delivery Information</h2>

            <form onSubmit={handleSubmit}>
              <div className="checkout-input">
                <label>Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className="checkout-input">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                />
              </div>

              <div className="checkout-input">
                <label>Phone Number</label>
                <input
    type="tel"
    name="phone"
    value={formData.phone}
    onChange={handleChange}
    placeholder="Enter 10 digit phone number"
    inputMode="numeric"
    maxLength={10}
    required
  />
              </div>

              <div className="checkout-input">
                <label>Delivery Address</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter your full address"
                  required
                />
              </div>

              <div className="checkout-row">
                <div className="checkout-input">
                  <label>City</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="City"
                    required
                  />
                </div>

                <div className="checkout-input">
                  <label>PIN Code</label>
                  <input
    type="text"
    name="pincode"
    value={formData.pincode}
    onChange={handleChange}
    placeholder="Enter 6 digit PIN code"
    inputMode="numeric"
    maxLength={6}
    required
  />
                </div>
              </div>

              {error && (
                <p className="checkout-error">
                  {String(error)}
                </p>
              )}

              <button
                type="submit"
                className="place-order-btn"
                disabled={loading || checkingStock}
              >
                {checkingStock
                  ? "Checking Stock..."
                  : loading
                  ? "Placing Order..."
                  : `Place Order — ₹${total.toLocaleString("en-IN")}`}
              </button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="checkout-summary">
            <h2>Your Order</h2>

            {cartItems.map((item) => (
              <div
                className="checkout-product"
                key={item.cartItemId || item.cartId}
              >
                <div>
                  <h4>{item.name}</h4>
                  <p>
                    Size: UK {item.selectedSize} | Qty: {item.quantity}
                  </p>
                </div>

                <span>
                  ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                </span>
              </div>
            ))}

            <div className="checkout-price-row">
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString("en-IN")}</span>
            </div>

            <div className="checkout-price-row">
              <span>Delivery</span>
              <span>{delivery === 0 ? "FREE" : `₹${delivery}`}</span>
            </div>

            <div className="checkout-total">
              <span>Total</span>
              <span>₹{total.toLocaleString("en-IN")}</span>
            </div>

            <p className="checkout-security">
              🔒 Your order details are secure.
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}

export default Checkout;
