import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  UserPlus,
} from 'lucide-react'
import {
  EMAIL_REGEX,
  normalizeOptionalInput,
  validateProfileFields,
} from '../../../components/admin/userFormUtils'
import { ApiRequestError } from '../../../services/api'
import { userService } from '../../../services/userService'

interface CreateUserFieldErrors {
  firstName?: string
  lastName?: string
  email?: string
  password?: string
  phone?: string
  profileImage?: string
}

export function CreateUserPage() {
  const navigate = useNavigate()

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [profileImage, setProfileImage] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<CreateUserFieldErrors>({})

  function validateForm(): boolean {
    const errors: CreateUserFieldErrors = validateProfileFields({
      firstName,
      lastName,
      phone,
      profileImage,
    })

    const trimmedEmail = email.trim()
    if (!trimmedEmail) {
      errors.email = 'Email is required.'
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Please provide a valid email address.'
    } else if (trimmedEmail.length > 150) {
      errors.email = 'Email must not exceed 150 characters.'
    }

    if (!password) {
      errors.password = 'Password is required.'
    } else if (password.length < 12 || password.length > 72) {
      errors.password = 'Password must be between 12 and 72 characters.'
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    if (isSubmitting) {
      return
    }

    setFormError(null)
    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)
    try {
      const createdUser = await userService.createUser({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        password,
        phone: normalizeOptionalInput(phone),
        profileImage: normalizeOptionalInput(profileImage),
      })

      navigate(`/admin/users/${createdUser.id}`, {
        replace: true,
        state: {
          successMessage: `User ${createdUser.firstName} ${createdUser.lastName} was created successfully.`,
        },
      })
    } catch (error: unknown) {
      if (error instanceof ApiRequestError) {
        if (error.fieldErrors) {
          setFieldErrors({
            firstName: error.fieldErrors.firstName,
            lastName: error.fieldErrors.lastName,
            email: error.fieldErrors.email,
            password: error.fieldErrors.password,
            phone: error.fieldErrors.phone,
            profileImage: error.fieldErrors.profileImage,
          })
        }
        setFormError(error.message)
      } else {
        setFormError('Unable to create user. Please try again.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="container-fluid px-0">
      <div className="mb-3">
        <Link
          to="/admin/users"
          className="btn btn-link text-decoration-none px-0 text-secondary small d-inline-flex align-items-center gap-1"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to Users</span>
        </Link>
      </div>

      <div className="wg-card p-4" style={{ maxWidth: '760px' }}>
        <div className="d-flex align-items-center gap-2 mb-1">
          <UserPlus
            size={20}
            style={{ color: 'var(--wg-teal)' }}
            aria-hidden="true"
          />
          <h1 className="h4 fw-bold mb-0">Create User</h1>
        </div>
        <p className="text-muted small mb-4">
          New users are provisioned with the <strong>USER</strong> role and{' '}
          <strong>ACTIVE</strong> status.
        </p>

        {formError && (
          <div
            className="alert alert-danger d-flex align-items-start gap-2 small"
            role="alert"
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
          <div className="row g-3">
            <div className="col-12 col-sm-6">
              <label htmlFor="create-first-name" className="form-label wg-form-label">
                First Name <span className="text-danger">*</span>
              </label>
              <input
                id="create-first-name"
                type="text"
                className={`form-control wg-input ${fieldErrors.firstName ? 'is-invalid' : ''}`}
                value={firstName}
                disabled={isSubmitting}
                maxLength={100}
                onChange={(e) => {
                  setFirstName(e.target.value)
                  if (fieldErrors.firstName) {
                    setFieldErrors((prev) => ({ ...prev, firstName: undefined }))
                  }
                }}
                required
              />
              {fieldErrors.firstName && (
                <div className="invalid-feedback">{fieldErrors.firstName}</div>
              )}
            </div>

            <div className="col-12 col-sm-6">
              <label htmlFor="create-last-name" className="form-label wg-form-label">
                Last Name <span className="text-danger">*</span>
              </label>
              <input
                id="create-last-name"
                type="text"
                className={`form-control wg-input ${fieldErrors.lastName ? 'is-invalid' : ''}`}
                value={lastName}
                disabled={isSubmitting}
                maxLength={100}
                onChange={(e) => {
                  setLastName(e.target.value)
                  if (fieldErrors.lastName) {
                    setFieldErrors((prev) => ({ ...prev, lastName: undefined }))
                  }
                }}
                required
              />
              {fieldErrors.lastName && (
                <div className="invalid-feedback">{fieldErrors.lastName}</div>
              )}
            </div>

            <div className="col-12">
              <label htmlFor="create-email" className="form-label wg-form-label">
                Email Address <span className="text-danger">*</span>
              </label>
              <input
                id="create-email"
                type="email"
                autoComplete="off"
                className={`form-control wg-input ${fieldErrors.email ? 'is-invalid' : ''}`}
                value={email}
                disabled={isSubmitting}
                maxLength={150}
                placeholder="user@workgrid.com"
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (fieldErrors.email) {
                    setFieldErrors((prev) => ({ ...prev, email: undefined }))
                  }
                }}
                required
              />
              {fieldErrors.email && (
                <div className="invalid-feedback">{fieldErrors.email}</div>
              )}
            </div>

            <div className="col-12">
              <label htmlFor="create-password" className="form-label wg-form-label">
                Password <span className="text-danger">*</span>
              </label>
              <div className="input-group wg-input-group has-validation">
                <input
                  id="create-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`form-control ${fieldErrors.password ? 'is-invalid' : ''}`}
                  value={password}
                  disabled={isSubmitting}
                  maxLength={72}
                  placeholder="Minimum 12 characters"
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({ ...prev, password: undefined }))
                    }
                  }}
                  required
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  style={{ borderColor: 'var(--wg-border)' }}
                  disabled={isSubmitting}
                  onClick={() => setShowPassword((prev) => !prev)}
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
                  <div className="invalid-feedback">{fieldErrors.password}</div>
                )}
              </div>
              <div className="form-text">
                Must be between 12 and 72 characters.
              </div>
            </div>

            <div className="col-12 col-sm-6">
              <label htmlFor="create-phone" className="form-label wg-form-label">
                Phone <span className="text-muted fw-normal">(optional)</span>
              </label>
              <input
                id="create-phone"
                type="tel"
                className={`form-control wg-input ${fieldErrors.phone ? 'is-invalid' : ''}`}
                value={phone}
                disabled={isSubmitting}
                maxLength={20}
                placeholder="+1 (555) 123-4567"
                onChange={(e) => {
                  setPhone(e.target.value)
                  if (fieldErrors.phone) {
                    setFieldErrors((prev) => ({ ...prev, phone: undefined }))
                  }
                }}
              />
              {fieldErrors.phone && (
                <div className="invalid-feedback">{fieldErrors.phone}</div>
              )}
            </div>

            <div className="col-12 col-sm-6">
              <label htmlFor="create-profile-image" className="form-label wg-form-label">
                Profile Image URL/Path{' '}
                <span className="text-muted fw-normal">(optional)</span>
              </label>
              <input
                id="create-profile-image"
                type="text"
                className={`form-control wg-input ${fieldErrors.profileImage ? 'is-invalid' : ''}`}
                value={profileImage}
                disabled={isSubmitting}
                maxLength={255}
                placeholder="https://..."
                onChange={(e) => {
                  setProfileImage(e.target.value)
                  if (fieldErrors.profileImage) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      profileImage: undefined,
                    }))
                  }
                }}
              />
              {fieldErrors.profileImage && (
                <div className="invalid-feedback">
                  {fieldErrors.profileImage}
                </div>
              )}
            </div>
          </div>

          <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
            <Link
              to="/admin/users"
              className="btn btn-outline-secondary btn-sm px-3"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="btn wg-btn-primary btn-sm px-4 d-inline-flex align-items-center gap-2"
              disabled={isSubmitting}
            >
              {isSubmitting && (
                <span
                  className="spinner-border spinner-border-sm"
                  role="status"
                  aria-hidden="true"
                />
              )}
              <span>{isSubmitting ? 'Creating...' : 'Create User'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreateUserPage
