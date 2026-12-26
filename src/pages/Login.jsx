
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../supabase'

function Login() {
  const navigate = useNavigate()

  const [isSignup, setIsSignup] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  })

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            data: {
              full_name: formData.name
            }
          }
        })

        if (error) throw error

        if (data.session) {
          alert('Account created successfully!')
          navigate('/')
        } else {
          setMessage('Account created! Please check your email to verify your account.')
        }

      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password
        })

        if (error) throw error

        alert('Login Successful!')
        navigate('/')
      }

    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-container">

        <div className="auth-left">
          <span className="auth-brand">HomeFeast</span>

          <h1>
            {isSignup ? 'Join Our Food Community!' : 'Welcome Back!'}
          </h1>

          <p>
            {isSignup
              ? 'Create your account and discover delicious homemade meals.'
              : 'Login to explore fresh, homemade food and manage your orders.'}
          </p>

          <div className="auth-food-icon">🍲</div>

          <h3>Homemade Goodness, Delivered With Love.</h3>
        </div>

        <div className="auth-right">

          <div className="auth-heading">
            <h2>{isSignup ? 'Create Account' : 'Login'}</h2>

            <p>
              {isSignup
                ? 'Fill in your details to get started.'
                : 'Enter your details to continue.'}
            </p>
          </div>

          <form onSubmit={handleSubmit}>

            {isSignup && (
              <>
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter your name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </>
            )}

            <label>Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <label>Password</label>

            <div className="password-field">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                minLength="6"
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            {message && (
              <p style={{ color: '#d35400', marginTop: '10px' }}>
                {message}
              </p>
            )}

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading
                ? 'Please wait...'
                : isSignup
                  ? 'Create Account'
                  : 'Login'}
            </button>

          </form>

          <div className="auth-switch">
            {isSignup
              ? 'Already have an account?'
              : "Don't have an account?"}

            <button
              type="button"
              onClick={() => {
                setIsSignup(!isSignup)
                setMessage('')
                setFormData({
                  name: '',
                  email: '',
                  password: ''
                })
              }}
            >
              {isSignup ? ' Login' : ' Sign Up'}
            </button>
          </div>

          <Link to="/" className="auth-home-link">
            ← Back to Home
          </Link>

        </div>
      </div>
    </section>
  )
}

export default Login
