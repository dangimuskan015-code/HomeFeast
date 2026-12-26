
import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import './Navbar.css'
import { useCart } from './CartContext'
import { supabase } from './supabase'

function Navbar() {
  const { cart } = useCart()

  const [user, setUser] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [isCook, setIsCook] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const navigate = useNavigate()

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  )

  useEffect(() => {
    let active = true

    const checkAccess = async (currentUser) => {
      if (!currentUser) {
        if (active) {
          setIsAdmin(false)
          setIsCook(false)
        }
        return
      }

      const [adminResult, cookResult] = await Promise.all([
        supabase.rpc('is_admin'),
        supabase
          .from('cook_profiles')
          .select('id')
          .eq('user_id', currentUser.id)
          .eq('status', 'Approved')
          .maybeSingle()
      ])

      if (active) {
        setIsAdmin(!adminResult.error && adminResult.data === true)
        setIsCook(!cookResult.error && !!cookResult.data)
      }
    }

    const getUser = async () => {
      const {
        data: { session }
      } = await supabase.auth.getSession()

      if (!active) return

      const currentUser = session?.user ?? null
      setUser(currentUser)
      await checkAccess(currentUser)
    }

    getUser()

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user ?? null

      setUser(currentUser)
      setIsAdmin(false)
      setIsCook(false)
      setProfileOpen(false)

      setTimeout(() => {
        checkAccess(currentUser)
      }, 0)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut()

    if (error) {
      alert(error.message)
      return
    }

    setUser(null)
    setIsAdmin(false)
    setIsCook(false)
    setProfileOpen(false)
    setSidebarOpen(false)

    alert('Logged out successfully!')
    navigate('/')
  }

  const userName =
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0]

  const closeMenus = () => {
    setSidebarOpen(false)
    setProfileOpen(false)
  }

  const navItems = [
    { to: '/', label: 'Home', icon: '⌂', end: true },
    { to: '/explore', label: 'Explore Foods', icon: '♨' },
    { to: '/explore-subscriptions', label: 'Meal Plans', icon: '▦' },
    { to: '/about', label: 'About Us', icon: 'ⓘ' },
    { to: '/contact', label: 'Contact Us', icon: '✉' }
  ]

  return (
    <>
      {/* LEFT SIDEBAR */}

      <aside className={`site-sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>

        <div className="sidebar-brand">
          <Link to="/" className="logo" onClick={closeMenus}>
            HomeFeast<span>.</span>
          </Link>

          <button
            className="sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            ×
          </button>

          <p>Good food. Homemade happiness.</p>
        </div>

        <div className="sidebar-section-label">
          MAIN MENU
        </div>

        <nav className="sidebar-navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={closeMenus}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
              }
            >
              <span className="sidebar-link-icon">{item.icon}</span>
              <span>{item.label}</span>
              <span className="sidebar-link-arrow">›</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">

          {!isCook && (
            <Link
              to="/cook-register"
              className="sidebar-chef-card"
              onClick={closeMenus}
            >
              <span className="chef-card-icon">♨</span>
              <span>
                <strong>Become a Home Chef</strong>
                <small>Share your homemade food</small>
              </span>
              <span className="chef-card-arrow">→</span>
            </Link>
          )}

          {(isCook || isAdmin) && (
            <div className="sidebar-role-links">
              {isCook && (
                <NavLink
                  to="/cook-dashboard"
                  onClick={closeMenus}
                  className="sidebar-role-link"
                >
                  <span>♨</span> Cook Dashboard
                </NavLink>
              )}

              {isAdmin && (
                <NavLink
                  to="/admin"
                  onClick={closeMenus}
                  className="sidebar-role-link admin-role-link"
                >
                  <span>✦</span> Admin Dashboard
                </NavLink>
              )}
            </div>
          )}

          <div className="sidebar-footer">
            <span>♡</span>
            Made with love at HomeFeast
          </div>

        </div>
      </aside>

      {/* MOBILE SIDEBAR OVERLAY */}

      {sidebarOpen && (
        <button
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
        />
      )}

      {/* TOP HEADER */}

      <header className="site-topbar">

        <div className="topbar-left">

          <button
            className="sidebar-menu-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle navigation"
          >
            ☰
          </button>

          <div className="topbar-welcome">
            <strong>
              {user ? `Welcome back, ${userName}!` : 'Welcome to HomeFeast!'}
            </strong>
            <span>Fresh homemade meals, just for you.</span>
          </div>

        </div>

        <div className="topbar-actions">

          <Link
            to="/cart"
            className="topbar-cart"
            aria-label="Shopping cart"
            onClick={closeMenus}
          >
            <span>🛒</span>
            <small>Cart</small>
            {cartCount > 0 && (
              <span className="topbar-cart-count">{cartCount}</span>
            )}
          </Link>

          <div className="profile-wrapper">

            <button
              type="button"
              className={`profile-toggle ${profileOpen ? 'profile-active' : ''}`}
              onClick={() => setProfileOpen(!profileOpen)}
              aria-label="Open profile menu"
              aria-expanded={profileOpen}
            >
              <svg
                viewBox="0 0 24 24"
                width="21"
                height="21"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="8" r="3.5" />
                <path d="M5 20c.7-3.5 3.1-5.3 7-5.3s6.3 1.8 7 5.3" />
              </svg>
              <span className="profile-chevron">⌄</span>
            </button>

            {profileOpen && (
              <div className="profile-dropdown">

                <div className="dropdown-heading">
                  <strong>{user ? userName : 'Welcome!'}</strong>
                  <span>{user ? 'Your account' : 'Explore HomeFeast'}</span>
                </div>

                <div className="dropdown-divider" />

                <Link to="/cart" className="dropdown-item" onClick={closeMenus}>
                  <span className="dropdown-icon">🛒</span>
                  <span>My Cart</span>
                  <span className="dropdown-count">{cartCount}</span>
                </Link>

                {user ? (
                  <>
                    <Link to="/orders" className="dropdown-item" onClick={closeMenus}>
                      <span className="dropdown-icon">📦</span>
                      <span>My Orders</span>
                    </Link>

                    <Link to="/subscriptions" className="dropdown-item" onClick={closeMenus}>
                      <span className="dropdown-icon">🍱</span>
                      <span>My Subscriptions</span>
                    </Link>

                    <Link to="/profile" className="dropdown-item" onClick={closeMenus}>
                      <span className="dropdown-icon">👤</span>
                      <span>My Profile</span>
                    </Link>

                    <div className="dropdown-divider" />

                    <button
                      type="button"
                      className="dropdown-item logout-item"
                      onClick={handleLogout}
                    >
                      <span className="dropdown-icon">↪</span>
                      <span>Logout</span>
                    </button>
                  </>
                ) : (
                  <Link to="/login" className="dropdown-login" onClick={closeMenus}>
                    Login / Sign Up
                  </Link>
                )}

              </div>
            )}

          </div>
        </div>
      </header>
    </>
  )
}

export default Navbar
