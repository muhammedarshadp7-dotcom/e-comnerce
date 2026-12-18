
import { useNavigate } from "react-router-dom";

import "../styles/Hero.css";

function Hero() {
  const navigate = useNavigate();

  return (
    <section className="hero" id="hero">

      {/* Left Content */}
      <div className="hero-content">

        <span className="hero-tag">
          NEW COLLECTION 2026
        </span>

        <h1>
          Find Your
          <br />
          Perfect <span>Step.</span>
        </h1>

        <p className="hero-description">
          Discover the perfect blend of comfort, style
          and performance. Find sneakers that define
          your personality.
        </p>

        <div className="hero-buttons">
          <button
            className="shop-btn"
            onClick={() => navigate("/products")}
          >
            Shop Now <span>→</span>
          </button>

          <button
            className="explore-btn"
            onClick={() => navigate("/#collections")}
          >
            Explore Collection
          </button>
        </div>

        {/* Statistics */}
        <div className="hero-stats">

          <div className="stat-item">
            <h3>500+</h3>
            <p>Shoe Models</p>
          </div>

          <div className="stat-item">
            <h3>10K+</h3>
            <p>Happy Customers</p>
          </div>

          <div className="stat-item">
            <h3>50+</h3>
            <p>Top Brands</p>
          </div>

        </div>
      </div>

      {/* Right Image */}
      <div className="hero-image">

        <img
          src="/images/hero-shoe.png"
          alt="Premium SoleStreet sneaker"
          className="hero-shoe"
        />

        <div className="shoe-glow"></div>

        <div className="offer-card">
          <p>SOLESTREET EXCLUSIVE</p>
          <h2>WALK WITH <span>CONFIDENCE.</span></h2>
          <small>Style that speaks. Comfort that lasts.</small>
        </div>

        <div className="floating-text">
          <span>✦</span> WALK DIFFERENT
        </div>

      </div>

    </section>
  );
}

export default Hero;
