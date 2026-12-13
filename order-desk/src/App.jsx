import { useEffect, useState, useCallback } from 'react'
import './App.css'

const API_URL = 'http://localhost:4000'
const API_KEY = 'desk-demo-key'
const PAGE_SIZE = 50

function App() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [sort, setSort] = useState('createdAt')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [updating, setUpdating] = useState(false)
  const [darkMode, setDarkMode] = useState(false)

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  const headers = {
    Authorization: `Bearer ${API_KEY}`,
  }

  const loadOrders = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true)
    setError('')

    try {
      const params = new URLSearchParams({
        q: search,
        status,
        sort,
        dir: 'desc',
        page: String(page),
        pageSize: String(PAGE_SIZE),
      })

      const response = await fetch(`${API_URL}/orders?${params}`, {
        headers,
      })

      if (!response.ok) {
        throw new Error(`Unable to load orders (${response.status})`)
      }

      const data = await response.json()
      setOrders(data.orders)
      setTotal(data.total)
    } catch (err) {
      setError(err.message)
    } finally {
      if (showLoading) setLoading(false)
    }
  }, [search, status, sort, page])

  useEffect(() => {
    loadOrders()
  }, [loadOrders])

  // Check for new orders every 15 seconds.
  useEffect(() => {
    const timer = setInterval(() => {
      loadOrders(false)
    }, 15000)

    return () => clearInterval(timer)
  }, [loadOrders])

  async function openOrder(id) {
    try {
      const response = await fetch(`${API_URL}/orders/${id}`, {
        headers,
      })

      if (!response.ok) throw new Error('Unable to load order details')

      setSelectedOrder(await response.json())
    } catch (err) {
      alert(err.message)
    }
  }

  async function markAsFulfilled() {
    if (!selectedOrder || selectedOrder.status !== 'paid' || updating) return

    setUpdating(true)

    try {
      const response = await fetch(
        `${API_URL}/orders/${selectedOrder.id}`,
        {
          method: 'PATCH',
          headers: {
            ...headers,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            status: 'fulfilled',
            version: selectedOrder.version,
          }),
        }
      )

      if (!response.ok) {
        throw new Error(`Update failed (${response.status})`)
      }

      const updated = await response.json()
      setSelectedOrder(updated)
      await loadOrders(false)
    } catch (err) {
      alert(err.message)
    } finally {
      setUpdating(false)
    }
  }

  function formatMoney(amount) {
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: 'GBP',
    }).format(amount)
  }

  function formatDate(date) {
    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(date))
  }

  async function exportOrders() {
    try {
      const allOrders = []
      const pages = Math.ceil(total / PAGE_SIZE)

      for (let currentPage = 1; currentPage <= pages; currentPage++) {
        const params = new URLSearchParams({
          q: search,
          status,
          sort,
          dir: 'desc',
          page: String(currentPage),
          pageSize: String(PAGE_SIZE),
        })

        const response = await fetch(`${API_URL}/orders?${params}`, {
          headers,
        })

        if (!response.ok) throw new Error('Could not export orders')

        const data = await response.json()
        allOrders.push(...data.orders)
      }

      const rows = [
        ['Order Number', 'Customer', 'Items', 'Total GBP', 'Status', 'Date'],
        ...allOrders.map(order => [
          order.number,
          order.customerName,
          order.itemCount,
          order.total,
          order.status,
          formatDate(order.createdAt),
        ]),
      ]

      const csv = rows.map(row =>
        row.map(value =>
          `"${String(value ?? '').replace(/"/g, '""')}"`
        ).join(',')
      ).join('\r\n')

      const blob = new Blob(['\uFEFF' + csv], {
        type: 'text/csv;charset=utf-8;',
      })

      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'kerbwise-orders.csv'
      link.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <main className={`app ${darkMode ? 'dark-mode' : ''}`}>
      <header className="topbar">
        <div>
          <h1>Kerbwise</h1>
          <p>Order management desk</p>
        </div>

        <div className="header-actions">
          <span className="order-count">{total} orders</span>
          <button onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? 'Light mode' : 'Dark mode'}
          </button>
        </div>
      </header>

      {selectedOrder && (
        <section className="order-details" aria-label="Order details">
          <h2>Order #{selectedOrder.number}</h2>
          <p><strong>Customer:</strong> {selectedOrder.customerName}</p>
          <p><strong>Status:</strong> {selectedOrder.status}</p>
          <p><strong>Total:</strong> {formatMoney(selectedOrder.total)}</p>
          <p><strong>Date:</strong> {formatDate(selectedOrder.createdAt)}</p>

          <h3>Items</h3>
          {selectedOrder.lines?.map((line, index) => (
            <p key={index}>
              {line.name} — Qty: {line.qty} — {formatMoney(line.lineTotal)}
            </p>
          ))}

          {selectedOrder.address && (
            <p>
              <strong>Address:</strong>{' '}
              {selectedOrder.address.line1}, {selectedOrder.address.area}
            </p>
          )}

          {selectedOrder.notes && (
            <p><strong>Notes:</strong> {selectedOrder.notes}</p>
          )}

          {selectedOrder.status === 'paid' && (
            <button onClick={markAsFulfilled} disabled={updating}>
              {updating ? 'Updating...' : 'Mark as fulfilled'}
            </button>
          )}

          <button onClick={() => setSelectedOrder(null)}>
            Close details
          </button>
        </section>
      )}

      <section className="dashboard">
        <div className="section-heading">
          <div>
            <h2>Orders</h2>
            <p>Manage and track shop orders.</p>
          </div>
        </div>

        <div className="toolbar">
          <input
            type="search"
            placeholder="Search customer or order number..."
            value={search}
            aria-label="Search orders"
            onChange={event => {
              setSearch(event.target.value)
              setPage(1)
            }}
          />

          <select
            value={status}
            aria-label="Filter by status"
            onChange={event => {
              setStatus(event.target.value)
              setPage(1)
            }}
          >
            <option value="">All statuses</option>
            <option value="new">New</option>
            <option value="paid">Paid</option>
            <option value="fulfilled">Fulfilled</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={sort}
            aria-label="Sort orders"
            onChange={event => setSort(event.target.value)}
          >
            <option value="createdAt">Date</option>
            <option value="total">Total amount</option>
            <option value="customer">Customer</option>
            <option value="status">Status</option>
          </select>
        </div>

        <div className="dashboard-actions">
          <button onClick={exportOrders} disabled={total === 0}>
            Export all matching orders to CSV
          </button>
          <button onClick={() => loadOrders()} disabled={loading}>
            {loading ? 'Refreshing...' : 'Refresh orders'}
          </button>
        </div>

        {loading && <p role="status">Loading orders...</p>}
        {error && <p role="alert">{error}</p>}

        {!loading && !error && orders.length === 0 && (
          <p>No orders match your search.</p>
        )}

        {!loading && !error && orders.length > 0 && (
          <>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>

                <tbody>
                  {orders.map(order => (
                    <tr key={order.id}>
                      <td>
                        <button
                          className="order-link"
                          onClick={() => openOrder(order.id)}
                        >
                          #{order.number}
                        </button>
                      </td>
                      <td>{order.customerName}</td>
                      <td>{order.itemCount}</td>
                      <td>{formatMoney(order.total)}</td>
                      <td>
                        <span className={`status ${order.status}`}>
                          {order.status}
                        </span>
                      </td>
                      <td>{formatDate(order.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pagination">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
                Previous
              </button>
              <span>Page {page} of {totalPages}</span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
              >
                Next
              </button>
            </div>
          </>
        )}
      </section>
    </main>
  )
}

export default App

