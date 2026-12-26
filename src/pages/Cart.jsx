
import { Link } from 'react-router-dom'
import { useCart } from '../CartContext'

function Cart() {
  const { cart, removeFromCart, updateQuantity } = useCart()

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )

  const buttonStyle = {
    width: '42px',
    height: '42px',
    minWidth: '42px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e87935',
    color: '#ffffff',
    border: '2px solid #e87935',
    borderRadius: '9px',
    fontSize: '25px',
    fontWeight: 'bold',
    cursor: 'pointer',
    lineHeight: 1
  }

  const quantityStyle = {
    fontSize: '20px',
    fontWeight: 'bold',
    minWidth: '30px',
    textAlign: 'center',
    color: '#30251f'
  }

  if (cart.length === 0) {
    return (
      <section className="cart-page">
        <div className="empty-cart">
          <div className="empty-cart-icon">🛒</div>
          <h1>Your Cart is Empty</h1>
          <p>Looks like you haven't added any delicious meals yet.</p>
          <Link to="/explore" className="cart-explore-btn">
            Explore Meals
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className="cart-page">

      <div className="cart-heading">
        <p>YOUR SELECTION</p>
        <h1>My Shopping Cart</h1>
        <span>{cart.length} different meal(s) in your cart</span>
      </div>

      <div className="cart-layout">

        <div className="cart-items">

          {cart.map((item) => (
            <div className="cart-item" key={item.id}>

              <img src={item.image} alt={item.name} />

              <div className="cart-item-info">
                

                <h3>{item.name}</h3>
                <p>{item.type || 'Homemade Meal'}</p>

                <strong>₹{item.price}</strong>

                {/* QUANTITY CONTROLS */}

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '15px',
                    marginTop: '18px',
                    visibility: 'visible'
                  }}
                >

                  <button
                    type="button"
                    style={{
                      ...buttonStyle,
                      opacity: item.quantity <= 1 ? 0.5 : 1
                    }}
                    onClick={() =>
                      updateQuantity(item.id, item.quantity - 1)
                    }
                    disabled={item.quantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>

                  <span style={quantityStyle}>
                    {item.quantity}
                  </span>

                  <button
                    type="button"
                    style={buttonStyle}
                    onClick={() =>
                      updateQuantity(item.id, item.quantity + 1)
                    }
                    aria-label="Increase quantity"
                  >
                    +
                  </button>

                </div>

              </div>

              <div className="cart-item-actions">

                <strong>
                  ₹{item.price * item.quantity}
                </strong>

                <button
                  type="button"
                  className="remove-btn"
                  onClick={() => removeFromCart(item.id)}
                >
                  Remove
                </button>

              </div>

            </div>
          ))}

        </div>

        {/* ORDER SUMMARY */}

        <div className="cart-summary">

          <h2>Order Summary</h2>

          <div className="summary-row">
            <span>Subtotal</span>
            <span>₹{total}</span>
          </div>

          <div className="summary-row">
            <span>Delivery Fee</span>
            <span>₹0</span>
          </div>

          <div className="summary-total">
            <span>Total Amount</span>
            <strong>₹{total}</strong>
          </div>

          <Link to="/checkout" className="checkout-btn">
  Proceed to Checkout →
</Link>

          <Link to="/explore" className="continue-shopping">
            Continue Shopping
          </Link>

        </div>

      </div>

    </section>
  )
}

export default Cart
