
import { Link } from 'react-router-dom'

function Home() {
  return (
    <div className="hf-home">

      {/* HERO SECTION */}
      <section className="hf-hero">
        <div className="hf-hero-content">
          <span className="hf-eyebrow">
            ✦ FRESHLY MADE, JUST LIKE HOME
          </span>

          <h1>
            Ghar Jaisa Khana,
            <span> Ab Har Din!</span>
          </h1>

          <p>
            Discover delicious homemade meals prepared
            with love by local home cooks. Fresh food,
            familiar flavours and the comfort of home
            delivered to your everyday life.
          </p>

          <div className="hf-hero-buttons">
            <Link to="/explore" className="hf-primary-btn">
              Explore Meals <span>→</span>
            </Link>

            <Link to="/about" className="hf-secondary-btn">
              Discover Our Story
            </Link>
          </div>

          <div className="hf-trust">
            <span>✓ Homemade Meals</span>
            <span>✓ Local Home Cooks</span>
            <span>✓ Everyday Comfort</span>
          </div>
        </div>

        <div className="hf-hero-visual">
          <div className="hf-image-frame">
            <img
              src="https://images.unsplash.com/photo-1547592180-85f173990554?w=1000"
              alt="Delicious homemade Indian meal"
            />
          </div>

          <div className="hf-floating-card">
            <span className="hf-food-icon">🍲</span>
            <div>
              <strong>Made with Love</strong>
              <small>Fresh homemade food</small>
            </div>
          </div>

          <div className="hf-image-label">
            GOOD FOOD. GOOD MOOD.
          </div>
        </div>
      </section>

      {/* HIGHLIGHTS */}
      <section className="hf-highlights">
        <div className="hf-section-heading">
          <span className="hf-eyebrow">WHY HOMEFEAST?</span>
          <h2>More Than Just a Meal</h2>
          <p>
            Bringing the warmth of homemade food
            closer to your everyday life.
          </p>
        </div>

        <div className="hf-highlight-grid">
          <div className="hf-highlight-card">
            <span>🥗</span>
            <h3>Fresh & Homemade</h3>
            <p>
              Explore meals prepared by home cooks
              with the comfort of home-style food.
            </p>
          </div>

          <div className="hf-highlight-card">
            <span>👩‍🍳</span>
            <h3>Support Home Cooks</h3>
            <p>
              Help talented local cooks showcase
              their cooking and reach customers.
            </p>
          </div>

          <div className="hf-highlight-card">
            <span>❤️</span>
            <h3>Made for Everyday</h3>
            <p>
              Find meal options that make everyday
              eating simple and enjoyable.
            </p>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="hf-how">
        <div className="hf-section-heading">
          <span className="hf-eyebrow">SIMPLE & EASY</span>
          <h2>Your Favourite Meal in 3 Steps</h2>
          <p>Discover homemade food without the hassle.</p>
        </div>

        <div className="hf-steps">
          <div className="hf-step">
            <div className="hf-step-number">01</div>
            <h3>Explore Meals</h3>
            <p>Browse homemade food and discover local cooks.</p>
          </div>

          <div className="hf-step">
            <div className="hf-step-number">02</div>
            <h3>Choose Your Meal</h3>
            <p>Find a meal that matches your taste and budget.</p>
          </div>

          <div className="hf-step">
            <div className="hf-step-number">03</div>
            <h3>Enjoy Your Food</h3>
            <p>Connect with home cooks and enjoy homemade meals.</p>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="hf-home-cta">
        <div>
          <span>YOUR NEXT FAVOURITE MEAL AWAITS</span>
          <h2>Bring the Taste of Home to Your Table.</h2>
          <p>Explore delicious homemade meals today.</p>
        </div>

        <Link to="/explore" className="hf-cta-btn">
          Explore Foods →
        </Link>
      </section>

    </div>
  )
}

export default Home
