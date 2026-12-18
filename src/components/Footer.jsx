import "../styles/Footer.css";

function Footer() {
  return (
    <footer className="footer">

      <div className="footer-main">

        {/* Brand */}
        <div className="footer-brand">
          <h2>SoleStreet<span>.</span></h2>

          <p>
            Step into comfort. Walk with confidence.
            Discover sneakers that match your style
            and personality.
          </p>

          <div className="social-links">
            <a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram</a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer">Facebook</a>
            <a href="https://youtube.com" target="_blank" rel="noreferrer">YouTube</a>
          </div>
        </div>

        {/* Quick Links */}
        <div className="footer-column">
          <h3>Quick Links</h3>
          <a href="/">Home</a>
          <a href="/products">Shop</a>
          <a href="/#new-arrivals">New Arrivals</a>
          <a href="/#collections">Collections</a>
        </div>

        {/* Support */}
        <div className="footer-column">
          <h3>Customer Support</h3>
          <a href="/contact">Contact Us</a>
          <a href="/shipping">Shipping Policy</a>
          <a href="/returns">Returns & Refunds</a>
          <a href="/faq">FAQs</a>
        </div>

        {/* Newsletter */}
        <div className="footer-newsletter">
          <h3>Stay In The Loop</h3>

          <p>
            Subscribe to get updates about new
            collections and exclusive offers.
          </p>

          <form className="newsletter-form">
            <input
              type="email"
              placeholder="Enter your email"
              aria-label="Email address"
            />

            <button type="button">→</button>
          </form>

          <small>Get the latest SoleStreet updates.</small>
        </div>

      </div>

      <div className="footer-bottom">
        <p>© 2026 SoleStreet. All rights reserved.</p>

        <div>
          <a href="/privacy">Privacy Policy</a>
          <a href="/terms">Terms & Conditions</a>
        </div>
      </div>

    </footer>
  );
}

export default Footer;