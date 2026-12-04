import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { ApiRequestError } from '../../services/api'

interface FieldErrors {
  email?: string
  password?: string
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function resolveSafeAdminRedirect(state: unknown): string {
  if (
    typeof state === 'object' &&
    state !== null &&
    'from' in state &&
    typeof (state as { from?: { pathname?: unknown } }).from?.pathname ===
      'string'
  ) {
    const candidate = (state as { from: { pathname: string } }).from.pathname
    if (candidate.startsWith('/admin/') && candidate !== '/admin/login') {
      return candidate
    }
  }
  return '/admin/dashboard'
}

export function AdminLoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})

  function validateInputs(): boolean {
    const nextErrors: FieldErrors = {}
    const trimmedEmail = email.trim()

    if (!trimmedEmail) {
      nextErrors.email = 'Email is required.'
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.'
    } else if (trimmedEmail.length > 150) {
      nextErrors.email = 'Email must not exceed 150 characters.'
    }

    if (!password) {
      nextErrors.password = 'Password is required.'
    }

    setFieldErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    if (isSubmitting) {
      return
    }

    setFormError(null)
    if (!validateInputs()) {
      return
    }

    setIsSubmitting(true)
    try {
      await login({
        email: email.trim(),
        password,
      })

      const targetPath = resolveSafeAdminRedirect(location.state)
      navigate(targetPath, { replace: true })
    } catch (error: unknown) {
      if (error instanceof ApiRequestError) {
        if (error.fieldErrors) {
          setFieldErrors({
            email: error.fieldErrors.email,
            password: error.fieldErrors.password,
          })
        }
        setFormError(error.message)
      } else if (error instanceof Error) {
        setFormError(error.message)
      } else {
        setFormError('Unable to sign in. Please try again.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="wg-auth-shell">
      <aside className="wg-auth-brand-panel d-none d-lg-flex">
        <div>
          <div className="d-flex align-items-center gap-3 mb-5">
            <span className="wg-brand-badge">
              <ShieldCheck size={24} aria-hidden="true" />
            </span>
            <div>
              <div className="fw-bold fs-4 lh-1">WorkGrid</div>
              <small className="text-white-50">Administration Console</small>
            </div>
          </div>

          <h1 className="display-6 fw-bold mb-3">
            Field Operations &amp; Asset Management
          </h1>
          <p className="text-white-50 fs-6 mb-0" style={{ maxWidth: '34ch' }}>
            Centralized administration portal for managing workforce accounts,
            access controls, and operational infrastructure.
          </p>
        </div>

        <div className="border-top border-white border-opacity-10 pt-3 small text-white-50">
          Authorized administrators only. Sessions are secured with short-lived
          JWT authentication.
        </div>
      </aside>

      <main className="wg-auth-form-panel">
        <div className="wg-card-elevated wg-auth-card p-4 p-sm-5">
          <div className="d-flex d-lg-none align-items-center gap-2 mb-4">
            <span className="wg-brand-badge">
              <ShieldCheck size={22} aria-hidden="true" />
            </span>
            <div>
              <div className="fw-bold fs-5 lh-1">WorkGrid</div>
              <small className="text-muted">Admin Console</small>
            </div>
          </div>

          <div className="mb-4">
            <h2 className="h4 fw-bold mb-1">Administrator Sign In</h2>
            <p className="text-muted small mb-0">
              Enter your administrator credentials to access WorkGrid.
            </p>
          </div>

          {formError && (
            <div
              className="alert alert-danger d-flex align-items-start gap-2 py-2 px-3 small"
              role="alert"
              aria-live="polite"
            >
              <AlertCircle
                size={16}
                className="flex-shrink-0 mt-1"
                aria-hidden="true"
              />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="admin-email" className="form-label wg-form-label">
                Email Address
              </label>
              <div className="input-group wg-input-group has-validation">
                <span className="input-group-text wg-input-group-text">
                  <Mail size={16} aria-hidden="true" />
                </span>
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  autoFocus
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: undefined }))
                    }
                  }}
                  disabled={isSubmitting}
                  placeholder="admin@workgrid.com"
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={
                    fieldErrors.email ? 'admin-email-error' : undefined
                  }
                  className={`form-control ${fieldErrors.email ? 'is-invalid' : ''}`}
                  required
                />
                {fieldErrors.email && (
                  <div id="admin-email-error" className="invalid-feedback">
                    {fieldErrors.email}
                  </div>
                )}
              </div>
            </div>

            <div className="mb-4">
              <label
                htmlFor="admin-password"
                className="form-label wg-form-label"
              >
                Password
              </label>
              <div className="input-group wg-input-group has-validation">
                <span className="input-group-text wg-input-group-text">
                  <Lock size={16} aria-hidden="true" />
                </span>
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        password: undefined,
                      }))
                    }
                  }}
                  disabled={isSubmitting}
                  placeholder="Enter your password"
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={
                    fieldErrors.password ? 'admin-password-error' : undefined
                  }
                  className={`form-control ${fieldErrors.password ? 'is-invalid' : ''}`}
                  required
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary border-start-0"
                  style={{ borderColor: 'var(--wg-border)' }}
                  onClick={() => setShowPassword((prev) => !prev)}
                  disabled={isSubmitting}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                >
                  {showPassword ? (
                    <EyeOff size={16} aria-hidden="true" />
                  ) : (
                    <Eye size={16} aria-hidden="true" />
                  )}
                </button>
                {fieldErrors.password && (
                  <div id="admin-password-error" className="invalid-feedback">
                    {fieldErrors.password}
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="btn wg-btn-primary w-100 d-inline-flex align-items-center justify-content-center gap-2"
              disabled={isSubmitting}
            >
              {isSubmitting && (
                <span
                  className="spinner-border spinner-border-sm"
                  role="status"
                  aria-hidden="true"
                />
              )}
              <span>{isSubmitting ? 'Signing in...' : 'Sign In'}</span>
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}

export default AdminLoginPage
