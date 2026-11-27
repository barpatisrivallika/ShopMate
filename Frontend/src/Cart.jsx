
import { Link } from "react-router-dom";
import { useCart } from "./context/CartContext";
import "./App.css";

function Cart() {
  const {
    cart,
    removeFromCart,
    updateQuantity,
    clearCart,
    totalItems,
    totalPrice
  } = useCart();

  return (
    <div className="cart-page">

      <Link to="/" className="back-link">
        ← Continue Shopping
      </Link>

      <h1>Shopping Cart</h1>

      {cart.length === 0 ? (
        <div>
          <h2>Your cart is empty!</h2>
          <Link to="/">Start Shopping</Link>
        </div>
      ) : (
        <>
          <div className="cart-container">

            <div className="cart-products">

              {cart.map((item) => (
                <div className="cart-item" key={item.id}>

                  <div className="cart-product-image">
                    {item.emoji}
                  </div>

                  <div className="cart-product-info">

                    <h3>{item.name}</h3>

                    <p>
                      Price: ₹{item.price.toLocaleString("en-IN")}
                    </p>

                    <div className="quantity-controls">

                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                      >
                        −
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        onClick={() => updateQuantity(item.id, 1)}
                        disabled={
                          item.quantity >= (item.stock ?? Infinity)
                        }
                      >
                        +
                      </button>

                    </div>

                    <p>
                      Subtotal: ₹
                      {(item.price * item.quantity).toLocaleString("en-IN")}
                    </p>

                    <button
                      onClick={() => removeFromCart(item.id)}
                    >
                      Remove Item
                    </button>

                  </div>
                </div>
              ))}

            </div>

            <div className="cart-summary">

              <h2>Cart Summary</h2>

              <p>Total Items: {totalItems}</p>

              <h3>
                Total: ₹{totalPrice.toLocaleString("en-IN")}
              </h3>

              <Link to="/checkout">
                <button className="checkout-button">
                  Proceed to Checkout
                </button>
              </Link>

              <button onClick={clearCart}>
                Clear Entire Cart
              </button>

            </div>

          </div>
        </>
      )}

    </div>
  );
}

export default Cart;
