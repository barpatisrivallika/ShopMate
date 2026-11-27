
import { useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api";

function Admin() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const token = localStorage.getItem("shopmateToken");

  const savedUser = localStorage.getItem("shopmateCurrentUser");
  const user = savedUser ? JSON.parse(savedUser) : null;

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`
  };

  async function loadAdminData() {
    setLoading(true);
    setMessage("");

    try {
      const [productResponse, orderResponse] = await Promise.all([
        fetch(`${API_URL}/products`),
        fetch(`${API_URL}/orders`, {
          headers
        })
      ]);

      if (!productResponse.ok || !orderResponse.ok) {
        throw new Error("Unable to load admin data. Check your login.");
      }

      const productData = await productResponse.json();
      const orderData = await orderResponse.json();

      setProducts(
        Array.isArray(productData)
          ? productData
          : productData.products || []
      );

      setOrders(
        Array.isArray(orderData)
          ? orderData
          : orderData.orders || []
      );
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token && user?.role === "admin") {
      loadAdminData();
    } else {
      setLoading(false);
    }
  }, []);

  async function updateStock(id, change) {
    try {
      const response = await fetch(
        `${API_URL}/products/${id}/stock`,
        {
          method: "PATCH",
          headers,
          body: JSON.stringify({ change })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Stock update failed");
      }

      setMessage("Product stock updated successfully!");
      await loadAdminData();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function updateOrderStatus(id, status) {
    try {
      const response = await fetch(
        `${API_URL}/orders/${id}/status`,
        {
          method: "PATCH",
          headers,
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Order update failed");
      }

      setMessage("Order status updated successfully!");
      await loadAdminData();
    } catch (error) {
      setMessage(error.message);
    }
  }

  if (!token || !user) {
    return (
      <div className="admin-container">
        <h2>Login Required</h2>
        <p>Please log in to access the Admin Dashboard.</p>
      </div>
    );
  }

  if (user.role !== "admin") {
    return (
      <div className="admin-container">
        <h2>Access Denied</h2>
        <p>Your account does not have administrator permission.</p>
      </div>
    );
  }

  if (loading) {
    return <h2>Loading Admin Dashboard...</h2>;
  }

  const totalStock = products.reduce(
    (total, product) => total + Number(product.stock || 0),
    0
  );

  const totalRevenue = orders
    .filter((order) => order.status !== "Cancelled")
    .reduce(
      (total, order) => total + Number(order.totalPrice || 0),
      0
    );

  return (
    <div className="admin-container">
      <h1>ShopMate Admin Dashboard</h1>

      <p>Welcome, {user.name}!</p>

      {message && (
        <p className="admin-message">{message}</p>
      )}

      <button onClick={loadAdminData}>
        Refresh Dashboard
      </button>

      <div className="admin-stats">
        <div className="admin-stat-card">
          <h3>Total Products</h3>
          <h2>{products.length}</h2>
        </div>

        <div className="admin-stat-card">
          <h3>Total Orders</h3>
          <h2>{orders.length}</h2>
        </div>

        <div className="admin-stat-card">
          <h3>Total Stock</h3>
          <h2>{totalStock}</h2>
        </div>

        <div className="admin-stat-card">
          <h3>Order Revenue</h3>
          <h2>₹{totalRevenue.toLocaleString("en-IN")}</h2>
        </div>
      </div>

      <section className="admin-section">
        <h2>Product Inventory</h2>

        {products.length === 0 ? (
          <p>No products found.</p>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product._id || product.id}>
                    <td>
                      {product.emoji} {product.name}
                    </td>

                    <td>{product.category}</td>

                    <td>₹{product.price}</td>

                    <td>{product.stock}</td>

                    <td>
                      <button
                        onClick={() =>
                          updateStock(product.id, 1)
                        }
                      >
                        +
                      </button>

                      <button
                        onClick={() =>
                          updateStock(product.id, -1)
                        }
                        disabled={Number(product.stock) <= 0}
                      >
                        -
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="admin-section">
        <h2>Customer Orders</h2>

        {orders.length === 0 ? (
          <p>No orders available.</p>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Update Status</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <tr key={order._id || order.id}>
                    <td>{order.id}</td>

                    <td>
                      {order.customer?.name || "Customer"}
                      <br />
                      {order.customer?.email}
                    </td>

                    <td>
                      ₹{Number(order.totalPrice || 0).toLocaleString("en-IN")}
                    </td>

                    <td>{order.payment}</td>

                    <td>{order.status}</td>

                    <td>
                      <select
                        value={order.status || "Order Placed"}
                        onChange={(e) =>
                          updateOrderStatus(
                            order.id,
                            e.target.value
                          )
                        }
                      >
                        <option value="Order Placed">
                          Order Placed
                        </option>

                        <option value="Processing">
                          Processing
                        </option>

                        <option value="Shipped">
                          Shipped
                        </option>

                        <option value="Delivered">
                          Delivered
                        </option>

                        <option value="Cancelled">
                          Cancelled
                        </option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default Admin;
