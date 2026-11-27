
import { useState, useEffect } from "react";
import { Link, Routes, Route } from "react-router-dom";

import products from "./data/products";
import { useCart } from "./context/CartContext";

import Login from "./Login";
import Profile from "./Profile";
import ProductDetails from "./ProductDetails";
import Cart from "./Cart";
import Checkout from "./Checkout";
import OrderSuccess from "./OrderSuccess";
import OrderHistory from "./OrderHistory";
import Admin from "./Admin";
import Wishlist from "./Wishlist";

import "./App.css";

function HomePage() {
  const { totalItems, addToCart } = useCart();

  const [inventory, setInventory] = useState(
    () =>
      JSON.parse(localStorage.getItem("shopmateInventory") || "null") ||
      products
  );

  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("default");

  const [wishlist, setWishlist] = useState(() =>
    JSON.parse(localStorage.getItem("shopmateWishlist") || "[]")
  );

  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await fetch(
          "http://localhost:5000/api/products"
        );

        if (!response.ok) {
          throw new Error("Unable to fetch products");
        }

        const data = await response.json();

        setInventory(data);

        localStorage.setItem(
          "shopmateInventory",
          JSON.stringify(data)
        );

        setApiError("");
      } catch (error) {
        console.error("Backend connection error:", error);
        setApiError(
          "Backend connection failed. Showing saved products instead."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  const categories = [
    "All",
    "Electronics",
    "Fashion",
    "Accessories"
  ];

  function toggleWishlist(productId) {
    const updatedWishlist = wishlist.includes(productId)
      ? wishlist.filter((id) => id !== productId)
      : [...wishlist, productId];

    setWishlist(updatedWishlist);

    localStorage.setItem(
      "shopmateWishlist",
      JSON.stringify(updatedWishlist)
    );
  }

  const filteredProducts = inventory
    .filter((product) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesCategory =
        category === "All" ||
        product.category === category;

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sort === "low") return a.price - b.price;
      if (sort === "high") return b.price - a.price;
      return 0;
    });

  return (
    <div className="app">

      <header className="navbar">
        <h1 className="logo">
          ShopMate<span>.</span>
        </h1>

        <nav>
          <a href="#home">Home</a>
          <a href="#products">Products</a>
          <a href="#categories">Categories</a>
          <Link to="/orders">My Orders</Link>
          <Link to="/wishlist">
            ❤️ Wishlist ({wishlist.length})
          </Link>
          <Link to="/profile">👤 My Profile</Link>
          <Link to="/login">Login / Register</Link>
          <Link to="/admin">Admin</Link>
        </nav>

        <Link to="/cart" className="cart">
          🛒 Cart ({totalItems})
        </Link>
      </header>

      <section className="hero" id="home">
        <div>
          <p className="hero-label">WELCOME TO SHOPMATE</p>

          <h2>
            Discover Products
            <br />
            You Will Love.
          </h2>

          <p>
            Explore quality products at amazing prices.
            Your shopping journey starts here.
          </p>

          <a href="#products" className="shop-button">
            Explore Products →
          </a>
        </div>

        <div className="hero-emoji">🛍️</div>
      </section>

      <main className="main-content">

        <section id="categories">
          <h2>Shop by Category</h2>

          <div className="categories">
            {categories.map((item) => (
              <button
                key={item}
                className={
                  category === item
                    ? "category-button active"
                    : "category-button"
                }
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        <section className="products-section" id="products">

          <div className="section-heading">
            <div>
              <h2>Our Products</h2>
              <p>{filteredProducts.length} products found</p>
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="default">Sort by</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
            </select>
          </div>

          <div className="search-box">
            <input
              type="text"
              placeholder="Search for products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <span>🔍</span>
          </div>

          {loading && <p>Loading products...</p>}

          {apiError && (
            <p className="empty-message">{apiError}</p>
          )}

          <div className="product-grid">
            {!loading && filteredProducts.map((product) => (
              <div className="product-card" key={product.id}>

                <div className="product-image">
                  {product.emoji}
                </div>

                <div className="product-info">

                  <p className="product-category">
                    {product.category}
                  </p>

                  <h3>
                    <Link to={`/products/${product.id}`}>
                      {product.name}
                    </Link>
                  </h3>

                  <button
                    className="wishlist-button"
                    onClick={() => toggleWishlist(product.id)}
                  >
                    {wishlist.includes(product.id)
                      ? "❤️ Remove from Wishlist"
                      : "🤍 Add to Wishlist"}
                  </button>

                  <p className="rating">
                    ⭐ {product.rating}
                  </p>

                  <p>
                    {product.stock > 0
                      ? `Available: ${product.stock}`
                      : "Out of Stock"}
                  </p>

                  <div className="product-bottom">
                    <strong>
                      ₹{product.price.toLocaleString("en-IN")}
                    </strong>

                    <button
                      onClick={() => addToCart(product)}
                      disabled={product.stock === 0}
                    >
                      {product.stock === 0
                        ? "Out of Stock"
                        : "Add +"}
                    </button>
                  </div>

                </div>
              </div>
            ))}
          </div>

          {!loading && filteredProducts.length === 0 && (
            <p className="empty-message">
              No products found. Try another search.
            </p>
          )}

        </section>
      </main>

      <footer>
        <h2>ShopMate.</h2>
        <p>Your everyday shopping destination.</p>
        <p>© 2026 ShopMate. All rights reserved.</p>
      </footer>

    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/products/:id" element={<ProductDetails />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/order-success" element={<OrderSuccess />} />
      <Route path="/orders" element={<OrderHistory />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/wishlist" element={<Wishlist />} />
      <Route path="/login" element={<Login />} />
      <Route path="/profile" element={<Profile />} />
    </Routes>
  );
}

export default App;
