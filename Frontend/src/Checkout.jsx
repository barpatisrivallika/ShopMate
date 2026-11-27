
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useCart } from "./context/CartContext";
import "./App.css";

function Checkout() {
  const navigate = useNavigate();

  const { cart, totalItems, totalPrice, clearCart } = useCart();

  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    if (loading) return;

    // Get JWT token
    const token = localStorage.getItem("shopmateToken");

    if (!token) {
      alert("Please login before placing an order.");
      navigate("/login");
      return;
    }

    const formData = new FormData(e.currentTarget);

    // Customer details
    const customer = {
      name: formData.get("fullName"),
      email: formData.get("email"),
      mobile: formData.get("mobile"),
      address: formData.get("address"),
      city: formData.get("city"),
      pincode: formData.get("pincode")
    };

    // Order details
    const orderData = {
      customer,
      items: cart.map((item) => ({
        id: item.id,
        quantity: item.quantity
      })),
      payment: formData.get("payment")
    };

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/orders",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(orderData)
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to place order."
        );
      }

      // Clear cart after successful order
      clearCart();

      // Navigate to success page
      navigate("/order-success", {
        state: {
          order: result.order
        }
      });

    } catch (error) {
      alert(
        error.message ||
        "Something went wrong while placing your order."
      );

    } finally {
      setLoading(false);
    }
  }

  // Empty cart
  if (cart.length === 0) {
    return (
      <div className="checkout-page">
        <h2>Your cart is empty!</h2>

        <Link to="/">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="checkout-page">

      <Link to="/cart" className="back-link">
        ← Back to Cart
      </Link>

      <h1>Checkout</h1>

      <div className="checkout-container">

        {/* Checkout Form */}
        <form
          onSubmit={handleSubmit}
          className="checkout-form"
        >

          <h2>Delivery Details</h2>

          <input
            type="text"
            name="fullName"
            placeholder="Full Name"
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            required
          />

          <input
            type="tel"
            name="mobile"
            placeholder="Mobile Number"
            pattern="[0-9]{10}"
            required
          />

          <textarea
            name="address"
            placeholder="Full Delivery Address"
            required
          />

          <input
            type="text"
            name="city"
            placeholder="City"
            required
          />

          <input
            type="text"
            name="pincode"
            placeholder="PIN Code"
            pattern="[0-9]{6}"
            required
          />

          <h2>Payment Method</h2>

          <label>
            <input
              type="radio"
              name="payment"
              value="Cash on Delivery"
              defaultChecked
            />

            Cash on Delivery
          </label>

          <label>
            <input
              type="radio"
              name="payment"
              value="Online Payment (Demo)"
            />

            Online Payment (Demo)
          </label>

          <button
            type="submit"
            className="checkout-button"
            disabled={loading}
          >
            {loading
              ? "Placing Order..."
              : "Place Order"}
          </button>

        </form>

        {/* Order Summary */}
        <div className="checkout-summary">

          <h2>Order Summary</h2>

          <p>
            Total Items: {totalItems}
          </p>

          <h3>
            Total Amount: ₹
            {totalPrice.toLocaleString("en-IN")}
          </h3>

        </div>

      </div>

    </div>
  );
}

export default Checkout;
