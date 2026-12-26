
import { Link } from 'react-router-dom'
import './Footer.css'

function Footer() {
  return (
    <footer className="hf-footer">

      <div className="footer-content">

        <div className="footer-brand">
          <h2>HomeFeast<span>.</span></h2>
          <p>
            Bringing the taste of homemade food
            closer to everyone. Discover local home
            cooks and enjoy the comfort of home.
          </p>
        </div>

        <div className="footer-links">
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <Link to="/explore">Explore Foods</Link>
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact Us</Link>
        </div>

        <div className="footer-contact">
          <h3>Get in Touch</h3>
          <p>Have questions or suggestions?</p>
          <a href="mailto:dangimuskan015@gmail.com">
            dangimuskan015@gmail.com
          </a>
        </div>

      </div>

      <div className="footer-bottom">
        <p>© 2026 HomeFeast. All Rights Reserved.</p>
        <p>Made with ❤️ for homemade food lovers.</p>
      </div>

    </footer>
  )
}

export default Footer
