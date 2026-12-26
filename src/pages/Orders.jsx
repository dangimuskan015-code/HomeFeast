
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../CartContext'
import { supabase } from '../supabase'

const trackingStatuses = [
  'Order Placed',
  'Confirmed',
  'Preparing',
  'Out for Delivery',
  'Delivered'
]

const cancellationReasons = [
  'Changed my mind',
  'Ordered by mistake',
  'Wrong delivery address',
  'Duplicate order',
  'Other'
]

const trackingIcons = ['📋', '✓', '👩‍🍳', '🛵', '🏠']

function Orders() {

  const { orders, refreshOrders } = useCart()

  const [refreshing, setRefreshing] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [selectedReason, setSelectedReason] = useState('')
  const [cancelling, setCancelling] = useState(false)
  const [cancelError, setCancelError] = useState('')

  useEffect(() => {
    refreshOrders()
  }, [refreshOrders])

  useEffect(() => {

    const handleFocus = () => {
      refreshOrders()
    }

    window.addEventListener('focus', handleFocus)

    return () => {
      window.removeEventListener('focus', handleFocus)
    }

  }, [refreshOrders])

  const handleRefresh = async () => {
    setRefreshing(true)
    await refreshOrders()
    setRefreshing(false)
  }

  const openCancelModal = (order) => {
    setSelectedOrder(order)
    setSelectedReason('')
    setCancelError('')
  }

  const closeCancelModal = () => {
    if (cancelling) return

    setSelectedOrder(null)
    setSelectedReason('')
    setCancelError('')
  }

  const handleCancelOrder = async () => {

    if (!selectedOrder || !selectedReason) {
      setCancelError('Please select a cancellation reason.')
      return
    }

    setCancelling(true)
    setCancelError('')

    const { error } = await supabase.rpc('cancel_my_order', {
      p_order_id: selectedOrder.orderId,
      p_reason: selectedReason
    })

    if (error) {
      setCancelError(error.message || 'Unable to cancel this order.')
      setCancelling(false)
      return
    }

    await refreshOrders()

    setCancelling(false)
    setSelectedOrder(null)
    setSelectedReason('')

  }

  return (
    <section className="orders-page premium-orders-page">

      <div className="orders-heading premium-orders-heading">
        <p className="orders-eyebrow">YOUR HOMEFEAST JOURNEY</p>
        <h1>Your Orders<span>.</span></h1>
        <span>Every homemade meal, just a little closer to you.</span>

        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="orders-refresh-btn"
        >
          {refreshing ? 'Refreshing...' : '↻ Refresh Orders'}
        </button>
      </div>

      {orders.length === 0 ? (

        <div className="orders-empty">
          <div className="orders-empty-icon">🛍️</div>
          <h2>Your food story starts here!</h2>
          <p>You haven't placed an order yet. Discover something delicious.</p>

          <Link to="/explore" className="orders-explore-btn">
            Explore Meals →
          </Link>
        </div>

      ) : (

        <div className="orders-list premium-orders-list">

          {[...orders].reverse().map((order) => {

            const currentStatus = trackingStatuses.indexOf(order.status)
            const isCancelled = order.status === 'Cancelled'

            const canCancel = [
              'Order Placed',
              'Confirmed'
            ].includes(order.status)

            return (
              <article className="order-card premium-order-card" key={order.orderId}>

                <div className="premium-order-top">
                  <div>
                    <p className="order-card-label">ORDER REFERENCE</p>
                    <h3>{order.orderId}</h3>
                    <p className="order-date">
                      Placed on {order.orderDate}
                    </p>
                  </div>

                  <span className={`premium-status status-${String(order.status).toLowerCase().replace(/\s+/g, '-')}`}>
                    {isCancelled ? '✕ ' : order.status === 'Delivered' ? '✓ ' : '● '}
                    {order.status}
                  </span>
                </div>

                <div className="order-tracking premium-order-tracking">

                  <div className="premium-section-heading">
                    <div>
                      <span className="premium-section-kicker">THE JOURNEY</span>
                      <h3>Track your order</h3>
                    </div>
                    <span className="tracking-package-icon">📦</span>
                  </div>

                  {isCancelled ? (

                    <div className="premium-cancelled-box">
                      <div className="cancelled-symbol">✕</div>
                      <div>
                        <strong>This order has been cancelled</strong>
                        <p>
                          Reason: {order.cancellationReason || 'Not provided'}
                        </p>
                      </div>
                    </div>

                  ) : (

                    <div className="premium-tracking-timeline">

                      {trackingStatuses.map((status, index) => {

                        const completed = currentStatus >= index
                        const current = currentStatus === index

                        return (
                          <div
                            className={`premium-tracking-step ${
                              completed ? 'completed' : 'upcoming'
                            } ${current ? 'current' : ''}`}
                            key={status}
                          >

                            <div className="premium-tracking-marker">
                              {completed ? '✓' : trackingIcons[index]}
                            </div>

                            <div className="premium-tracking-content">
                              <strong>{status}</strong>

                              {current && (
                                <span className="tracking-current-label">
                                  CURRENT STAGE
                                </span>
                              )}

                              {index === 0 && (
                                <p>We've received your order.</p>
                              )}

                              {index === 1 && (
                                <p>Your order has been confirmed.</p>
                              )}

                              {index === 2 && (
                                <p>Your homemade meal is being prepared.</p>
                              )}

                              {index === 3 && (
                                <p>Your meal is on its way to you.</p>
                              )}

                              {index === 4 && (
                                <p>Your meal has reached you. Enjoy!</p>
                              )}
                            </div>

                          </div>
                        )
                      })}

                    </div>

                  )}

                </div>

                <div className="premium-meals-section">
                  <div className="premium-section-heading">
                    <div>
                      <span className="premium-section-kicker">MADE WITH CARE</span>
                      <h3>Your meal selection</h3>
                    </div>
                  </div>

                  <div className="order-meals">

                    {(order.items || []).map((item, index) => (

                      <div className="order-meal" key={item.id || index}>
                        <img src={item.image} alt={item.name} />

                        <div>
                          <h4>{item.name}</h4>
                          <p>Quantity: {item.quantity}</p>
                        </div>

                        <strong>
                          ₹{item.price * item.quantity}
                        </strong>
                      </div>

                    ))}

                  </div>
                </div>

                <div className="premium-order-summary">

                  <div>
                    <span>Total Amount</span>
                    <h3>₹{order.total}</h3>
                  </div>

                  <div>
                    <span>Payment Method</span>
                    <strong>{order.customer?.payment || 'N/A'}</strong>
                  </div>

                </div>

                <div className="order-delivery premium-delivery">
                  <span className="premium-section-kicker">DELIVERING TO</span>
                  <strong>📍 {order.customer?.name || 'Customer'}</strong>
                  <p>
                    {order.customer?.address}, {order.customer?.city} -
                    {' '}{order.customer?.pincode}
                  </p>
                </div>

                {canCancel && (
                  <div className="premium-cancel-area">
                    <button
                      className="cancel-order-btn"
                      onClick={() => openCancelModal(order)}
                    >
                      Cancel Order
                    </button>
                    <p>Cancellation is available before preparation starts.</p>
                  </div>
                )}

              </article>
            )
          })}

        </div>

      )}

      {selectedOrder && (

        <div className="cancel-modal-overlay" onClick={closeCancelModal}>

          <div
            className="cancel-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-modal-title"
            onClick={(e) => e.stopPropagation()}
          >

            <button
              className="cancel-modal-close"
              onClick={closeCancelModal}
              disabled={cancelling}
              aria-label="Close cancellation dialog"
            >
              ×
            </button>

            <div className="cancel-modal-icon">↶</div>

            <span className="premium-section-kicker">ORDER CANCELLATION</span>
            <h2 id="cancel-modal-title">We're sorry to see you go!</h2>

            <p className="cancel-modal-description">
              Please tell us why you want to cancel order
              <strong> {selectedOrder.orderId}</strong>.
            </p>

            <div className="cancel-reasons">

              {cancellationReasons.map((reason) => (

                <label
                  className={`cancel-reason-option ${
                    selectedReason === reason ? 'selected' : ''
                  }`}
                  key={reason}
                >
                  <input
                    type="radio"
                    name="cancellationReason"
                    value={reason}
                    checked={selectedReason === reason}
                    onChange={() => setSelectedReason(reason)}
                    disabled={cancelling}
                  />

                  <span>{reason}</span>
                  <span className="reason-radio-mark">
                    {selectedReason === reason ? '✓' : ''}
                  </span>
                </label>

              ))}

            </div>

            {cancelError && (
              <p className="cancel-error">{cancelError}</p>
            )}

            <button
              className="confirm-cancel-btn"
              onClick={handleCancelOrder}
              disabled={cancelling || !selectedReason}
            >
              {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
            </button>

            <button
              className="keep-order-btn"
              onClick={closeCancelModal}
              disabled={cancelling}
            >
              Keep My Order
            </button>

          </div>

        </div>

      )}

    </section>
  )
}

export default Orders
