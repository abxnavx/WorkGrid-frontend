import { Link } from 'react-router-dom'
import { ArrowRight, ShieldCheck, Users } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export function AdminDashboardPage() {
  const { user } = useAuth()

  const fullName = user
    ? `${user.firstName} ${user.lastName}`.trim()
    : 'Administrator'

  return (
    <div className="container-fluid px-0">
      <div className="mb-4">
        <h1 className="h3 fw-bold mb-1">Welcome, {fullName}</h1>
        <p className="text-muted mb-0">
          WorkGrid AI-Powered Field Operations and Asset Management Platform.
        </p>
      </div>

      <div className="row g-4">
        <div className="col-12 col-lg-7">
          <section className="wg-card p-4 h-100">
            <div className="d-flex align-items-center gap-2 mb-3">
              <ShieldCheck
                size={20}
                style={{ color: 'var(--wg-teal)' }}
                aria-hidden="true"
              />
              <h2 className="h5 fw-semibold mb-0">Administrator Account</h2>
            </div>

            <p className="text-muted small mb-3">
              You are signed in with an active administrator session. Access
              tokens are held strictly in memory and validated by the WorkGrid
              backend.
            </p>

            {user && (
              <dl className="row mb-0 small">
                <dt className="col-sm-3 text-muted">Name</dt>
                <dd className="col-sm-9 fw-medium">{fullName}</dd>

                <dt className="col-sm-3 text-muted">Email</dt>
                <dd className="col-sm-9 fw-medium">{user.email}</dd>

                <dt className="col-sm-3 text-muted">Role</dt>
                <dd className="col-sm-9">
                  <span className="badge text-bg-dark">{user.role}</span>
                </dd>

                <dt className="col-sm-3 text-muted">Status</dt>
                <dd className="col-sm-9 mb-0">
                  <span className="badge text-bg-success">{user.status}</span>
                </dd>
              </dl>
            )}
          </section>
        </div>

        <div className="col-12 col-lg-5">
          <section className="wg-card p-4 h-100 d-flex flex-column justify-content-between">
            <div>
              <div className="d-flex align-items-center gap-2 mb-3">
                <Users
                  size={20}
                  style={{ color: 'var(--wg-teal)' }}
                  aria-hidden="true"
                />
                <h2 className="h5 fw-semibold mb-0">User Management</h2>
              </div>
              <p className="text-muted small mb-4">
                Create, update, paginate, and manage user account statuses via
                the WorkGrid Admin User Management API.
              </p>
            </div>

            <div>
              <Link
                to="/admin/users"
                className="btn wg-btn-primary btn-sm d-inline-flex align-items-center gap-2"
              >
                <span>Manage Users</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboardPage
