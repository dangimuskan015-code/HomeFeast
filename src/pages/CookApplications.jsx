
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabase'
import './CookApplications.css'

function CookApplications() {
  const navigate = useNavigate()

  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState(null)
  const [filter, setFilter] = useState('All')

  // Check whether the logged-in user is an admin
  useEffect(() => {
    const checkAdmin = async () => {
      const {
        data: { user },
        error: userError
      } = await supabase.auth.getUser()

      if (userError || !user) {
        navigate('/login', { replace: true })
        return
      }

      const { data: isAdmin, error: adminError } =
        await supabase.rpc('is_admin')

      if (adminError || !isAdmin) {
        alert('Access denied! Only admins can view this page.')
        navigate('/', { replace: true })
        return
      }

      fetchApplications()
    }

    checkAdmin()
  }, [navigate])

  // Fetch all cook applications
  const fetchApplications = async () => {
    setLoading(true)

    const { data, error } = await supabase
      .from('cook_profiles')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Applications error:', error.message)
      alert('Applications load nahi ho paayi: ' + error.message)
    } else {
      setApplications(data || [])
    }

    setLoading(false)
  }

  // Approve or reject an application
  const updateStatus = async (id, newStatus) => {
    const confirmed = window.confirm(
      `Are you sure you want to ${newStatus} this application?`
    )

    if (!confirmed) return

    setUpdatingId(id)

    const { error } = await supabase
      .from('cook_profiles')
      .update({ status: newStatus })
      .eq('id', id)

    if (error) {
      alert('Status update failed: ' + error.message)
    } else {
      alert(`Application ${newStatus} successfully!`)
      await fetchApplications()
    }

    setUpdatingId(null)
  }

  const filteredApplications =
    filter === 'All'
      ? applications
      : applications.filter(app => app.status === filter)

  if (loading) {
    return <div className="cook-app-loading">Verifying Admin Access...</div>
  }

  return (
    <div className="cook-app-page">

      <div className="cook-app-header">
        <div>
          <p>HOMEFEAST ADMIN</p>
          <h1>Cook Applications</h1>
          <span>Review and manage your home chef applications.</span>
        </div>

        <button onClick={fetchApplications}>
          ↻ Refresh
        </button>
      </div>

      <div className="cook-app-summary">
        <div>
          <span>Total Applications</span>
          <h2>{applications.length}</h2>
        </div>

        <div>
          <span>Pending</span>
          <h2>{applications.filter(a => a.status === 'Pending').length}</h2>
        </div>

        <div>
          <span>Approved</span>
          <h2>{applications.filter(a => a.status === 'Approved').length}</h2>
        </div>

        <div>
          <span>Rejected</span>
          <h2>{applications.filter(a => a.status === 'Rejected').length}</h2>
        </div>
      </div>

      <div className="cook-app-filter">
        {['All', 'Pending', 'Approved', 'Rejected'].map(status => (
          <button
            key={status}
            className={filter === status ? 'active' : ''}
            onClick={() => setFilter(status)}
          >
            {status}
          </button>
        ))}
      </div>

      <div className="cook-app-list">
        {filteredApplications.length === 0 ? (
          <div className="cook-app-empty">
            <span>👩‍🍳</span>
            <h3>No Applications Found</h3>
            <p>Applications will appear here when someone registers.</p>
          </div>
        ) : (
          filteredApplications.map(app => (
            <div className="cook-app-card" key={app.id}>

              <div className="cook-app-card-top">
                <div>
                  <h3>{app.full_name}</h3>
                  <p>{app.kitchen_name}</p>
                </div>

                <span className={`status-badge ${app.status.toLowerCase()}`}>
                  {app.status}
                </span>
              </div>

              <div className="cook-app-details">
                <p><strong>Phone:</strong> {app.phone}</p>
                <p><strong>City:</strong> {app.city}</p>
                <p><strong>Address:</strong> {app.address}</p>
                <p><strong>Experience:</strong> {app.experience || 'Not provided'}</p>
              </div>

              {app.description && (
                <div className="cook-app-description">
                  <strong>About the Kitchen:</strong>
                  <p>{app.description}</p>
                </div>
              )}

              <div className="cook-app-actions">
                {app.document_url && (
                  <a
                    href={app.document_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View Document ↗
                  </a>
                )}

                {app.status === 'Pending' && (
                  <>
                    <button
                      className="approve-btn"
                      disabled={updatingId === app.id}
                      onClick={() => updateStatus(app.id, 'Approved')}
                    >
                      {updatingId === app.id ? 'Updating...' : '✓ Approve'}
                    </button>

                    <button
                      className="reject-btn"
                      disabled={updatingId === app.id}
                      onClick={() => updateStatus(app.id, 'Rejected')}
                    >
                      ✕ Reject
                    </button>
                  </>
                )}
              </div>

            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default CookApplications
