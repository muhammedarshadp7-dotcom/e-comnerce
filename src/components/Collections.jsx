
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import "../styles/Collections.css";

function Collections() {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/categories`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch categories");
        }

        const data = await response.json();
        setCollections(data);
      } catch (error) {
        console.error("Category fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const getDescription = (name) => {
    const descriptions = {
      Men: "Step up your game. Own your style.",
      Women: "Style that moves with you.",
      Unisex: "One style. Everyone.",
    };

    return descriptions[name] || `Explore our ${name} collection.`;
  };

  const getImage = (name) => {
    const images = {
      Men: "👟",
      Women: "👠",
      Unisex: "✨",
    };

    return images[name] || "👟";
  };

  if (loading) {
    return (
      <section className="collections" id="collections">
        <p>Loading collections...</p>
      </section>
    );
  }

  if (collections.length === 0) {
    return (
      <section className="collections" id="collections">
        <div className="collections-header">
          <span className="collections-tag">
            EXPLORE YOUR STYLE
          </span>

          <h2>
            Shop by Collection<span>.</span>
          </h2>

          <p>No collections available.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="collections" id="collections">
      <div className="collections-header">
        <span className="collections-tag">
          EXPLORE YOUR STYLE
        </span>

        <h2>
          Shop by Collection<span>.</span>
        </h2>

        <p>Find the perfect pair for every moment.</p>
      </div>

      <div className="collections-slider">
        <div className="collections-track">
          <div className="collections-slide-group">
            {collections.map((collection, index) => (
              <div
                className={`collection-card ${
                  ["running", "streetwear", "lifestyle"][index % 3]
                }`}
                key={collection.id}
              >
                <div className="collection-content">
                  <span className="collection-label">
                    SOLESTREET COLLECTION
                  </span>

                  <h3>{collection.name}</h3>

                  <p>{getDescription(collection.name)}</p>

                  <Link
                    to={`/products?category=${encodeURIComponent(
                      collection.name
                    )}`}
                    className="collection-btn"
                  >
                    Explore Now <span>→</span>
                  </Link>
                </div>

                <div className="collection-visual">
                  {getImage(collection.name)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Collections;
