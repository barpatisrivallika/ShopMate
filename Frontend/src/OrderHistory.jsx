
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./App.css";

function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    fetchOrders();
  }, []);

  async function fetchOrders() {
    try {
      const token = localStorage.getItem("shopmateToken");

      if (!token) {
        setError("Please login to view your orders.");
        return;
      }

      const response = await fetch(
        "http://localhost:5000/api/orders",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch orders.");
      }

      setOrders(Array.isArray(data) ? data : []);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function cancelOrder(orderId) {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(orderId);

      const token = localStorage.getItem("shopmateToken");

      const response = await fetch(
        `http://localhost:5000/api/orders/${orderId}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to cancel order.");
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.id === orderId ? data.order : order
        )
      );

      alert("Order cancelled successfully!");

    } catch (err) {
      alert(err.message);
    } finally {
      setCancellingId(null);
    }
  }

  if (loading) {
    return (
      <div className="cart-page">
        <h2>Loading your orders...</h2>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <Link to="/" className="back-link">
        ← Continue Shopping
      </Link>

      <h1>My Orders 📦</h1>

      {error ? (
        <div>
          <h2>{error}</h2>
          <button onClick={() => navigate("/login")}>
            Login Now
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div>
          <h2>No orders found!</h2>
          <p>You haven't placed any orders yet.</p>
          <Link to="/">Start Shopping</Link>
        </div>
      ) : (
        orders.map((order) => (
          <div className="cart-item" key={order._id || order.id}>
            <h2>Order #{order.id}</h2>

            <p>
              <strong>Date:</strong> {order.date}
            </p>

            <p>
              <strong>Customer:</strong> {order.customer?.name}
            </p>

            <p>
              <strong>Email:</strong> {order.customer?.email}
            </p>

            <p>
              <strong>Mobile:</strong> {order.customer?.mobile}
            </p>

            <p>
              <strong>Delivery Address:</strong>{" "}
              {order.customer?.address}, {order.customer?.city} -{" "}
              {order.customer?.pincode}
            </p>

            <p>
              <strong>Payment:</strong> {order.payment}
            </p>

            <h3>Ordered Products</h3>

            {order.items?.map((item, index) => (
              <p key={item.id || index}>
                {item.emoji} {item.name} × {item.quantity}
                {" — ₹"}
                {(item.price * item.quantity).toLocaleString("en-IN")}
              </p>
            ))}

            <h3>
              Total: ₹
              {Number(order.totalPrice || 0).toLocaleString("en-IN")}
            </h3>

            <p>
              <strong>Order Status:</strong>{" "}
              {order.status || "Order Placed"}
            </p>

            {["Order Placed", "Processing"].includes(order.status) && (
              <button
                onClick={() => cancelOrder(order.id)}
                disabled={cancellingId === order.id}
                className="checkout-button"
              >
                {cancellingId === order.id
                  ? "Cancelling..."
                  : "Cancel Order"}
              </button>
            )}
          </div>
        ))
      )}
    </div>
  );
}

export default OrderHistory;
