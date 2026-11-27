
import { Link } from "react-router-dom";
import "./App.css";

function OrderSuccess() {
  return (
    <div className="order-success">
      <div className="success-icon">✓</div>

      <h1>Order Placed Successfully!</h1>

      <p>
        Thank you for shopping with ShopMate.
        Your order has been received.
      </p>

      <h3>Happy Shopping! 🛍️</h3>

      <Link to="/" className="shop-button">
        Continue Shopping
      </Link>
    </div>
  );
}

export default OrderSuccess;
