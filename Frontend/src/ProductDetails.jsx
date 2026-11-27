
import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { useCart } from "./context/CartContext";
import ProductReviews from "./ProductReviews";
import { products } from "./data/products";
import "./App.css";

function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProduct() {
      try {
        const response = await fetch(
          `http://localhost:5000/api/products/${id}`
        );

        if (!response.ok) {
          throw new Error("Product not found");
        }

        const data = await response.json();
        setProduct(data);
      } catch (err) {
        console.error("Product API Error:", err);

        const localProduct = products.find(
          (item) => String(item.id) === String(id)
        );

        if (localProduct) {
          setProduct(localProduct);
          setError("Showing saved product information.");
        } else {
          setProduct(null);
          setError("Product not found.");
        }
      } finally {
        setLoading(false);
      }
    }

    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="cart-page">
        <h2>Loading product details...</h2>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="cart-page">
        <h2>{error || "Product Not Found!"}</h2>
        <Link to="/">Back to Home</Link>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <Link to="/" className="back-link">
        ← Continue Shopping
      </Link>

      {error && <p>{error}</p>}

      <div className="product-details">
        <div className="product-image">
          {product.emoji || "🛍️"}
        </div>

        <div className="product-info">
          <p className="product-category">
            {product.category}
          </p>

          <h1>{product.name}</h1>
          <h3>⭐ {product.rating}</h3>

          <h2>
            ₹{Number(product.price).toLocaleString("en-IN")}
          </h2>

          <p>{product.description}</p>

          <p>
            {product.stock > 0
              ? `Available Stock: ${product.stock}`
              : "Out of Stock"}
          </p>

          <button
            onClick={() => addToCart(product)}
            disabled={product.stock <= 0}
          >
            {product.stock <= 0
              ? "Out of Stock"
              : "Add to Cart"}
          </button>

          <br /><br />

          <Link to="/cart">Go to Cart</Link>

          <br /><br />

          <Link to="/wishlist">
            ❤️ View Wishlist
          </Link>
        </div>
      </div>

      <ProductReviews productId={product.id} />
    </div>
  );
}

export default ProductDetails;
