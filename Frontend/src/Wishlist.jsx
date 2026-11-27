
import { useState } from "react";
import { Link } from "react-router-dom";
import products from "./data/products";
import "./App.css";

function Wishlist() {
  const [wishlist, setWishlist] = useState(() =>
    JSON.parse(localStorage.getItem("shopmateWishlist") || "[]")
  );

  function removeFromWishlist(productId) {
    const updatedWishlist = wishlist.filter(
      (id) => id !== productId
    );

    setWishlist(updatedWishlist);

    localStorage.setItem(
      "shopmateWishlist",
      JSON.stringify(updatedWishlist)
    );
  }

  const inventory =
    JSON.parse(localStorage.getItem("shopmateInventory") || "null") ||
    products;

  const wishlistProducts = inventory.filter((product) =>
    wishlist.includes(product.id)
  );

  return (
    <div className="cart-page">

      <Link to="/" className="back-link">
        ← Continue Shopping
      </Link>

      <h1>My Wishlist ❤️</h1>

      {wishlistProducts.length === 0 ? (
        <h3>Your wishlist is empty!</h3>
      ) : (
        <div className="product-grid">

          {wishlistProducts.map((product) => (
            <div className="product-card" key={product.id}>

              <div className="product-image">
                {product.emoji}
              </div>

              <div className="product-info">

                <h3>{product.name}</h3>

                <p>
                  ₹{product.price.toLocaleString("en-IN")}
                </p>

                <Link to={`/products/${product.id}`}>
                  View Product
                </Link>

                <button
                  onClick={() => removeFromWishlist(product.id)}
                >
                  Remove ❤️
                </button>

              </div>
            </div>
          ))}

        </div>
      )}

    </div>
  );
}

export default Wishlist;
