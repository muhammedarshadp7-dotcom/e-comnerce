
import { useEffect, useState } from "react";
import "../styles/AdminPages.css";

const API_URL = "http://localhost:3000/orders";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);

  const statuses = [
    "Placed",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
  ];

  // FETCH ORDERS
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Failed to fetch orders");
      }

      const data = await response.json();

      setOrders(
        data.filter(
          (order) =>
            order &&
            order.id !== undefined &&
            order.customer &&
            Array.isArray(order.items)
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // SEARCH ORDERS
  const filteredOrders = orders.filter((order) => {
    const customerName =
      order.customer?.fullName?.toLowerCase() || "";

    const email =
      order.customer?.email?.toLowerCase() || "";

    const orderId = String(order.id);
    const searchText = search.toLowerCase();

    return (
      customerName.includes(searchText) ||
      email.includes(searchText) ||
      orderId.includes(searchText)
    );
  });

  // UPDATE STATUS
  const handleStatusChange = async (id, newStatus) => {
    try {
      setError("");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: newStatus,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update order status");
      }

      const updatedOrder = await response.json();

      setOrders((prev) =>
        prev.map((order) =>
          String(order.id) === String(id)
            ? updatedOrder
            : order
        )
      );

      if (String(selectedOrder?.id) === String(id)) {
        setSelectedOrder(updatedOrder);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
      ? "N/A"
      : parsedDate.toLocaleDateString("en-IN");
  };

  return (
    // Orders.jsx
<div className="admin-page admin-orders-page">
      <div className="admin-page-heading">
        <div>
          <h1>Orders Management</h1>
          <p>View and manage customer orders.</p>
        </div>
      </div>

      <div className="admin-product-toolbar">
        <input
          type="text"
          placeholder="Search order ID, customer or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <span>Total Orders: {orders.length}</span>
      </div>

      {error && <p className="admin-error">{error}</p>}

      {loading ? (
        <p>Loading orders...</p>
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Products</th>
                <th>Total</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.length > 0 ? (
                filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td>#{order.id}</td>

                    <td>
                      <strong>
                        {order.customer?.fullName || "Unknown"}
                      </strong>
                      <br />
                      <small>
                        {order.customer?.email || "N/A"}
                      </small>
                    </td>

                    <td>{order.items.length} item(s)</td>

                    <td>
                      ₹{Number(order.total || 0).toLocaleString("en-IN")}
                    </td>

                    <td>{formatDate(order.createdAt)}</td>

                    <td>
                      <select
                        className="admin-status-select"
                        value={
                          statuses.includes(order.status)
                            ? order.status
                            : "Placed"
                        }

                        //
                        onChange={(e) =>
                          handleStatusChange(
                            order.id,
                            e.target.value
                          )
                        }
                      >
                        {statuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td>
                      <div className="admin-action-buttons">
                        <button
                          className="admin-edit-btn"
                          onClick={() => setSelectedOrder(order)}
                        >
                          View
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="admin-empty">
                    No orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* ORDER DETAILS MODAL */}
      {selectedOrder && (
        <div className="admin-modal-overlay">
          <div className="admin-order-modal">
            <h2>Order Details</h2>

            <p>
              <strong>Order ID:</strong> #{selectedOrder.id}
            </p>

            <p>
              <strong>Customer:</strong>{" "}
              {selectedOrder.customer?.fullName}
            </p>

            <p>
              <strong>Email:</strong>{" "}
              {selectedOrder.customer?.email}
            </p>

            <p>
              <strong>Phone:</strong>{" "}
              {selectedOrder.customer?.phone || "N/A"}
            </p>

            <p>
              <strong>Address:</strong>{" "}
              {selectedOrder.customer?.address || "N/A"},{" "}
              {selectedOrder.customer?.city || ""}
            </p>

            <h3>Ordered Products</h3>

            {selectedOrder.items.map((item, index) => (
              <div
                className="admin-order-item"
                key={`${item.id}-${index}`}
              >
                {item.image?.startsWith("http") ? (
                  <img src={item.image} alt={item.name} />
                ) : (
                  <span>👟</span>
                )}

                <div>
                  <strong>{item.name}</strong>
                  <p>Quantity: {item.quantity || 1}</p>
                  <p>
                    Price: ₹
                    {Number(item.price || 0).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            ))}

            <h3>
              Total: ₹
              {Number(selectedOrder.total || 0).toLocaleString("en-IN")}
            </h3>

            <button
              className="admin-cancel-btn"
              onClick={() => setSelectedOrder(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Orders;
