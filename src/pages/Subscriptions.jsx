
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase'
import './Subscriptions.css'

function Subscriptions() {
  const [subscriptions, setSubscriptions] = useState([])
  const [cooks, setCooks] = useState([])
  const [subscriptionOrders, setSubscriptionOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [skippingOrderId, setSkippingOrderId] = useState(null)

  useEffect(() => {
    fetchSubscriptions()
  }, [])

  const fetchSubscriptions = async () => {
    setLoading(true)
    setMessage('')

    const {
      data: { user },
      error: authError
    } = await supabase.auth.getUser()

    if (authError || !user) {
      setMessage('Please login to view your subscriptions.')
      setLoading(false)
      return
    }

    const { data: subscriptionData, error: subscriptionError } =
      await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

    if (subscriptionError) {
      console.error('Subscription error:', subscriptionError)
      setMessage('Unable to load subscriptions. Please try again.')
      setLoading(false)
      return
    }

    const userSubscriptions = subscriptionData || []
    setSubscriptions(userSubscriptions)

    if (userSubscriptions.length === 0) {
      setCooks([])
      setSubscriptionOrders([])
      setLoading(false)
      return
    }

    const cookIds = [
      ...new Set(
        userSubscriptions
          .map((subscription) => subscription.cook_id)
          .filter(Boolean)
      )
    ]

    if (cookIds.length > 0) {
      const { data: cookData, error: cookError } = await supabase
        .from('cook_profiles')
        .select('id, full_name, kitchen_name, city')
        .in('id', cookIds)

      if (cookError) {
        console.error('Cook error:', cookError)
        setCooks([])
      } else {
        setCooks(cookData || [])
      }
    } else {
      setCooks([])
    }

    const subscriptionIds = userSubscriptions.map(
      (subscription) => subscription.id
    )

    const { data: orderData, error: orderError } = await supabase
      .from('subscription_orders')
      .select('*')
      .in('subscription_id', subscriptionIds)
      .order('meal_date', { ascending: true })

    if (orderError) {
      console.error('Subscription orders error:', orderError)
      setMessage(
        'Your subscriptions loaded, but meal schedules could not be loaded.'
      )
      setSubscriptionOrders([])
    } else {
      setSubscriptionOrders(orderData || [])
    }

    setLoading(false)
  }

  const handleSkipMeal = async (order) => {
    const confirmed = window.confirm(
      `Are you sure you want to skip ${order.meal_name} on ${formatDate(order.meal_date)}? Your subscription will be extended by one day.`
    )

    if (!confirmed) return

    setSkippingOrderId(order.id)
    setMessage('')

    const { error } = await supabase.rpc(
      'skip_subscription_meal',
      {
        p_order_id: order.id
      }
    )

    if (error) {
      console.error('Skip meal error:', error)
      setMessage(
        error.message || 'Unable to skip this meal. Please try again.'
      )
    } else {
      setMessage(
        'Meal skipped successfully! Your subscription has been extended by one day.'
      )
      await fetchSubscriptions()
    }

    setSkippingOrderId(null)
  }

  const getCook = (cookId) => {
    return cooks.find((cook) => cook.id === cookId)
  }

  const getOrders = (subscriptionId) => {
    return subscriptionOrders.filter(
      (order) => order.subscription_id === subscriptionId
    )
  }

  const formatDate = (date) => {
    if (!date) return 'Not available'

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  const getStatusClass = (status) => {
    const value = (status || 'Pending').toLowerCase()

    if (value === 'active') return 'status-active'
    if (value === 'completed') return 'status-completed'
    if (value === 'cancelled') return 'status-cancelled'
    if (value === 'pending') return 'status-pending'
    if (value === 'skipped') return 'status-cancelled'
    if (value === 'scheduled') return 'status-pending'

    return 'status-default'
  }

  const activeCount = subscriptions.filter(
    (item) => (item.status || '').toLowerCase() === 'active'
  ).length

  const completedCount = subscriptions.filter(
    (item) => (item.status || '').toLowerCase() === 'completed'
  ).length

  if (loading) {
    return (
      <div className="my-subscriptions-page">
        <div className="my-subscriptions-loading">
          <div className="subscription-loader">🍲</div>
          <h3>Setting your table...</h3>
          <p>Loading your HomeFeast meal plans</p>
        </div>
      </div>
    )
  }

  return (
    <div className="my-subscriptions-page">

      <section className="my-subscriptions-hero">
        <div className="my-subscriptions-hero-content">
          <span className="my-subscriptions-tag">YOUR HOMEFEAST SPACE</span>
          <h1>Your meals.<br /><span>Your routine.</span></h1>
          <p>
            All your homemade food plans in one place.
            Keep track of your subscriptions and upcoming meals.
          </p>
        </div>

        <div className="my-subscriptions-hero-art">
          <div className="my-subscriptions-hero-circle">🍱</div>
          <span className="my-hero-floating one">♡ Made for you</span>
          <span className="my-hero-floating two">Fresh every day</span>
        </div>
      </section>

      <div className="my-subscriptions-container">

        {message && (
          <div className="my-subscriptions-message">
            {message}
          </div>
        )}

        <div className="my-subscriptions-welcome">
          <div>
            <span>YOUR SUBSCRIPTION DASHBOARD</span>
            <h2>A little overview</h2>
            <p>Here's what's happening with your meal plans.</p>
          </div>

          <button
            className="my-subscriptions-refresh"
            onClick={fetchSubscriptions}
          >
            ↻ Refresh
          </button>
        </div>

        <div className="my-subscription-stats">
          <div className="my-stat-card">
            <span className="my-stat-icon">📋</span>
            <div>
              <small>Total Plans</small>
              <strong>{subscriptions.length}</strong>
            </div>
          </div>

          <div className="my-stat-card">
            <span className="my-stat-icon">🟢</span>
            <div>
              <small>Active Plans</small>
              <strong>{activeCount}</strong>
            </div>
          </div>

          <div className="my-stat-card">
            <span className="my-stat-icon">✓</span>
            <div>
              <small>Completed Plans</small>
              <strong>{completedCount}</strong>
            </div>
          </div>
        </div>

        <div className="my-subscriptions-heading">
          <div>
            <span>YOUR FOOD JOURNEY</span>
            <h2>My Meal Plans</h2>
          </div>
          <Link to="/explore-subscriptions" className="my-add-plan-button">
            + Explore Plans
          </Link>
        </div>

        {subscriptions.length === 0 ? (
          <div className="my-subscriptions-empty">
            <div className="empty-food-icon">🍲</div>
            <span>NOTHING ON THE MENU YET</span>
            <h2>Your meal journey starts here.</h2>
            <p>
              You haven't purchased any meal plans yet.
              Explore our subscription plans and make homemade food part of your everyday routine.
            </p>
            <Link to="/explore-subscriptions">
              Discover Meal Plans →
            </Link>
          </div>
        ) : (
          <div className="my-subscriptions-list">

            {subscriptions.map((subscription) => {
              const cook = getCook(subscription.cook_id)
              const orders = getOrders(subscription.id)

              return (
                <article
                  className="my-subscription-card"
                  key={subscription.id}
                >

                  <div className="my-subscription-card-header">
                    <div className="my-plan-title">
                      <span className="my-subscription-label">HOMEFEAST MEAL PLAN</span>
                      <h3>{subscription.plan_name} Plan</h3>
                      <p>₹{subscription.price}</p>
                    </div>

                    <span
                      className={`my-subscription-status ${getStatusClass(subscription.status)}`}
                    >
                      {subscription.status || 'Pending'}
                    </span>
                  </div>

                  <div className="my-subscription-details">
                    <div>
                      <span>⌛ Duration</span>
                      <strong>{subscription.duration_days || '—'} Days</strong>
                    </div>

                    <div>
                      <span>📅 Start Date</span>
                      <strong>{formatDate(subscription.start_date)}</strong>
                    </div>

                    <div>
                      <span>🏁 Expiry Date</span>
                      <strong>{formatDate(subscription.end_date)}</strong>
                    </div>

                    <div>
                      <span>💳 Payment</span>
                      <strong className="payment-status-text">
                        {subscription.payment_status || 'Pending'}
                      </strong>
                    </div>
                  </div>

                  <div className="my-subscription-cook">
                    <div className="my-cook-avatar">👩‍🍳</div>
                    <div>
                      <span>YOUR HOME COOK</span>
                      {cook ? (
                        <>
                          <h4>{cook.kitchen_name || cook.full_name}</h4>
                          <p>{cook.full_name} · {cook.city || 'Location not available'}</p>
                        </>
                      ) : (
                        <p>Cook details not available.</p>
                      )}
                    </div>
                  </div>

                  <div className="my-subscription-meals">
                    <div className="my-meals-heading">
                      <div>
                        <span>WHAT'S COOKING?</span>
                        <h4>Your Meal Schedule</h4>
                      </div>
                      <span className="my-meal-count">
                        {orders.length} {orders.length === 1 ? 'meal' : 'meals'}
                      </span>
                    </div>

                    {orders.length === 0 ? (
                      <div className="my-subscription-no-meals">
                        <span>🍽️</span>
                        <p>No daily meals have been added to this subscription yet.</p>
                      </div>
                    ) : (
                      <div className="my-subscription-schedule">
                        {orders.map((order) => (
                          <div className="my-schedule-row" key={order.id}>
                            <div className="my-schedule-date">
                              <span>📅</span>
                              <strong>{formatDate(order.meal_date)}</strong>
                            </div>

                            <div className="my-schedule-meal">
                              <span>🍛</span>
                              <strong>{order.meal_name}</strong>
                            </div>

                            <div className="my-schedule-quantity">
                              <small>Quantity</small>
                              <strong>{order.quantity}</strong>
                            </div>

                            <div className="my-schedule-price">
                              <small>Price</small>
                              <strong>₹{order.price}</strong>
                            </div>

                            <span className={`my-meal-status ${getStatusClass(order.status)}`}>
                              {order.status || 'Scheduled'}
                            </span>

                            {(subscription.status || '').toLowerCase() === 'active' &&
                              (subscription.payment_status || '').toLowerCase() === 'paid' &&
                              (order.status || '').toLowerCase() === 'scheduled' &&
                              order.meal_date > new Date().toLocaleDateString('en-CA') && (
                                <button
                                  className="my-skip-meal-button"
                                  onClick={() => handleSkipMeal(order)}
                                  disabled={skippingOrderId === order.id}
                                >
                                  {skippingOrderId === order.id
                                    ? 'Skipping...'
                                    : 'Skip Meal'}
                                </button>
                              )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </article>
              )
            })}

          </div>
        )}
      </div>
    </div>
  )
}

export default Subscriptions
