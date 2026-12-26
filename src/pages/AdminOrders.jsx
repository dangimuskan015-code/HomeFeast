
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabase'
import './AdminOrders.css'

const orderStatuses = [
  'Order Placed',
  'Confirmed',
  'Preparing',
  'Out for Delivery',
  'Delivered',
  'Cancelled'
]

function AdminOrders() {
  const navigate = useNavigate()

  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState(null)
  const [filter, setFilter] = useState('All')

  // Fetch orders
  const fetchOrders = async () => {
    setLoading(true)

    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Orders error:', error.message)
      alert('Orders load nahi ho paaye: ' + error.message)
    } else {
      setOrders(data || [])
    }

    setLoading(false)
  }

  // Verify admin access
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
        alert('Access denied! Admin only.')
        navigate('/', { replace: true })
        return
      }

      fetchOrders()
    }

    checkAdmin()
  }, [navigate])

  // Update order status
  const updateStatus = async (orderId, newStatus) => {
    const currentOrder = orders.find(order => order.id === orderId)

    if (!currentOrder || currentOrder.status === 'Cancelled') {
      return
    }

    const confirmed = window.confirm(
      `Change order status to ${newStatus}?`
    )

    if (!confirmed) return

    setUpdatingId(orderId)

    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', orderId)

    if (error) {
      alert('Status update failed: ' + error.message)
      console.error(error.message)
    } else {
      alert('Order status updated successfully!')
      await fetchOrders()
    }

    setUpdatingId(null)
  }

  const filteredOrders =
    filter === 'All'
      ? orders
      : orders.filter(order => order.status === filter)

  if (loading) {
    return <div className="orders-loading">Loading Orders...</div>
  }

  return (
    <div className="admin-orders-page">

      <div className="orders-header">
        <div>
          <p>HOMEFEAST ADMIN</p>
          <h1>Orders Management 📦</h1>
          <span>View and manage all customer orders.</span>
        </div>

        <button onClick={fetchOrders}>
          ↻ Refresh
        </button>
      </div>

      <div className="orders-summary">

        <div>
          <span>Total Orders</span>
          <h2>{orders.length}</h2>
        </div>

        <div>
          <span>Order Placed</span>
          <h2>
            {orders.filter(o => o.status === 'Order Placed').length}
          </h2>
        </div>

        <div>
          <span>Preparing</span>
          <h2>
            {orders.filter(o => o.status === 'Preparing').length}
          </h2>
        </div>

        <div>
          <span>Delivered</span>
          <h2>
            {orders.filter(o => o.status === 'Delivered').length}
          </h2>
        </div>

      </div>

      <div className="orders-filters">
        {['All', ...orderStatuses].map(status => (
          <button
            key={status}
            className={filter === status ? 'active' : ''}
            onClick={() => setFilter(status)}
          >
            {status}
          </button>
        ))}
      </div>

      <div className="admin-orders-list">

        {filteredOrders.length === 0 ? (
          <div className="orders-empty">
            <span>📦</span>
            <h3>No Orders Found</h3>
            <p>Customer orders will appear here.</p>
          </div>
        ) : (

          filteredOrders.map(order => {

            const customer =
              typeof order.customer === 'string'
                ? JSON.parse(order.customer)
                : order.customer || {}

            const items =
              typeof order.items === 'string'
                ? JSON.parse(order.items)
                : order.items || []

            const isCancelled = order.status === 'Cancelled'

            return (
              <div className="admin-order-card" key={order.id}>

                <div className="order-card-header">
                  <div>
                    <h3>Order #{order.order_id || order.id}</h3>
                    <p>
                      {order.order_date
                        ? new Date(order.order_date).toLocaleString()
                        : new Date(order.created_at).toLocaleString()}
                    </p>
                  </div>

                  <span className={`order-status ${String(order.status).toLowerCase().replace(/\s+/g, '-')}`}>
                    {order.status}
                  </span>
                </div>

                <div className="order-customer-details">
                  <h4>👤 Customer Details</h4>

                  <p><strong>Name:</strong> {customer.name || 'N/A'}</p>
                  <p><strong>Phone:</strong> {customer.phone || 'N/A'}</p>
                  <p><strong>Address:</strong> {customer.address || 'N/A'}</p>
                  <p><strong>City:</strong> {customer.city || 'N/A'}</p>
                  <p><strong>Pincode:</strong> {customer.pincode || 'N/A'}</p>
                  <p><strong>Payment:</strong> {customer.payment || 'N/A'}</p>
                </div>

                {isCancelled && (
                  <div className="admin-cancellation-details">
                    <h4>✕ Cancellation Details</h4>

                    <p>
                      <strong>Reason:</strong>{' '}
                      {order.cancellation_reason || 'Not provided'}
                    </p>

                    <p>
                      <strong>Cancelled On:</strong>{' '}
                      {order.cancelled_at
                        ? new Date(order.cancelled_at).toLocaleString()
                        : 'Date not available'}
                    </p>

                    <span className="admin-cancellation-note">
                      This order has been cancelled and cannot be reopened.
                    </span>
                  </div>
                )}

                <div className="order-items-section">
                  <h4>🍽️ Ordered Items</h4>

                  {items.map((item, index) => (
                    <div className="order-item" key={item.id || index}>

                      {item.image && (
                        <img src={item.image} alt={item.name} />
                      )}

                      <div>
                        <h4>{item.name}</h4>
                        <p>Cook: {item.cook || 'N/A'}</p>
                        <p>Quantity: {item.quantity}</p>
                        <p>Price: ₹{item.price}</p>
                      </div>

                    </div>
                  ))}
                </div>

                <div className="order-card-footer">
                  <div>
                    <span>Total Amount</span>
                    <h2>₹{order.total}</h2>
                  </div>

                  <div className="order-status-control">
                    <label>
                      {isCancelled ? 'Order Status' : 'Update Status'}
                    </label>

                    <select
                      value={order.status}
                      disabled={
                        isCancelled || updatingId === order.id
                      }
                      onChange={(e) =>
                        updateStatus(order.id, e.target.value)
                      }
                    >
                      {orderStatuses.map(status => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>

                    {isCancelled && (
                      <small className="cancelled-status-note">
                        Status locked
                      </small>
                    )}
                  </div>
                </div>

              </div>
            )
          })
        )}

      </div>
    </div>
  )
}

export default AdminOrders
