
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useCart } from '../CartContext'
import { supabase } from '../supabase'

function MealDetails() {
  const { id } = useParams()
  const { addToCart } = useCart()

  const [meal, setMeal] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchMeal = async () => {
      setLoading(true)
      setMeal(null)
      setError('')

      const isDemo = id.startsWith('demo-')
      const mealId = id.replace(/^(demo-|cook-)/, '')

      if (!/^\d+$/.test(mealId)) {
        setError('Invalid meal.')
        setLoading(false)
        return
      }

      if (isDemo) {
        const { data, error } = await supabase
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
          .eq('id', Number(mealId))
          .eq('is_available', true)
          .eq('demo_cooks.is_active', true)
          .maybeSingle()

        if (error) {
          console.error(error.message)
          setError('Could not load this meal.')
        } else if (data) {
          const kitchen = Array.isArray(data.demo_cooks)
            ? data.demo_cooks[0]
            : data.demo_cooks

          setMeal({
            id: `demo-${data.id}`,
            name: data.meal_name,
            description: data.description,
            category: data.category,
            type: data.food_type,
            price: Number(data.price),
            image: data.image_url,
            cook: kitchen?.kitchen_name,
            city: kitchen?.city,
            isDemo: true
          })
        } else {
          setError('Meal not found or unavailable.')
        }
      } else {
        const { data, error } = await supabase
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
          .eq('id', Number(mealId))
          .eq('is_available', true)
          .eq('cook_profiles.status', 'Approved')
          .maybeSingle()

        if (error) {
          console.error(error.message)
          setError('Could not load this meal.')
        } else if (data) {
          const kitchen = Array.isArray(data.cook_profiles)
            ? data.cook_profiles[0]
            : data.cook_profiles

          setMeal({
            id: `cook-${data.id}`,
            name: data.meal_name,
            description: data.description,
            category: data.category,
            type: 'Homemade',
            price: Number(data.price),
            image: data.image_url,
            cook: kitchen?.kitchen_name || kitchen?.full_name,
            city: kitchen?.city,
            cookId: data.cook_id,
            isDemo: false
          })
        } else {
          setError('Meal not found or unavailable.')
        }
      }

      setLoading(false)
    }

    fetchMeal()
  }, [id])

  if (loading) {
    return (
      <section className="meal-details">
        <h2>Loading meal details...</h2>
      </section>
    )
  }

  if (error || !meal) {
    return (
      <section className="meal-details">
        <h2>{error || 'Meal not found!'}</h2>
        <Link to="/explore">Back to Explore</Link>
      </section>
    )
  }

  return (
    <section className="meal-details">

      <Link to="/explore" className="back-link">
        ← Back to Explore
      </Link>

      <div className="meal-details-card">

        <img
          src={meal.image || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800'}
          alt={meal.name}
        />

        <div className="meal-details-info">

          <p className="detail-tag">
            HOMEFEAST SPECIAL
          </p>

          {meal.isDemo && (
            <p className="demo-notice">
              SAMPLE LISTING – FOR REFERENCE ONLY
            </p>
          )}

          <h1>{meal.name}</h1>

          <p>{meal.description}</p>

          <div className="meal-preparation">
            <h3>Meal Category</h3>
            <p>{meal.category}</p>
          </div>

          <p>
            <strong>Food Type:</strong> {meal.type}
          </p>

          <p>
            <strong>Kitchen:</strong> {meal.cook}
          </p>

          {meal.city && (
            <p>
              <strong>Location:</strong> {meal.city}
            </p>
          )}

          <h2>
            ₹{meal.price} <small>/ meal</small>
          </h2>

          {meal.isDemo ? (
            <button
              className="add-to-cart-btn"
              disabled
              title="Sample listings cannot be ordered"
            >
              Sample Meal – Not Available for Order
            </button>
          ) : (
            <button
              className="add-to-cart-btn"
              onClick={() => addToCart(meal)}
            >
              🛒 Add to Cart
            </button>
          )}

        </div>
      </div>
    </section>
  )
}

export default MealDetails
