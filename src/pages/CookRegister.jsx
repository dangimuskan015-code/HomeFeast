
import { useState, useEffect, useCallback } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { supabase } from '../supabase'
import './CookRegister.css'

function CookRegister() {
  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    kitchen_name: '',
    address: '',
    city: '',
    experience: '',
    description: ''
  })

  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [applicationStatus, setApplicationStatus] = useState('Pending')

  const [authChecking, setAuthChecking] = useState(true)
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  // Fetch the latest application status
  const fetchApplication = useCallback(async (userId) => {
    const { data, error } = await supabase
      .from('cook_profiles')
      .select('id, status')
      .eq('user_id', userId)
      .maybeSingle()

    if (error) {
      console.error('Application fetch error:', error.message)
      setMessage('Could not load your application status.')
      return
    }

    if (data) {
      setSubmitted(true)
      setApplicationStatus(data.status)
      setMessage('Your cook application has already been submitted!')
    } else {
      setSubmitted(false)
    }
  }, [])

  // Check login and existing application
  useEffect(() => {
    const checkLogin = async () => {
      const {
        data: { user },
        error
      } = await supabase.auth.getUser()

      if (!error && user) {
        setIsLoggedIn(true)
        await fetchApplication(user.id)
      } else {
        setIsLoggedIn(false)
      }

      setAuthChecking(false)
    }

    checkLogin()
  }, [fetchApplication])

  // Refresh status when user returns to this page
  useEffect(() => {
    const handleFocus = async () => {
      const {
        data: { user }
      } = await supabase.auth.getUser()

      if (user) {
        await fetchApplication(user.id)
      }
    }

    window.addEventListener('focus', handleFocus)

    return () => {
      window.removeEventListener('focus', handleFocus)
    }
  }, [fetchApplication])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  // Submit cook registration
  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    const {
      data: { user },
      error: userError
    } = await supabase.auth.getUser()

    if (userError || !user) {
      setLoading(false)
      setIsLoggedIn(false)
      return
    }

    const { error } = await supabase
      .from('cook_profiles')
      .insert({
        user_id: user.id,
        ...formData
      })

    if (error) {
      setMessage(
        error.code === '23505'
          ? 'You have already submitted a cook application.'
          : error.message
      )
    } else {
      setSubmitted(true)
      setApplicationStatus('Pending')
      setMessage('Your cook application has been submitted!')
    }

    setLoading(false)
  }

  if (authChecking) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px' }}>
        Checking login...
      </div>
    )
  }

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />
  }

  return (
    <section className="cook-register-page">
      <div className="cook-register-layout">

        <div className="cook-register-visual">
          <div className="cook-visual-overlay">

            <span className="cook-visual-tag">
              HOMEFEAST PARTNER PROGRAM
            </span>

            <h1>
              Your Kitchen.
              <br />
              Your Passion.
              <br />
              <span>Your Business.</span>
            </h1>

            <p>
              Turn your love for cooking into an opportunity.
              Share your homemade food with people who love it.
            </p>

            <div className="cook-visual-points">
              <div>✓ Share your homemade food</div>
              <div>✓ Build your own food business</div>
              <div>✓ Become a HomeFeast partner</div>
            </div>

            <div className="cook-visual-footer">
              Made with love, served with happiness ❤️
            </div>

          </div>
        </div>

        <div className="cook-register-container">

          <div className="cook-register-header">
            <span>LET'S GET STARTED</span>
            <h2>Become a Home Chef 👩‍🍳</h2>
            <p>
              Tell us a little about yourself and your kitchen.
              We'll take it from here!
            </p>
          </div>

          {submitted ? (
            <div className="cook-success">
              <div className="success-icon">✓</div>

              <h2>Application Submitted!</h2>

              <p>{message}</p>

              <span>
                Your application status: {applicationStatus}
              </span>

              <Link to="/">Back to Home</Link>
            </div>
          ) : (

            <form
              className="cook-register-form"
              onSubmit={handleSubmit}
            >

              <div className="cook-form-grid">

                <div className="cook-field">
                  <label>Full Name *</label>
                  <input
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    required
                  />
                </div>

                <div className="cook-field">
                  <label>Mobile Number *</label>
                  <input
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                    pattern="[0-9]{10}"
                    maxLength="10"
                    required
                  />
                </div>

                <div className="cook-field">
                  <label>Kitchen / Business Name *</label>
                  <input
                    name="kitchen_name"
                    value={formData.kitchen_name}
                    onChange={handleChange}
                    placeholder="Your kitchen name"
                    required
                  />
                </div>

                <div className="cook-field">
                  <label>City *</label>
                  <input
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="Enter your city"
                    required
                  />
                </div>

              </div>

              <div className="cook-field">
                <label>Kitchen Address *</label>
                <textarea
                  name="address"
                  rows="3"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter complete kitchen address"
                  required
                />
              </div>

              <div className="cook-field">
                <label>Cooking Experience</label>
                <select
                  name="experience"
                  value={formData.experience}
                  onChange={handleChange}
                >
                  <option value="">Select experience</option>
                  <option value="Less than 1 year">Less than 1 year</option>
                  <option value="1-3 years">1-3 years</option>
                  <option value="3-5 years">3-5 years</option>
                  <option value="5+ years">5+ years</option>
                </select>
              </div>

              <div className="cook-field">
                <label>Tell us about your cooking</label>
                <textarea
                  name="description"
                  rows="4"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="What type of homemade food do you prepare?"
                />
              </div>

              {message && (
                <p className="cook-form-message">
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
              >
                {loading ? 'Submitting...' : 'Submit Application →'}
              </button>

              <p className="cook-login-note">
                Already registered? <Link to="/login">Login here</Link>
              </p>

            </form>
          )}

        </div>
      </div>
    </section>
  )
}

export default CookRegister
