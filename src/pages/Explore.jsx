
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase'

function Explore() {
  const [selectedCategory, setSelectedCategory] = useState('All Meals')
  const [searchTerm, setSearchTerm] = useState('')
  const [meals, setMeals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const categories = [
    'All Meals',
    'Veg',
    'Non-Veg',
    'Healthy',
    'Breakfast',
    'Lunch',
    'Dinner',
    'South Indian',
    'Punjabi'
  ]

  useEffect(() => {
    const fetchMeals = async () => {
      setLoading(true)
      setError('')

      const [demoResult, cookResult] = await Promise.all([
        supabase
          .from('demo_meals')
          .select(`
            id,
            meal_name,
            description,
            category,
            food_type,
            price,
            image_url,
            demo_cooks!inner (
              kitchen_name,
              city,
              is_active
            )
          `)
          .eq('is_available', true)
          .eq('demo_cooks.is_active', true),

        supabase
          .from('cook_meals')
          .select(`
            id,
            cook_id,
            meal_name,
            description,
            category,
            price,
            image_url,
            cook_profiles!inner (
              full_name,
              kitchen_name,
              city,
              status
            )
          `)
          .eq('is_available', true)
          .eq('cook_profiles.status', 'Approved')
      ])

      if (demoResult.error || cookResult.error) {
        console.error('Demo meals error:', demoResult.error?.message)
        console.error('Cook meals error:', cookResult.error?.message)

        setError('Unable to load meals. Please try again.')
        setLoading(false)
        return
      }

      const demoMeals = (demoResult.data || []).map((meal) => {
        const kitchen = Array.isArray(meal.demo_cooks)
          ? meal.demo_cooks[0]
          : meal.demo_cooks

        return {
          id: `demo-${meal.id}`,
          name: meal.meal_name,
          description: meal.description || 'Fresh homemade food prepared with care.',
          price: Number(meal.price),
          image: meal.image_url,
          categories: [meal.category, meal.food_type].filter(Boolean),
          foodType: meal.food_type || 'Homemade',
          cook: kitchen?.kitchen_name || 'Home Kitchen',
          city: kitchen?.city || '',
          isDemo: true
        }
      })

      const liveMeals = (cookResult.data || []).map((meal) => {
        const kitchen = Array.isArray(meal.cook_profiles)
          ? meal.cook_profiles[0]
          : meal.cook_profiles

        return {
          id: `cook-${meal.id}`,
          name: meal.meal_name,
          description: meal.description || 'Fresh homemade food prepared with care.',
          price: Number(meal.price),
          image: meal.image_url,
          categories: [meal.category].filter(Boolean),
          foodType: 'Homemade',
          cook: kitchen?.kitchen_name || kitchen?.full_name || 'Home Kitchen',
          city: kitchen?.city || '',
          cookId: meal.cook_id,
          isDemo: false
        }
      })

      setMeals([...demoMeals, ...liveMeals])
      setLoading(false)
    }

    fetchMeals()
  }, [])

  const filteredMeals = meals.filter((meal) => {
    const matchesCategory =
      selectedCategory === 'All Meals' ||
      meal.categories.some(
        (category) =>
          String(category).toLowerCase() === selectedCategory.toLowerCase()
      )

    const search = searchTerm.trim().toLowerCase()

    const matchesSearch =
      !search ||
      meal.name.toLowerCase().includes(search) ||
      meal.cook.toLowerCase().includes(search) ||
      meal.description.toLowerCase().includes(search) ||
      meal.city.toLowerCase().includes(search)

    return matchesCategory && matchesSearch
  })

  return (
    <section className="explore-section" id="explore">

      <div className="explore-inner">

        {/* PAGE INTRO */}

        <div className="section-heading">

          <span className="explore-eyebrow">
            DISCOVER HOMEFEAST
          </span>

          <h1>
            Explore Homemade <span>Meals</span>
          </h1>

          <p>
            Good food, made with love. Discover fresh homemade
            meals prepared by talented home cooks.
          </p>

          <div className="demo-notice">
            <span>ℹ</span>
            Demo kitchens are sample listings. Real home cooks
            appear here after approval.
          </div>

        </div>

        {/* SEARCH */}

        <div className="explore-search-area">

          <div className="meal-search">

            <span className="search-icon">⌕</span>

            <input
              type="text"
              placeholder="Search meals, home cooks or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            {searchTerm && (
              <button
                className="clear-search"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
              >
                ×
              </button>
            )}

          </div>

        </div>

        {/* CATEGORY FILTERS */}

        <div className="explore-filter-area">

          <div className="filter-heading">
            <h3>Browse Categories</h3>
            <span>{categories.length} categories</span>
          </div>

          <div className="food-categories">

            {categories.map((category) => (
              <button
                key={category}
                className={`category-btn ${
                  selectedCategory === category ? 'active' : ''
                }`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}

          </div>

        </div>

        {/* MEAL RESULTS */}

        <div className="explore-results-heading">

          <div>
            <span className="results-kicker">OUR FOOD COLLECTION</span>
            <h2>Freshly Made for You</h2>
          </div>

          {!loading && !error && (
            <span className="results-count">
              {filteredMeals.length} {filteredMeals.length === 1 ? 'meal' : 'meals'} found
            </span>
          )}

        </div>

        {loading ? (

          <div className="explore-message">
            <span className="loading-icon">🍲</span>
            <h3>Preparing your food collection...</h3>
            <p>Finding delicious homemade meals for you.</p>
          </div>

        ) : error ? (

          <div className="explore-message">
            <span className="loading-icon">⚠️</span>
            <h3>Something went wrong</h3>
            <p>{error}</p>
            <button
              className="explore-reset-btn"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>

        ) : (

          <div className="food-container">

            {filteredMeals.length > 0 ? (

              filteredMeals.map((meal) => (

                <article className="food-card" key={meal.id}>

                  <div className="food-image-wrapper">

                    <img
                      src={
                        meal.image ||
                        'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600'
                      }
                      alt={meal.name}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null
                        e.currentTarget.src =
                          'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600'
                      }}
                    />

                    <span className="food-type">
                      {meal.foodType}
                    </span>

                    {meal.isDemo && (
                      <span className="demo-meal-label">
                        Sample Listing
                      </span>
                    )}

                  </div>

                  <div className="food-info">

                    <div className="food-title-row">
                      <h3>{meal.name}</h3>
                    </div>

                    <p className="food-description">
                      {meal.description}
                    </p>

                    <div className="cook-details">
                      <span className="cook-icon">👩‍🍳</span>
                      <span>{meal.cook}</span>
                    </div>

                    {meal.city && (
                      <p className="meal-city">
                        <span>⌖</span> {meal.city}
                      </p>
                    )}

                    <div className="food-bottom">

                      <div className="meal-price">
                        ₹{meal.price}
                        <small>/ meal</small>
                      </div>

                      <Link
                        to={`/meal/${meal.id}`}
                        className="view-meal-btn"
                      >
                        View Meal <span>→</span>
                      </Link>

                    </div>

                  </div>

                </article>

              ))

            ) : (

              <div className="explore-message empty-results">
                <span className="loading-icon">🥗</span>
                <h3>No meals found</h3>
                <p>
                  We couldn't find meals matching your search.
                  Try another keyword or category.
                </p>

                <button
                  className="explore-reset-btn"
                  onClick={() => {
                    setSearchTerm('')
                    setSelectedCategory('All Meals')
                  }}
                >
                  Clear Filters
                </button>
              </div>

            )}

          </div>

        )}

      </div>

    </section>
  )
}

export default Explore
