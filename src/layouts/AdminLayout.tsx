import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  function handleLogout(): void {
    logout()
    navigate('/admin/login', { replace: true })
  }

  function closeSidebar(): void {
    setSidebarOpen(false)
  }

  const displayName = user
    ? `${user.firstName} ${user.lastName}`.trim()
    : 'Administrator'

  return (
    <div className="wg-admin-wrapper">
      {sidebarOpen && (
        <div
          className="wg-sidebar-backdrop d-lg-none"
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      <aside
        className={`wg-sidebar ${sidebarOpen ? 'is-open' : ''}`}
        aria-label="Admin navigation"
      >
        <div className="d-flex align-items-center justify-content-between px-3 py-3 border-bottom border-white border-opacity-10">
          <div className="d-flex align-items-center gap-2">
            <span className="wg-brand-badge" style={{ width: 36, height: 36 }}>
              <ShieldCheck size={20} aria-hidden="true" />
            </span>
            <div>
              <div className="fw-bold text-white lh-1">WorkGrid</div>
              <small className="text-white-50">Admin Portal</small>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-sm text-white-50 d-lg-none"
            onClick={closeSidebar}
            aria-label="Close navigation menu"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <nav className="p-3 d-flex flex-column gap-1 flex-grow-1">
          <NavLink
            to="/admin/dashboard"
            onClick={closeSidebar}
            className={({ isActive }) =>
              `wg-nav-link ${isActive ? 'active' : ''}`
            }
          >
            <LayoutDashboard size={18} aria-hidden="true" />
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/admin/users"
            onClick={closeSidebar}
            className={({ isActive }) =>
              `wg-nav-link ${isActive ? 'active' : ''}`
            }
          >
            <Users size={18} aria-hidden="true" />
            <span>User Management</span>
          </NavLink>
        </nav>

        <div className="p-3 border-top border-white border-opacity-10 small text-white-50">
          WorkGrid Field Operations
        </div>
      </aside>

      <div className="wg-main-area">
        <header className="wg-topbar">
          <div className="d-flex align-items-center gap-3">
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm d-lg-none"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={sidebarOpen}
            >
              <Menu size={18} aria-hidden="true" />
            </button>
            <span className="fw-semibold text-secondary small text-uppercase d-none d-sm-inline">
              Administration Console
            </span>
          </div>

          <div className="d-flex align-items-center gap-3">
            {user && (
              <div className="text-end d-none d-sm-block">
                <div className="fw-semibold small lh-sm">{displayName}</div>
                <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                  {user.email}
                </div>
              </div>
            )}

            <button
              type="button"
              className="btn btn-outline-danger btn-sm d-inline-flex align-items-center gap-2"
              onClick={handleLogout}
            >
              <LogOut size={15} aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <main className="wg-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
