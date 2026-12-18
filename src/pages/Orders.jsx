
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { fetchOrders } from "../redux/ordersSlice";

import "../styles/Orders.css";

function Orders() {
  const dispatch = useDispatch();

  const user = useSelector((state) => state.auth.user);
  const { orders, loading, error } = useSelector(
    (state) => state.orders
  );

  useEffect(() => {
    if (user?.id) {
      dispatch(fetchOrders(user.id));
    }
  }, [dispatch, user?.id]);

  return (
    <>
      <Navbar />

      <section className="orders-page">
        <div className="orders-heading">
          <h1>My Orders</h1>
          <p>Track and view your recent purchases.</p>
        </div>

        {loading && (
          <p className="orders-message">Loading orders...</p>
        )}

        {error && (
          <div className="orders-message">
            <p>{String(error)}</p>
            <button onClick={() => dispatch(fetchOrders(user.id))}>
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && orders.length === 0 && (
          <div className="orders-empty">
            <h2>No orders yet!</h2>
            <p>You haven't placed any orders.</p>
            <Link to="/products">Start Shopping</Link>
          </div>
        )}

        {!loading && !error && orders.length > 0 && (
          <div className="orders-list">
            {orders.map((order) => (
              <div className="order-card" key={order.id}>
                <div className="order-top">
                  <div>
                    <h3>Order #{order.id}</h3>
                    <p>
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </p>
                  </div>

                  <span className="order-status">
                    {order.status}
                  </span>
                </div>

                <div className="order-products">
                  {order.items?.map((item, index) => (
                    <div
                      className="order-product"
                      key={`${item.id}-${index}`}
                    >
                      <div className="order-shoe">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                          />
                        ) : (
                          <span>👟</span>
                        )}
                      </div>

                      <div>
                        <h4>{item.name}</h4>
                        <p>
                          Size: {item.selectedSize} | Quantity: {item.quantity}
                        </p>
                      </div>

                      <strong>
                        ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="order-bottom">
                  <span>Total Amount</span>
                  <strong>
                    ₹{order.total?.toLocaleString("en-IN")}
                  </strong>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <Footer />
    </>
  );
}

export default Orders;
