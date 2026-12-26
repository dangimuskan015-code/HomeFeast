
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase'
import './Subscriptions.css'

const plans = [
  {
    id: 'daily',
    name: 'Daily Plan',
    duration: 1,
    description: 'Choose your meal for one day.',
    benefit: 'Perfect for trying homemade food',
    icon: '☀️'
  },
  {
    id: 'weekly',
    name: 'Weekly Plan',
    duration: 7,
    description: 'Choose meals for seven days.',
    benefit: 'Plan your meals for the entire week',
    icon: '📅'
  },
  {
    id: 'monthly',
    name: 'Monthly Plan',
    duration: 30,
    description: 'Choose meals for thirty days.',
    benefit: 'Convenient monthly meal planning',
    icon: '🍱'
  },
  {
    id: 'custom',
    name: 'Custom Duration',
    duration: 0,
    description: 'Choose your own subscription duration.',
    benefit: 'Create a flexible meal plan',
    icon: '✨'
  }
]

function ExploreSubscriptions() {
  const [step, setStep] = useState(1)
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [customDuration, setCustomDuration] = useState('15')

  const [cooks, setCooks] = useState([])
  const [selectedCook, setSelectedCook] = useState('')
  const [meals, setMeals] = useState([])
  const [selectedMeals, setSelectedMeals] = useState({})

  const [loading, setLoading] = useState(true)
  const [mealsLoading, setMealsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [message, setMessage] = useState('')

  const durationDays = selectedPlan
    ? selectedPlan.id === 'custom'
      ? Number(customDuration)
      : Number(selectedPlan.duration)
    : 0

  const isValidCustomDuration =
    Number.isInteger(Number(customDuration)) &&
    Number(customDuration) >= 1 &&
    Number(customDuration) <= 365

  const selectedMealCount = Object.values(selectedMeals).reduce(
    (sum, item) => sum + item.quantity,
    0
  )

  const totalPrice = Object.values(selectedMeals).reduce(
    (sum, item) =>
      sum + Number(item.meal.price) * item.quantity,
    0
  )

  const getDailyMeals = () => {
    return Object.values(selectedMeals).flatMap(
      ({ meal, quantity }) =>
        Array.from({ length: quantity }, () => ({ meal }))
    )
  }

  useEffect(() => {
    fetchCooks()
  }, [])

  const fetchCooks = async () => {
    setLoading(true)
    setMessage('')

    const { data, error } = await supabase
      .from('cook_profiles')
      .select('id, full_name, kitchen_name, city, description')
      .eq('status', 'Approved')

    if (error) {
      console.error('Cook fetching error:', error)
      setMessage('Unable to load cooks. Please try again.')
    } else {
      setCooks(data || [])
    }

    setLoading(false)
  }

  const fetchMeals = async (cookId) => {
    setMealsLoading(true)
    setMeals([])
    setMessage('')

    const { data, error } = await supabase
      .from('cook_meals')
      .select(
        'id, cook_id, meal_name, description, price, image_url, is_available'
      )
      .eq('cook_id', cookId)
      .eq('is_available', true)

    if (error) {
      console.error('Meal fetching error:', error)
      setMessage('Unable to load meals for this cook.')
    } else {
      setMeals(data || [])

      if (!data?.length) {
        setMessage('This cook has not added any available meals yet.')
      }
    }

    setMealsLoading(false)
  }

  const handlePlanSelect = (plan) => {
    if (plan.id === 'custom' && !isValidCustomDuration) {
      setMessage('Please enter a valid duration between 1 and 365 days.')
      return
    }

    setSelectedPlan(plan)
    setSelectedCook('')
    setMeals([])
    setSelectedMeals({})
    setIsSaved(false)
    setMessage('')
    setStep(2)
  }

  const handleCookSelect = async (cookId) => {
    setSelectedCook(cookId)
    setSelectedMeals({})
    setMessage('')

    await fetchMeals(cookId)
    setStep(3)
  }

  const handleMealQuantity = (meal, change) => {
    const currentQuantity =
      selectedMeals[meal.id]?.quantity || 0

    const newQuantity = currentQuantity + change

    if (newQuantity < 0) return

    if (change > 0 && selectedMealCount >= durationDays) {
      setMessage(
        `You can select only ${durationDays} meals for this subscription.`
      )
      return
    }

    setMessage('')

    setSelectedMeals((previous) => {
      const updated = { ...previous }

      const updatedQuantity =
        (updated[meal.id]?.quantity || 0) + change

      if (updatedQuantity <= 0) {
        delete updated[meal.id]
      } else {
        updated[meal.id] = {
          meal,
          quantity: updatedQuantity
        }
      }

      return updated
    })
  }

  const getMealQuantity = (mealId) => {
    return selectedMeals[mealId]?.quantity || 0
  }

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString('en-IN')

  const selectedCookDetails = cooks.find(
    (cook) => cook.id === selectedCook
  )

  const formatDate = (date) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}`
  }

  const handleReview = () => {
    if (!selectedPlan || !selectedCook) {
      setMessage('Please select a plan and a cook first.')
      return
    }

    if (selectedMealCount !== durationDays) {
      setMessage(`Please select exactly ${durationDays} meals.`)
      return
    }

    setMessage('')
    setStep(4)
  }

  // Save subscription and meal schedule
  const handleFinish = async () => {
    if (isSaving || isSaved) return

    if (!selectedPlan || !selectedCook) {
      setMessage('Please complete your plan and cook selection.')
      return
    }

    const duration = durationDays

    if (
      !Number.isInteger(duration) ||
      duration < 1 ||
      duration > 365
    ) {
      setMessage('Please select a valid subscription duration.')
      return
    }

    const dailyMeals = getDailyMeals().map((item, index) => ({
      day: index,
      meal: item.meal
    }))

    if (dailyMeals.length !== duration) {
      setMessage(`Please select meals for all ${duration} days.`)
      return
    }

    setIsSaving(true)
    setMessage('Saving your subscription...')

    let subscriptionId = null

    try {
      const {
        data: { user },
        error: userError
      } = await supabase.auth.getUser()

      if (userError) throw userError

      if (!user) {
        throw new Error('Please login to create a subscription.')
      }

      const startDate = new Date()
      startDate.setHours(0, 0, 0, 0)

      const endDate = new Date(startDate)
      endDate.setDate(endDate.getDate() + duration - 1)

      // Step 1: Save main subscription
      const { data: subscription, error: subscriptionError } =
        await supabase
          .from('subscriptions')
          .insert({
            user_id: user.id,
            plan_name: selectedPlan.name,
            price: totalPrice,
            start_date: formatDate(startDate),
            end_date: formatDate(endDate),
            duration_days: duration,
            cook_id: selectedCook,
            meals_per_day: 1,
            status: 'Pending',
            payment_status: 'Pending'
          })
          .select()
          .single()

      if (subscriptionError) throw subscriptionError

      subscriptionId = subscription.id

      // Step 2: Group repeated meals
      const mealGroups = {}

      dailyMeals.forEach(({ meal }) => {
        if (!mealGroups[meal.id]) {
          mealGroups[meal.id] = {
            subscription_id: subscriptionId,
            meal_id: meal.id,
            meal_name: meal.meal_name,
            price: Number(meal.price),
            purchased_quantity: 0,
            remaining_quantity: 0
          }
        }

        mealGroups[meal.id].purchased_quantity += 1
        mealGroups[meal.id].remaining_quantity += 1
      })

      // Step 3: Save subscription meals
      const { data: savedMeals, error: mealsError } =
        await supabase
          .from('subscription_meals')
          .insert(Object.values(mealGroups))
          .select()

      if (mealsError) throw mealsError

      if (!savedMeals || savedMeals.length === 0) {
        throw new Error('Subscription meals could not be saved.')
      }

      const savedMealMap = {}

      savedMeals.forEach((meal) => {
        savedMealMap[meal.meal_id] = meal.id
      })

      // Step 4: Create daily meal schedule
      const orderRows = dailyMeals.map(({ day, meal }) => {
        const mealDate = new Date(startDate)
        mealDate.setDate(mealDate.getDate() + day)

        const savedMealId = savedMealMap[meal.id]

        if (!savedMealId) {
          throw new Error(
            `Could not find saved subscription meal: ${meal.meal_name}`
          )
        }

        return {
          subscription_id: subscriptionId,
          subscription_meal_id: savedMealId,
          meal_date: formatDate(mealDate),
          quantity: 1,
          meal_name: meal.meal_name,
          price: Number(meal.price),
          status: 'Scheduled'
        }
      })

      const { error: ordersError } = await supabase
        .from('subscription_orders')
        .insert(orderRows)

      if (ordersError) throw ordersError

      setIsSaved(true)

      setMessage(
        'Your subscription has been saved successfully! You can view it in My Subscriptions.'
      )

    } catch (error) {
      console.error('SUBSCRIPTION ERROR:', error)

      // Cleanup partially saved data
      if (subscriptionId) {
        const { error: orderDeleteError } = await supabase
          .from('subscription_orders')
          .delete()
          .eq('subscription_id', subscriptionId)

        if (orderDeleteError) {
          console.error('Order cleanup error:', orderDeleteError)
        }

        const { error: mealDeleteError } = await supabase
          .from('subscription_meals')
          .delete()
          .eq('subscription_id', subscriptionId)

        if (mealDeleteError) {
          console.error('Meal cleanup error:', mealDeleteError)
        }

        const { error: subscriptionDeleteError } = await supabase
          .from('subscriptions')
          .delete()
          .eq('id', subscriptionId)

        if (subscriptionDeleteError) {
          console.error(
            'Subscription cleanup error:',
            subscriptionDeleteError
          )
        }
      }

      setMessage(
        error.message || 'Unable to save subscription. Please try again.'
      )

    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="subscriptions-page">

      <section className="subscriptions-hero">
        <div className="subscriptions-hero-content">
          <span className="subscriptions-tag">
            HOMEFEAST SUBSCRIPTIONS
          </span>

          <h1>Homemade Meals, Your Way</h1>

          <p>
            Choose your favourite cook, select your meals and
            create a meal plan that fits your routine.
          </p>

          <div className="subscription-hero-points">
            <span>✓ Fresh homemade food</span>
            <span>✓ Flexible meal selection</span>
            <span>✓ Your choice, your plan</span>
          </div>
        </div>
      </section>

      <main className="subscriptions-container">

        <div className="subscription-page-heading">
          <div>
            <span className="subscription-small-label">
              PERSONALIZED MEAL PLANS
            </span>

            <h2>Create Your Subscription</h2>
            <p>Follow the steps below to customize your meals.</p>
          </div>
        </div>

        <div className="subscription-steps">
          {[
            'Choose Plan',
            'Choose Cook',
            'Select Meals',
            'Review'
          ].map((label, index) => (
            <div
              className={`subscription-step ${
                step >= index + 1 ? 'active' : ''
              }`}
              key={label}
            >
              <span>{index + 1}</span>
              <p>{label}</p>
            </div>
          ))}
        </div>

        {message && (
          <div className="subscription-message">
            {message}
          </div>
        )}

        {/* STEP 1: CHOOSE PLAN */}

        {step === 1 && (
          <section className="subscription-section">

            <div className="subscription-section-heading">
              <h2>Choose Your Plan</h2>
              <p>Select how many days you want homemade meals for.</p>
            </div>

            <div className="subscription-plan-grid">
              {plans.map((plan) => (
                <div className="subscription-plan-card" key={plan.id}>

                  <div className="subscription-plan-icon">
                    {plan.icon}
                  </div>

                  <h3>{plan.name}</h3>
                  <p>{plan.description}</p>

                  {plan.id === 'custom' ? (
                    <div className="custom-duration-input">
                      <label htmlFor="customDuration">
                        Enter number of days
                      </label>

                      <input
                        id="customDuration"
                        type="number"
                        min="1"
                        max="365"
                        step="1"
                        value={customDuration}
                        onChange={(e) => {
                          setCustomDuration(e.target.value)
                          setMessage('')
                        }}
                        placeholder="Enter days"
                      />

                      <div className="subscription-duration">
                        {customDuration || 0} Days
                      </div>
                    </div>
                  ) : (
                    <div className="subscription-duration">
                      {plan.duration} {plan.duration === 1 ? 'Day' : 'Days'}
                    </div>
                  )}

                  <p className="subscription-benefit">
                    {plan.benefit}
                  </p>

                  <div className="custom-price-note">
                    Pay according to your meal selection
                  </div>

                  <button
                    className="subscription-primary-btn"
                    onClick={() => handlePlanSelect(plan)}
                    disabled={
                      plan.id === 'custom' && !isValidCustomDuration
                    }
                  >
                    Choose Plan
                  </button>

                </div>
              ))}
            </div>
          </section>
        )}

        {/* STEP 2: CHOOSE COOK */}

        {step === 2 && (
          <section className="subscription-section">

            <div className="subscription-section-heading">
              <h2>Choose Your Cook</h2>
              <p>
                Select a home cook for your {durationDays}-day subscription.
              </p>
            </div>

            {loading ? (
              <p className="subscription-loading">Loading cooks...</p>
            ) : cooks.length === 0 ? (
              <div className="subscription-empty">
                <h3>No approved cooks available</h3>
                <p>Please check again later.</p>
              </div>
            ) : (
              <div className="subscription-cook-grid">
                {cooks.map((cook) => (
                  <div className="subscription-cook-card" key={cook.id}>

                    <div className="subscription-cook-icon">👩‍🍳</div>

                    <h3>{cook.kitchen_name || cook.full_name}</h3>
                    <p>{cook.full_name}</p>

                    {cook.city && (
                      <span className="subscription-cook-city">
                        📍 {cook.city}
                      </span>
                    )}

                    <p className="subscription-cook-description">
                      {cook.description ||
                        'Homemade meals prepared with care.'}
                    </p>

                    <button
                      className="subscription-primary-btn"
                      onClick={() => handleCookSelect(cook.id)}
                    >
                      Select Cook
                    </button>

                  </div>
                ))}
              </div>
            )}

            <button
              className="subscription-back-btn"
              onClick={() => {
                setMessage('')
                setStep(1)
              }}
            >
              ← Back to Plans
            </button>

          </section>
        )}

        {/* STEP 3: SELECT MEALS */}

        {step === 3 && (
          <section className="subscription-section">

            <div className="subscription-section-heading">
              <h2>Select Your Meals</h2>

              <p>
                Select meals using + and − for your {durationDays} days.
              </p>

              <p className="subscription-selected-cook">
                Cook: {selectedCookDetails?.kitchen_name ||
                  selectedCookDetails?.full_name}
              </p>
            </div>

            <div className="meal-selection-progress">
              <div>
                <strong>Meal selection progress</strong>

                <span>
                  {selectedMealCount}/{durationDays} selected
                </span>
              </div>

              <div className="meal-progress-track">
                <div
                  className="meal-progress-fill"
                  style={{
                    width: `${
                      durationDays > 0
                        ? (selectedMealCount / durationDays) * 100
                        : 0
                    }%`
                  }}
                />
              </div>
            </div>

            {mealsLoading ? (
              <p className="subscription-loading">Loading meals...</p>
            ) : meals.length === 0 ? (
              <div className="subscription-empty">
                <h3>No meals available</h3>
                <p>Please select another cook.</p>
              </div>
            ) : (
              <div className="daily-meal-selection">

                <div className="subscription-meal-grid">
                  {meals.map((meal) => {
                    const quantity = getMealQuantity(meal.id)

                    return (
                      <div
                        className={`subscription-meal-card ${
                          quantity > 0 ? 'selected' : ''
                        }`}
                        key={meal.id}
                      >

                        {meal.image_url ? (
                          <img
                            src={meal.image_url}
                            alt={meal.meal_name}
                          />
                        ) : (
                          <div className="subscription-meal-placeholder">
                            🍲
                          </div>
                        )}

                        <div className="subscription-meal-info">
                          <h4>{meal.meal_name}</h4>

                          <p>
                            {meal.description || 'Fresh homemade meal'}
                          </p>

                          <strong>
                            ₹{formatPrice(meal.price)}
                          </strong>
                        </div>

                        <div className="meal-quantity-control">

                          <button
                            type="button"
                            onClick={() => handleMealQuantity(meal, -1)}
                            disabled={quantity === 0}
                            aria-label={`Decrease ${meal.meal_name} quantity`}
                          >
                            −
                          </button>

                          <strong>{quantity}</strong>

                          <button
                            type="button"
                            onClick={() => handleMealQuantity(meal, 1)}
                            disabled={selectedMealCount >= durationDays}
                            aria-label={`Increase ${meal.meal_name} quantity`}
                          >
                            +
                          </button>

                        </div>

                      </div>
                    )
                  })}
                </div>

              </div>
            )}

            <div className="subscription-selection-total">
              <span>
                Selected meals: {selectedMealCount}/{durationDays}
              </span>

              <strong>₹{formatPrice(totalPrice)}</strong>
            </div>

            <div className="subscription-navigation">

              <button
                className="subscription-back-btn"
                onClick={() => {
                  setMessage('')
                  setStep(2)
                }}
              >
                ← Back
              </button>

              <button
                className="subscription-primary-btn"
                onClick={handleReview}
                disabled={
                  mealsLoading ||
                  meals.length === 0 ||
                  selectedMealCount !== durationDays
                }
              >
                Review Selection →
              </button>

            </div>
          </section>
        )}

        {/* STEP 4: REVIEW SUBSCRIPTION */}

        {step === 4 && (
          <section className="subscription-section">

            <div className="subscription-section-heading">
              <h2>Review Your Subscription</h2>
              <p>Check your selected meals and total amount.</p>
            </div>

            <div className="subscription-review-card">

              <div className="subscription-review-top">

                <div>
                  <span>SELECTED PLAN</span>
                  <h3>{selectedPlan?.name}</h3>
                  <p>{durationDays} Days</p>
                </div>

                <div className="subscription-review-cook">
                  <span>YOUR COOK</span>

                  <h3>
                    {selectedCookDetails?.kitchen_name ||
                      selectedCookDetails?.full_name}
                  </h3>

                  <p>{selectedCookDetails?.city}</p>
                </div>

              </div>

              <h3 className="review-meals-heading">
                Your Meal Schedule
              </h3>

              <div className="subscription-review-meals">
                {getDailyMeals().map(({ meal }, index) => (
                  <div
                    className="subscription-review-meal"
                    key={index}
                  >
                    <span>Day {index + 1}</span>
                    <strong>{meal.meal_name}</strong>
                    <span>₹{formatPrice(meal.price)}</span>
                  </div>
                ))}
              </div>

              <div className="review-total">

                <div>
                  <span>Meal subtotal</span>
                  <strong>₹{formatPrice(totalPrice)}</strong>
                </div>

                <div>
                  <span>Discount</span>
                  <strong>₹0</strong>
                </div>

                <div className="final-price">
                  <span>Total Amount</span>
                  <strong>₹{formatPrice(totalPrice)}</strong>
                </div>

              </div>

              <p className="subscription-payment-note">
                Payment is not integrated yet. Your subscription will
                remain pending until payment functionality is added.
              </p>

            </div>

            <div className="subscription-navigation">

              <button
                className="subscription-back-btn"
                onClick={() => {
                  setMessage('')
                  setStep(3)
                }}
                disabled={isSaving || isSaved}
              >
                ← Edit Meals
              </button>

              <button
                className="subscription-primary-btn"
                onClick={handleFinish}
                disabled={isSaving || isSaved}
              >
                {isSaving
                  ? 'Saving Subscription...'
                  : isSaved
                    ? 'Subscription Saved'
                    : 'Confirm Subscription'}
              </button>

            </div>

          </section>
        )}

        {/* SUBSCRIPTION SUCCESS SECTION */}

        {isSaved && (
          <div className="subscription-success-actions">

            <h3>✓ Subscription Saved Successfully!</h3>

            <p>
              Your subscription has been created successfully.
              Its current status is Pending.
            </p>

            <Link to="/subscriptions">
              View My Subscriptions →
            </Link>

          </div>
        )}

      </main>
    </div>
  )
}

export default ExploreSubscriptions
