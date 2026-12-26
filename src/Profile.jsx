
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from './supabase'
import './Profile.css'

function Profile() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: ''
  })

  useEffect(() => {
    const getProfile = async () => {
      const { data: { user }, error } =
        await supabase.auth.getUser()

      if (error || !user) {
        setMessage('Please login to view your profile.')
        setMessageType('error')
        setLoading(false)
        return
      }

      setFormData({
        name: user.user_metadata?.full_name || '',
        email: user.email || '',
        phone: user.user_metadata?.phone || '',
        address: user.user_metadata?.address || ''
      })

      setLoading(false)
    }

    getProfile()
  }, [])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMessage('')

    const { error } = await supabase.auth.updateUser({
      data: {
        full_name: formData.name,
        phone: formData.phone,
        address: formData.address
      }
    })

    if (error) {
      setMessage(error.message)
      setMessageType('error')
    } else {
      setMessage('Your profile has been updated successfully!')
      setMessageType('success')
    }

    setSaving(false)
  }

  const initial = formData.name
    ? formData.name.charAt(0).toUpperCase()
    : 'U'

  if (loading) {
    return <div className="profile-loading">Loading your profile...</div>
  }

  if (!formData.email) {
    return (
      <div className="profile-loading">
        <h2>Please login first</h2>
        <p>{message}</p>
        <Link to="/login" className="profile-login-link">
          Login to HomeFeast
        </Link>
      </div>
    )
  }

  return (
    <section className="profile-dashboard">

      <aside className="profile-sidebar">
        <div className="profile-brand">
          HomeFeast<span>.</span>
          <small>YOUR FOOD, YOUR WAY</small>
        </div>

        <div className="sidebar-user">
          <div className="sidebar-avatar">{initial}</div>
          <h3>{formData.name || 'Food Lover'}</h3>
          <p>{formData.email}</p>
        </div>

        <p className="sidebar-label">MY ACCOUNT</p>

        <nav className="profile-navigation">
          <Link to="/profile" className="active">
            <span>▣</span> My Profile
          </Link>
          <Link to="/orders">
            <span>▤</span> My Orders
          </Link>
          <Link to="/cart">
            <span>🛒</span> My Cart
          </Link>
          <Link to="/explore">
            <span>⌕</span> Explore Foods
          </Link>
          <Link to="/">
            <span>⌂</span> Back to Home
          </Link>
        </nav>

        <div className="sidebar-note">
          <span>🍱</span>
          <h4>Homemade happiness!</h4>
          <p>Fresh meals, made with love.</p>
        </div>
      </aside>

      <main className="profile-main">

        <div className="profile-topbar">
          <div>
            <p className="profile-eyebrow">HOMEFEAST / MY ACCOUNT</p>
            <h1>My Profile</h1>
            <p className="profile-subtitle">
              Manage your personal details and delivery information.
            </p>
          </div>
          <div className="profile-top-icon">♡</div>
        </div>

        <div className="profile-welcome-card">
          <div>
            <span>YOUR HOMEFEAST SPACE</span>
            <h2>Hello, {formData.name || 'Food Lover'}! 👋</h2>
            <p>Your account, your preferences, all in one place.</p>
          </div>
          <div className="welcome-food-icon">🍲</div>
        </div>

        <div className="profile-content-grid">

          <div className="profile-info-card">
            <div className="card-heading">
              <div>
                <span className="card-kicker">ACCOUNT DETAILS</span>
                <h2>Personal Information</h2>
              </div>
              <div className="card-heading-icon">✎</div>
            </div>

            <form className="profile-form" onSubmit={handleSubmit}>

              <div className="profile-field">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className="profile-field">
                <label>Email Address</label>
                <input
                  type="email"
                  value={formData.email}
                  readOnly
                />
                <small>Your registered email cannot be changed here.</small>
              </div>

              <div className="profile-field">
                <label>Mobile Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  pattern="[0-9]{10}"
                  maxLength="10"
                  placeholder="Enter 10-digit mobile number"
                />
              </div>

              <div className="profile-field">
                <label>Delivery Address</label>
                <textarea
                  name="address"
                  rows="4"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter your complete delivery address"
                />
              </div>

              {message && (
                <p className={`profile-message ${messageType}`}>
                  {message}
                </p>
              )}

              <button
                type="submit"
                className="profile-save-btn"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Changes →'}
              </button>

            </form>
          </div>

          <div className="profile-side-cards">

            <div className="profile-tip-card">
              <span className="tip-icon">📍</span>
              <h3>Delivery Made Easy</h3>
              <p>
                Keep your delivery address updated for a smoother
                ordering experience.
              </p>
              <Link to="/explore">Explore meals →</Link>
            </div>

            <div className="profile-order-card">
              <span className="tip-icon">🧾</span>
              <h3>Your Orders</h3>
              <p>Want to check your previous food orders?</p>
              <Link to="/orders">View my orders →</Link>
            </div>

          </div>

        </div>

        <p className="profile-footer">
          Made with ♡ for food lovers · HomeFeast
        </p>

      </main>
    </section>
  )
}

export default Profile
