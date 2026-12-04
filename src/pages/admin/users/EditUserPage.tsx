import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AlertCircle, ArrowLeft, RefreshCw, Save } from 'lucide-react'
import { UserRoleBadge, UserStatusBadge } from '../../../components/admin/UserBadges'
import {
  normalizeOptionalInput,
  parsePositiveUserId,
  validateProfileFields,
  type ProfileFieldErrors,
} from '../../../components/admin/userFormUtils'
import { ApiRequestError } from '../../../services/api'
import { userService } from '../../../services/userService'
import type { UserResponse } from '../../../types/user'

export function EditUserPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const userId = parsePositiveUserId(id)

  const [existingUser, setExistingUser] = useState<UserResponse | null>(null)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')
  const [profileImage, setProfileImage] = useState('')

  const [isFetching, setIsFetching] = useState(userId !== null)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<ProfileFieldErrors>({})

  const isLoading = userId !== null && isFetching
  const loadError = userId === null ? 'Invalid user ID.' : fetchError

  const populateForm = useCallback((record: UserResponse) => {
    setExistingUser(record)
    setFirstName(record.firstName)
    setLastName(record.lastName)
    setPhone(record.phone ?? '')
    setProfileImage(record.profileImage ?? '')
  }, [])

  const reloadUser = useCallback(async () => {
    if (userId === null) {
      return
    }
    setIsFetching(true)
    setFetchError(null)

    try {
      const record = await userService.getUserById(userId)
      populateForm(record)
    } catch (error: unknown) {
      if (error instanceof ApiRequestError) {
        setFetchError(error.message)
      } else {
        setFetchError('Unable to load user details.')
      }
    } finally {
      setIsFetching(false)
    }
  }, [populateForm, userId])

  useEffect(() => {
    if (userId === null) {
      return
    }

    let active = true
    async function fetchUser(validId: number): Promise<void> {
      setIsFetching(true)
      setFetchError(null)
      try {
        const record = await userService.getUserById(validId)
        if (active) {
          populateForm(record)
        }
      } catch (error: unknown) {
        if (active) {
          if (error instanceof ApiRequestError) {
            setFetchError(error.message)
          } else {
            setFetchError('Unable to load user details.')
          }
        }
      } finally {
        if (active) {
          setIsFetching(false)
        }
      }
    }

    void fetchUser(userId)
    return () => {
      active = false
    }
  }, [populateForm, userId])

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    if (userId === null || isSubmitting) {
      return
    }

    setFormError(null)
    const validationErrors = validateProfileFields({
      firstName,
      lastName,
      phone,
      profileImage,
    })
    setFieldErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) {
      return
    }

    setIsSubmitting(true)
    try {
      const updated = await userService.updateUser(userId, {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: normalizeOptionalInput(phone),
        profileImage: normalizeOptionalInput(profileImage),
      })

      navigate(`/admin/users/${updated.id}`, {
        replace: true,
        state: {
          successMessage: 'User profile updated successfully.',
        },
      })
    } catch (error: unknown) {
      if (error instanceof ApiRequestError) {
        if (error.fieldErrors) {
          setFieldErrors({
            firstName: error.fieldErrors.firstName,
            lastName: error.fieldErrors.lastName,
            phone: error.fieldErrors.phone,
            profileImage: error.fieldErrors.profileImage,
          })
        }
        setFormError(error.message)
      } else {
        setFormError('Unable to update user profile. Please try again.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="wg-card p-5 text-center text-muted">
        <div className="spinner-border text-secondary mb-2" role="status">
          <span className="visually-hidden">Loading user...</span>
        </div>
        <div className="small">Loading user profile...</div>
      </div>
    )
  }

  if (loadError || !existingUser) {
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

        <div className="wg-card p-4" style={{ maxWidth: '640px' }}>
          <div className="d-flex align-items-center gap-2 text-danger mb-2">
            <AlertCircle size={20} aria-hidden="true" />
            <h1 className="h5 fw-bold mb-0">Unable to Edit User</h1>
          </div>
          <p className="text-muted small mb-3">
            {loadError ?? 'Requested user was not found.'}
          </p>
          <div className="d-flex gap-2">
            <Link to="/admin/users" className="btn wg-btn-primary btn-sm">
              Return to User List
            </Link>
            {userId !== null && (
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1"
                onClick={() => void reloadUser()}
              >
                <RefreshCw size={14} aria-hidden="true" />
                <span>Retry</span>
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container-fluid px-0">
      <div className="mb-3">
        <Link
          to={`/admin/users/${existingUser.id}`}
          className="btn btn-link text-decoration-none px-0 text-secondary small d-inline-flex align-items-center gap-1"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to User Details</span>
        </Link>
      </div>

      <div className="wg-card p-4" style={{ maxWidth: '760px' }}>
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
          <div>
            <h1 className="h4 fw-bold mb-1">Edit User Profile</h1>
            <p className="text-muted small mb-0">
              {existingUser.email} (ID #{existingUser.id})
            </p>
          </div>
          <div className="d-flex gap-2">
            <UserRoleBadge role={existingUser.role} />
            <UserStatusBadge status={existingUser.status} />
          </div>
        </div>

        <div className="alert alert-light border small text-muted py-2 mb-4">
          Email, password, and role cannot be modified from this profile form.
        </div>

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
              <label htmlFor="edit-first-name" className="form-label wg-form-label">
                First Name <span className="text-danger">*</span>
              </label>
              <input
                id="edit-first-name"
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
              <label htmlFor="edit-last-name" className="form-label wg-form-label">
                Last Name <span className="text-danger">*</span>
              </label>
              <input
                id="edit-last-name"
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

            <div className="col-12 col-sm-6">
              <label htmlFor="edit-phone" className="form-label wg-form-label">
                Phone <span className="text-muted fw-normal">(optional)</span>
              </label>
              <input
                id="edit-phone"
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
              <label htmlFor="edit-profile-image" className="form-label wg-form-label">
                Profile Image URL/Path{' '}
                <span className="text-muted fw-normal">(optional)</span>
              </label>
              <input
                id="edit-profile-image"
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
              to={`/admin/users/${existingUser.id}`}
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
              <Save size={15} aria-hidden="true" />
              <span>{isSubmitting ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditUserPage
