
import { useState } from "react";

function ProductReviews({ productId }) {
  const storageKey = `shopmateReviews_${productId}`;

  const [reviews, setReviews] = useState(() =>
    JSON.parse(localStorage.getItem(storageKey) || "[]")
  );

  const [name, setName] = useState("");
  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");

  function submitReview(e) {
    e.preventDefault();

    const newReview = {
      id: Date.now(),
      name,
      rating: Number(rating),
      comment,
      date: new Date().toLocaleDateString()
    };

    const updatedReviews = [...reviews, newReview];

    setReviews(updatedReviews);

    localStorage.setItem(
      storageKey,
      JSON.stringify(updatedReviews)
    );

    setName("");
    setRating("5");
    setComment("");
  }

  return (
    <div className="product-reviews">
      <h2>Customer Reviews ⭐</h2>

      <form onSubmit={submitReview}>
        <input
          type="text"
          placeholder="Your Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <select
          value={rating}
          onChange={(e) => setRating(e.target.value)}
        >
          <option value="5">⭐⭐⭐⭐⭐ - Excellent</option>
          <option value="4">⭐⭐⭐⭐ - Very Good</option>
          <option value="3">⭐⭐⭐ - Good</option>
          <option value="2">⭐⭐ - Average</option>
          <option value="1">⭐ - Poor</option>
        </select>

        <textarea
          placeholder="Write your review..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          required
        />

        <button type="submit">
          Submit Review
        </button>
      </form>

      <h3>All Reviews ({reviews.length})</h3>

      {reviews.length === 0 ? (
        <p>No reviews yet. Be the first to review!</p>
      ) : (
        reviews.map((review) => (
          <div className="cart-item" key={review.id}>
            <h4>{review.name}</h4>
            <p>{"⭐".repeat(review.rating)}</p>
            <p>{review.comment}</p>
            <small>{review.date}</small>
          </div>
        ))
      )}
    </div>
  );
}

export default ProductReviews;
