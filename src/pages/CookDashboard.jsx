
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabase'
import './CookDashboard.css'

function CookDashboard() {
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [cook, setCook] = useState(null)
  const [message, setMessage] = useState('')
  const [meals, setMeals] = useState([])
  const [mealsLoading, setMealsLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editingMeal, setEditingMeal] = useState(null)

  const [form, setForm] = useState({
    meal_name: '',
    description: '',
    category: 'Lunch',
    price: '',
    image_url: ''
  })

  // Check cook login and approval
  useEffect(() => {
    const checkCook = async () => {
      const {
        data: { user },
        error: authError
      } = await supabase.auth.getUser()

      if (authError || !user) {
        navigate('/login')
        return
      }

      const { data, error } = await supabase
        .from('cook_profiles')
        .select('id, full_name, kitchen_name, city, status')
        .eq('user_id', user.id)
        .maybeSingle()

      if (error) {
        console.error(error.message)
        setMessage('Could not load your kitchen profile.')
        setLoading(false)
        return
      }

      if (!data) {
        setMessage('Cook profile not found. Please register first.')
        setLoading(false)
        return
      }

      if (data.status !== 'Approved') {
        setMessage(
          data.status === 'Pending'
            ? 'Your application is waiting for admin approval.'
            : 'Your cook application is not approved.'
        )
        setLoading(false)
        return
      }

      setCook(data)
      setLoading(false)
    }

    checkCook()
  }, [navigate])

  // Load meals belonging to this cook
  const fetchMeals = async () => {
    if (!cook) return

    setMealsLoading(true)

    const { data, error } = await supabase
      .from('cook_meals')
      .select('*')
      .eq('cook_id', cook.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error(error.message)
      alert('Could not load your meals.')
    } else {
      setMeals(data || [])
    }

    setMealsLoading(false)
  }

  useEffect(() => {
    if (cook) {
      fetchMeals()
    }
  }, [cook])

  // Update form fields
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  // Add or update meal
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.meal_name.trim() || !form.price || Number(form.price) <= 0) {
      alert('Please enter a meal name and a valid price.')
      return
    }

    setSaving(true)

    const mealData = {
      meal_name: form.meal_name.trim(),
      description: form.description.trim(),
      category: form.category,
      price: Number(form.price),
      image_url: form.image_url.trim() || null
    }

    let result

    if (editingMeal) {
      result = await supabase
        .from('cook_meals')
        .update(mealData)
        .eq('id', editingMeal.id)
        .eq('cook_id', cook.id)
    } else {
      result = await supabase
        .from('cook_meals')
        .insert({
          ...mealData,
          cook_id: cook.id,
          is_available: true
        })
    }

    if (result.error) {
      console.error(result.error.message)
      alert('Could not save meal: ' + result.error.message)
    } else {
      alert(editingMeal ? 'Meal updated successfully!' : 'Meal added successfully!')

      setForm({
        meal_name: '',
        description: '',
        category: 'Lunch',
        price: '',
        image_url: ''
      })

      setEditingMeal(null)
      await fetchMeals()
    }

    setSaving(false)
  }

  // Start editing a meal
  const handleEdit = (meal) => {
    setEditingMeal(meal)

    setForm({
      meal_name: meal.meal_name || '',
      description: meal.description || '',
      category: meal.category || 'Lunch',
      price: meal.price || '',
      image_url: meal.image_url || ''
    })

    document.getElementById('meal-form')?.scrollIntoView({
      behavior: 'smooth'
    })
  }

  // Cancel editing
  const cancelEdit = () => {
    setEditingMeal(null)

    setForm({
      meal_name: '',
      description: '',
      category: 'Lunch',
      price: '',
      image_url: ''
    })
  }

  // Delete meal
  const handleDelete = async (mealId) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this meal?'
    )

    if (!confirmDelete) return

    const { error } = await supabase
      .from('cook_meals')
      .delete()
      .eq('id', mealId)
      .eq('cook_id', cook.id)

    if (error) {
      alert('Could not delete meal: ' + error.message)
    } else {
      alert('Meal deleted successfully!')
      await fetchMeals()
    }
  }

  // Change meal availability
  const toggleAvailability = async (meal) => {
    const { error } = await supabase
      .from('cook_meals')
      .update({ is_available: !meal.is_available })
      .eq('id', meal.id)
      .eq('cook_id', cook.id)

    if (error) {
      alert('Could not update meal status.')
    } else {
      await fetchMeals()
    }
  }

  if (loading) {
    return <div>Loading Cook Dashboard...</div>
  }

  if (message) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px' }}>
        <h2>HomeFeast Cook Panel</h2>
        <p>{message}</p>
        <button onClick={() => navigate('/')}>
          Back to Home
        </button>
      </div>
    )
  }

  return (
    <div className="cook-dashboard">
      <aside className="cook-sidebar">
        <h2>HomeFeast</h2>
        <p>COOK PANEL</p>

        <nav>
          <a href="#overview">Overview</a>
          <a href="#meals">My Meals</a>
          <a href="#orders">My Orders</a>
          <a href="#subscriptions">Subscriptions</a>
          <a href="#profile">Kitchen Profile</a>
        </nav>

        <button onClick={() => navigate('/')}>
          Back to Website
        </button>
      </aside>

      <main className="cook-main">
        <header>
          <p>Welcome to your kitchen</p>
          <h1>Hello, {cook.full_name}!</h1>
          <p>{cook.kitchen_name} · {cook.city}</p>
        </header>

        <section id="overview">
          <h2>Dashboard Overview</h2>

          <div className="cook-stats">
            <div>
              <h3>My Meals</h3>
              <p>{meals.length}</p>
            </div>

            <div>
              <h3>My Orders</h3>
              <p>0</p>
            </div>

            <div>
              <h3>Subscriptions</h3>
              <p>0</p>
            </div>

            <div>
              <h3>Total Earnings</h3>
              <p>₹0</p>
            </div>
          </div>
        </section>

        {/* MY MEALS SECTION */}
        <section id="meals" className="cook-meals-section">
          <div className="cook-section-heading">
            <div>
              <h2>My Meals</h2>
              <p>Manage your homemade food menu.</p>
            </div>
          </div>

          {/* ADD / EDIT MEAL FORM */}
          <form
            id="meal-form"
            className="cook-meal-form"
            onSubmit={handleSubmit}
          >
            <h3>{editingMeal ? 'Edit Meal' : 'Add a New Meal'}</h3>

            <label>Meal Name</label>
            <input
              type="text"
              name="meal_name"
              placeholder="e.g. Homemade Veg Thali"
              value={form.meal_name}
              onChange={handleChange}
              required
            />

            <label>Description</label>
            <textarea
              name="description"
              placeholder="Describe your meal..."
              value={form.description}
              onChange={handleChange}
              rows="3"
            />

            <label>Category</label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
            >
              <option value="Breakfast">Breakfast</option>
              <option value="Lunch">Lunch</option>
              <option value="Dinner">Dinner</option>
              <option value="Thali">Thali</option>
              <option value="Snacks">Snacks</option>
              <option value="Healthy Food">Healthy Food</option>
              <option value="South Indian">South Indian</option>
              <option value="North Indian">North Indian</option>
            </select>

            <label>Price (₹)</label>
            <input
              type="number"
              name="price"
              placeholder="Enter price"
              min="1"
              step="0.01"
              value={form.price}
              onChange={handleChange}
              required
            />

            <label>Meal Image URL (optional)</label>
            <input
              type="url"
              name="image_url"
              placeholder="Paste image URL"
              value={form.image_url}
              onChange={handleChange}
            />

            <div className="cook-form-actions">
              <button type="submit" disabled={saving}>
                {saving
                  ? 'Saving...'
                  : editingMeal
                    ? 'Update Meal'
                    : 'Add Meal'}
              </button>

              {editingMeal && (
                <button
                  type="button"
                  className="cook-cancel-btn"
                  onClick={cancelEdit}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {/* MEALS LIST */}
          <div className="cook-meal-list">
            <h3>Your Food Menu ({meals.length})</h3>

            {mealsLoading ? (
              <p>Loading your meals...</p>
            ) : meals.length === 0 ? (
              <p className="cook-empty-message">
                You haven't added any meals yet. Add your first meal above!
              </p>
            ) : (
              <div className="cook-meal-grid">
                {meals.map((meal) => (
                  <div className="cook-meal-card" key={meal.id}>
                    {meal.image_url ? (
                      <img
                        src={meal.image_url}
                        alt={meal.meal_name}
                      />
                    ) : (
                      <div className="cook-meal-placeholder">
                        No Image
                      </div>
                    )}

                    <div className="cook-meal-card-content">
                      <span className="cook-meal-category">
                        {meal.category}
                      </span>

                      <h4>{meal.meal_name}</h4>

                      <p>{meal.description || 'No description added.'}</p>

                      <h3>₹{Number(meal.price).toFixed(2)}</h3>

                      <span
                        className={
                          meal.is_available
                            ? 'cook-available'
                            : 'cook-unavailable'
                        }
                      >
                        {meal.is_available ? 'Available' : 'Unavailable'}
                      </span>

                      <div className="cook-meal-actions">
                        <button onClick={() => handleEdit(meal)}>
                          Edit
                        </button>

                        <button
                          onClick={() => toggleAvailability(meal)}
                        >
                          {meal.is_available ? 'Make Unavailable' : 'Make Available'}
                        </button>

                        <button
                          className="cook-delete-btn"
                          onClick={() => handleDelete(meal.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section id="orders">
          <h2>My Orders</h2>
          <p>Your customer orders will appear here.</p>
        </section>

        <section id="subscriptions">
          <h2>My Subscriptions</h2>
          <p>Manage your daily subscription meals here.</p>
        </section>

        <section id="profile">
          <h2>Kitchen Profile</h2>
          <p>{cook.kitchen_name}</p>
          <p>{cook.city}</p>
        </section>
      </main>
    </div>
  )
}

export default CookDashboard
