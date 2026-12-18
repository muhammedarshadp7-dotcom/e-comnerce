import "../styles/Reviews.css";

const reviews = [
  {
    id: 1,
    name: "Rahul M.",
    location: "Kochi, Kerala",
    rating: 5,
    review:
      "Amazing quality and very comfortable. The shoes look even better in real life. Definitely worth the price!",
    initials: "RM",
  },
  {
    id: 2,
    name: "Ananya S.",
    location: "Bengaluru, India",
    rating: 5,
    review:
      "I love the design and comfort. Delivery was quick and the overall shopping experience was excellent.",
    initials: "AS",
  },
  {
    id: 3,
    name: "Adil K.",
    location: "Malappuram, Kerala",
    rating: 4,
    review:
      "Great sneakers for everyday use. Stylish design, good finishing and very comfortable for long walks.",
    initials: "AK",
  },
];

function Reviews() {
  return (
    <section className="reviews">
      <div className="reviews-header">
        <span className="reviews-tag">CUSTOMER STORIES</span>
        <h2>What People Say<span>.</span></h2>
        <p>Real experiences from people who walk with SoleStreet.</p>
      </div>

      <div className="reviews-summary">
        <h3>4.8<span>/5</span></h3>
        <div className="summary-stars">★★★★★</div>
        <p>Based on customer feedback</p>
      </div>

      <div className="reviews-grid">
        {reviews.map((review) => (
          <div className="review-card" key={review.id}>
            <div className="review-stars">
              {"★".repeat(review.rating)}
              <span>{"★".repeat(5 - review.rating)}</span>
            </div>

            <p className="review-text">"{review.review}"</p>

            <div className="review-customer">
              <div className="customer-avatar">
                {review.initials}
              </div>

              <div>
                <h4>{review.name}</h4>
                <p>{review.location}</p>
              </div>

              <span className="verified">✓ Verified</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Reviews;