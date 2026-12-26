
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../supabase'
import './AdminDashboard.css'

function AdminDashboard() {
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    total_customers: 0,
    total_orders: 0,
    total_cooks: 0,
    pending_cooks: 0
  })

  useEffect(() => {
    const checkAdmin = async () => {
      const { data: { user }, error: userError } =
        await supabase.auth.getUser()

      if (userError || !user) {
        navigate('/login')
        return
      }

      const { data, error } = await supabase.rpc(
        'admin_dashboard_stats'
      )

      if (error) {
        console.error('Admin access error:', error.message)
        alert('Admin access nahi mila. Please check your account.')
        navigate('/')
        return
      }

      setStats(data)
      setLoading(false)
    }

    checkAdmin()
  }, [navigate])

  if (loading) {
    return <div className="admin-loading">Loading Admin Dashboard...</div>
  }

  return (
    <div className="admin-dashboard">

      <aside className="admin-sidebar">
        <h2>HomeFeast</h2>
        <p className="admin-label">ADMIN PANEL</p>

        <nav>
          <a href="#overview">📊 Overview</a>

          <Link to="/admin/applications">
            👩‍🍳 Cook Applications
          </Link>

          <a href="#customers">👥 Customers</a>

          <Link to="/admin/orders">
            📦 Orders Management
          </Link>

          <a href="#food">🍽️ Food Management</a>
        </nav>

        <button
          className="admin-back-btn"
          onClick={() => navigate('/')}
        >
          Back to Website
        </button>
      </aside>

      <main className="admin-main">

        <header className="admin-header">
          <div>
            <p>Welcome to HomeFeast</p>
            <h1>Admin Dashboard</h1>
          </div>

          <span className="admin-badge">Administrator</span>
        </header>

        <section id="overview">
          <h2>Overview</h2>

          <p className="admin-subtitle">
            Here's what's happening with your platform.
          </p>

          <div className="admin-stats">

            <div className="admin-stat-card">
              <span>👥</span>
              <p>Total Customers</p>
              <h2>{stats.total_customers}</h2>
            </div>

            <div className="admin-stat-card">
              <span>📦</span>
              <p>Total Orders</p>
              <h2>{stats.total_orders}</h2>
            </div>

            <div className="admin-stat-card">
              <span>👩‍🍳</span>
              <p>Total Cooks</p>
              <h2>{stats.total_cooks}</h2>
            </div>

            <div className="admin-stat-card">
              <span>⏳</span>
              <p>Pending Applications</p>
              <h2>{stats.pending_cooks}</h2>
            </div>

          </div>
        </section>

        <section className="admin-welcome-card">
          <h2>Welcome to your Admin Panel! 🎉</h2>

          <p>
            Manage your HomeFeast platform, monitor orders,
            review cook applications and take control of your business.
          </p>
        </section>

      </main>
    </div>
  )
}

export default AdminDashboard
