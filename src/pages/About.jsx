
import { Link } from 'react-router-dom'

function About() {
  return (
    <div className="about-page">

      {/* About Hero */}
      <section className="about-hero">
        <p className="tagline">OUR STORY • OUR PURPOSE</p>

        <h1>
          Every Meal Has a Story.
          <span> Every Home Has a Taste.</span>
        </h1>

        <p>
          Because good food is not just about satisfying hunger.
          It is about comfort, care and the feeling of being home.
        </p>
      </section>

      {/* Brand Story */}
      <section className="brand-story">

        <div className="story-image">
  <img
    src="https://images.openai.com/static-rsc-4/aS4jACEEW_t56qAOoKN3A2Qg4ArODXbBlbmPodHmX-k4BwC0tpFWbSNvscG_r7rKpzL45LJ3nE5uXhDvg15XOBx5oJUBRufAuk8ZI6u1DBC99RTb1fubeSviusRZiXySUwnyL4rKqB9-TYxfywC6X_YQ3L1vwWwKYnL2hq7876J2-FvsuxYcLO2Q9UF1uhgU?purpose=fullsize"
    alt="Home cook preparing homemade food"
  />
</div>

        <div className="story-content">
          <p className="tagline">THE IDEA BEHIND HOMEFEAST</p>

          <h2>Somewhere Between Busy Days and Homemade Meals</h2>

          <p>
            Life gets busy. Students move away from home,
            professionals spend long hours at work and families
            often struggle to find time for everyday cooking.
          </p>

          <p>
            Yet, the comfort of a freshly prepared homemade meal
            is something everyone deserves.
          </p>

          <p>
            HomeFeast is built around this simple idea:
            connecting people who are looking for homemade food
            with local cooks who love preparing it.
          </p>
        </div>

      </section>

      {/* Our Purpose */}
      <section className="purpose-section">

        <div className="section-heading">
          <p className="tagline">WHAT DRIVES US</p>
          <h2>More Than a Food Platform</h2>
          <p>
            We want to create a meaningful connection between
            people, food and the homes behind every meal.
          </p>
        </div>

        <div className="purpose-grid">

          <div className="purpose-card">
            <span>01</span>
            <h3>For Food Lovers</h3>
            <p>
              Making it easier to discover homemade meals
              that fit everyday tastes, needs and budgets.
            </p>
          </div>

          <div className="purpose-card">
            <span>02</span>
            <h3>For Home Cooks</h3>
            <p>
              Giving local home cooks a digital space to
              showcase their food and reach potential customers.
            </p>
          </div>

          <div className="purpose-card">
            <span>03</span>
            <h3>For Local Communities</h3>
            <p>
              Encouraging local food connections and supporting
              small home-based food businesses.
            </p>
          </div>

        </div>

      </section>

      {/* Mission and Vision */}
      <section className="mission-vision">

        <div className="mission-box">
          <p className="tagline">OUR MISSION</p>
          <h2>Making Homemade Food More Accessible</h2>
          <p>
            To connect customers with local home cooks through
            a simple and convenient platform, while creating
            opportunities for home-based food businesses.
          </p>
        </div>

        <div className="vision-box">
          <p className="tagline">OUR VISION</p>
          <h2>A Community Connected Through Food</h2>
          <p>
            To build a trusted food community where homemade
            cooking gets the recognition it deserves and
            everyone can find the comfort of home-style meals.
          </p>
        </div>

      </section>

      {/* Closing CTA */}
      <section className="about-cta">
        <h2>Let's Bring the Taste of Home Closer.</h2>
        <p>
          Explore homemade meals or become a part of
          the HomeFeast cooking community.
        </p>

        <div className="hero-buttons">
          <Link to="/explore" className="primary-btn">
            Explore Meals →
          </Link>

          <Link to="/contact" className="secondary-btn">
            Connect With Us
          </Link>
        </div>
      </section>

    </div>
  )
}

export default About
