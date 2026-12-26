
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../CartContext'
import { supabase } from '../supabase'

function Checkout() {
  const { cart, placeOrder } = useCart()

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    pincode: '',
    payment: 'Cash on Delivery'
  })

  const [orderPlaced, setOrderPlaced] = useState(false)
  const [placedOrder, setPlacedOrder] = useState(null)
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [emailMessage, setEmailMessage] = useState('')

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (cart.length === 0) return

    try {
      setLoading(true)
      setErrorMessage('')
      setEmailMessage('')

      // Step 1: Save order in Supabase
      const newOrder = await placeOrder(formData)

      if (!newOrder) {
        throw new Error('Unable to place your order.')
      }

      // Step 2: Show order confirmation
      setPlacedOrder(newOrder)
      setOrderPlaced(true)

      // Step 3: Send confirmation email
      try {
        const { data, error } = await supabase.functions.invoke(
          'hyper-handler',
          {
            body: {
              orderId: newOrder.orderId
            }
          }
        )

        if (error) {
          console.error('Email error:', error)
          setEmailMessage(
            'Your order is confirmed, but the confirmation email could not be sent. Your order is safe.'
          )
        } else if (data?.success) {
          setEmailMessage(
            'Confirmation email sent to your registered email address.'
          )
        } else {
          setEmailMessage(
            data?.error ||
            'Your order is confirmed, but email delivery could not be verified.'
          )
        }

      } catch (emailError) {
        console.error('Email error:', emailError)
        setEmailMessage(
          'Your order is confirmed, but the confirmation email could not be sent.'
        )
      }

    } catch (error) {
      setErrorMessage(error.message || 'Something went wrong!')
    } finally {
      setLoading(false)
    }
  }

  if (cart.length === 0 && !orderPlaced) {
    return (
      <section className="checkout-page">
        <h1>Your cart is empty!</h1>
        <Link to="/explore">Explore Meals</Link>
      </section>
    )
  }

  if (orderPlaced) {
    return (
      <section className="checkout-success">

        <div className="success-icon">✓</div>

        <h1>Order Placed Successfully!</h1>

        <p>Thank you for choosing HomeFeast.</p>

        {emailMessage && (
          <p
            style={{
              background: '#fff4e8',
              padding: '12px',
              borderRadius: '8px',
              margin: '15px 0'
            }}
          >
            📧 {emailMessage}
          </p>
        )}

        <div className="confirmation-details">

          <h2>Order Details</h2>

          <p>
            <strong>Order ID:</strong> {placedOrder.orderId}
          </p>

          <p>
            <strong>Name:</strong> {placedOrder.customer.name}
          </p>

          <p>
            <strong>Phone:</strong> {placedOrder.customer.phone}
          </p>

          <p>
            <strong>Address:</strong> {placedOrder.customer.address},
            {' '}{placedOrder.customer.city} - {placedOrder.customer.pincode}
          </p>

          <h3>Ordered Meals</h3>

          {placedOrder.items.map((item, index) => (
            <p key={item.id || index}>
              {item.name} × {item.quantity} — ₹{item.price * item.quantity}
            </p>
          ))}

          <h3>Total Amount: ₹{placedOrder.total}</h3>

          <p>
            <strong>Payment:</strong> {placedOrder.customer.payment}
          </p>

          <p>
            <strong>Status:</strong> {placedOrder.status}
          </p>

        </div>

        <Link to="/explore" className="checkout-submit">
          Explore More Meals
        </Link>

      </section>
    )
  }

  return (
    <section className="checkout-page">

      <div className="checkout-heading">
        <p>ALMOST THERE!</p>
        <h1>Complete Your Order</h1>
        <span>Enter your details for home delivery.</span>
      </div>

      <div className="checkout-layout">

        <form className="checkout-form" onSubmit={handleSubmit}>

          <h2>Delivery Information</h2>

          <label>Full Name</label>
          <input
            type="text"
            name="name"
            placeholder="Enter your full name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <label>Mobile Number</label>
          <input
            type="tel"
            name="phone"
            placeholder="10-digit mobile number"
            pattern="[0-9]{10}"
            maxLength="10"
            value={formData.phone}
            onChange={handleChange}
            required
          />

          <label>Full Address</label>
          <textarea
            name="address"
            placeholder="House number, street, area..."
            rows="3"
            value={formData.address}
            onChange={handleChange}
            required
          />

          <div className="checkout-input-row">

            <div>
              <label>City</label>
              <input
                type="text"
                name="city"
                placeholder="Enter city"
                value={formData.city}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>PIN Code</label>
              <input
                type="text"
                name="pincode"
                placeholder="6-digit PIN"
                pattern="[0-9]{6}"
                maxLength="6"
                value={formData.pincode}
                onChange={handleChange}
                required
              />
            </div>

          </div>

          <h2 className="payment-heading">Payment Method</h2>

          <label className="payment-option">
            <input
              type="radio"
              name="payment"
              value="Cash on Delivery"
              checked={formData.payment === 'Cash on Delivery'}
              onChange={handleChange}
            />
            Cash on Delivery
          </label>

          <label className="payment-option">
            <input
              type="radio"
              name="payment"
              value="Demo UPI"
              checked={formData.payment === 'Demo UPI'}
              onChange={handleChange}
            />
            UPI (Demo Only)
          </label>

          <p className="checkout-demo-note">
            This is a demonstration checkout. No real online payment
            will be processed.
          </p>

          {errorMessage && (
            <p style={{ color: 'red', marginBottom: '12px' }}>
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            className="checkout-submit"
            disabled={loading}
          >
            {loading ? 'Placing Order...' : `Place Order · ₹${total}`}
          </button>

        </form>

        <div className="checkout-order-summary">

          <h2>Your Order</h2>

          {cart.map((item) => (
            <div className="checkout-meal" key={item.id}>

              <img src={item.image} alt={item.name} />

              <div>
                <h3>{item.name}</h3>
                <p>Quantity: {item.quantity}</p>
                <strong>₹{item.price * item.quantity}</strong>
              </div>

            </div>
          ))}

          <div className="checkout-total">
            <span>Subtotal</span>
            <strong>₹{total}</strong>
          </div>

          <div className="checkout-total">
            <span>Delivery Fee</span>
            <strong>₹0</strong>
          </div>

          <div className="checkout-grand-total">
            <span>Total Amount</span>
            <strong>₹{total}</strong>
          </div>

          <Link to="/cart" className="back-to-cart">
            ← Back to Cart
          </Link>

        </div>

      </div>
    </section>
  )
}

export default Checkout
