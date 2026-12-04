import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Edit3,
  RefreshCw,
  Shield,
  User as UserIcon,
  UserMinus,
} from 'lucide-react'
import { UserRoleBadge, UserStatusBadge } from '../../../components/admin/UserBadges'
import UserStatusActionBar from '../../../components/admin/UserStatusActionBar'
import {
  formatUserDateTime,
  isSameUser,
  parsePositiveUserId,
} from '../../../components/admin/userFormUtils'
import ConfirmModal from '../../../components/common/ConfirmModal'
import { useAuth } from '../../../context/AuthContext'
import { ApiRequestError } from '../../../services/api'
import { userService } from '../../../services/userService'
import type { AssignableUserStatus, UserResponse } from '../../../types/user'

function getInitialSuccessMessage(state: unknown): string | null {
  if (
    typeof state === 'object' &&
    state !== null &&
    'successMessage' in state &&
    typeof (state as { successMessage?: unknown }).successMessage === 'string'
  ) {
    return (state as { successMessage: string }).successMessage
  }
  return null
}

export function UserDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const location = useLocation()
  const { user: currentAdmin } = useAuth()

  const userId = parsePositiveUserId(id)

  const [userRecord, setUserRecord] = useState<UserResponse | null>(null)
  const [isFetching, setIsFetching] = useState(userId !== null)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(() =>
    getInitialSuccessMessage(location.state),
  )

  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
  const [confirmDeactivateOpen, setConfirmDeactivateOpen] = useState(false)
  const [isDeactivating, setIsDeactivating] = useState(false)

  const isLoading = userId !== null && isFetching
  const loadError = userId === null ? 'Invalid user ID.' : fetchError

  const reloadUser = useCallback(async () => {
    if (userId === null) {
      return
    }
    setIsFetching(true)
    setFetchError(null)

    try {
      const data = await userService.getUserById(userId)
      setUserRecord(data)
    } catch (error: unknown) {
      if (error instanceof ApiRequestError) {
        setFetchError(error.message)
      } else {
        setFetchError('Unable to load user details.')
      }
    } finally {
      setIsFetching(false)
    }
  }, [userId])

  useEffect(() => {
    if (userId === null) {
      return
    }

    let active = true
    async function fetchUser(validId: number): Promise<void> {
      setIsFetching(true)
      setFetchError(null)
      try {
        const data = await userService.getUserById(validId)
        if (active) {
          setUserRecord(data)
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
  }, [userId])

  async function handleStatusUpdate(
    nextStatus: AssignableUserStatus,
  ): Promise<void> {
    if (!userRecord || isUpdatingStatus) {
      return
    }
    if (isSameUser(userRecord, currentAdmin) && nextStatus !== 'ACTIVE') {
      setActionError(
        'Administrators cannot set their own account to INACTIVE or SUSPENDED.',
      )
      return
    }

    setIsUpdatingStatus(true)
    setActionError(null)
    setSuccessMessage(null)

    try {
      const updated = await userService.updateUserStatus(userRecord.id, {
        status: nextStatus,
      })
      setUserRecord(updated)
      setSuccessMessage(`Account status updated to ${updated.status}.`)
    } catch (error: unknown) {
      if (error instanceof ApiRequestError) {
        setActionError(error.message)
      } else {
        setActionError('Failed to update user status.')
      }
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  async function handleConfirmDeactivate(): Promise<void> {
    if (!userRecord || isDeactivating) {
      return
    }
    if (isSameUser(userRecord, currentAdmin)) {
      setConfirmDeactivateOpen(false)
      setActionError('Administrators cannot deactivate their own account.')
      return
    }

    setIsDeactivating(true)
    setActionError(null)
    setSuccessMessage(null)

    try {
      const updated = await userService.deactivateUser(userRecord.id)
      setUserRecord(updated)
      setConfirmDeactivateOpen(false)
      setSuccessMessage('User account has been deactivated (status: INACTIVE).')
    } catch (error: unknown) {
      setConfirmDeactivateOpen(false)
      if (error instanceof ApiRequestError) {
        setActionError(error.message)
      } else {
        setActionError('Failed to deactivate user.')
      }
    } finally {
      setIsDeactivating(false)
    }
  }

  if (isLoading) {
    return (
      <div className="wg-card p-5 text-center text-muted">
        <div className="spinner-border text-secondary mb-2" role="status">
          <span className="visually-hidden">Loading user details...</span>
        </div>
        <div className="small">Loading user details...</div>
      </div>
    )
  }

  if (loadError || !userRecord) {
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
            <h1 className="h5 fw-bold mb-0">Unable to Display User</h1>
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

  const isSelf = isSameUser(userRecord, currentAdmin)
  const isAlreadyInactive = userRecord.status === 'INACTIVE'
  const deactivateDisabled = isSelf || isAlreadyInactive || isDeactivating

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

      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 mb-4">
        <div>
          <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
            <h1 className="h3 fw-bold mb-0">
              {userRecord.firstName} {userRecord.lastName}
            </h1>
            <UserRoleBadge role={userRecord.role} />
            <UserStatusBadge status={userRecord.status} />
            {isSelf && (
              <span className="badge text-bg-light border fw-normal">
                Current Session
              </span>
            )}
          </div>
          <p className="text-muted small mb-0">{userRecord.email}</p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <Link
            to={`/admin/users/${userRecord.id}/edit`}
            className="btn btn-outline-primary btn-sm d-inline-flex align-items-center gap-2"
          >
            <Edit3 size={15} aria-hidden="true" />
            <span>Edit Profile</span>
          </Link>

          <button
            type="button"
            className="btn btn-outline-danger btn-sm d-inline-flex align-items-center gap-2"
            disabled={deactivateDisabled}
            onClick={() => setConfirmDeactivateOpen(true)}
            title={
              isSelf
                ? 'You cannot deactivate your own account'
                : isAlreadyInactive
                  ? 'User is already inactive'
                  : 'Soft-deactivate this user'
            }
          >
            <UserMinus size={15} aria-hidden="true" />
            <span>Deactivate</span>
          </button>
        </div>
      </div>

      {successMessage && (
        <div
          className="alert alert-success alert-dismissible d-flex align-items-start gap-2 small"
          role="status"
        >
          <CheckCircle2
            size={16}
            className="flex-shrink-0 mt-1"
            aria-hidden="true"
          />
          <span className="flex-grow-1">{successMessage}</span>
          <button
            type="button"
            className="btn-close"
            aria-label="Close alert"
            onClick={() => setSuccessMessage(null)}
          />
        </div>
      )}

      {actionError && (
        <div
          className="alert alert-danger alert-dismissible d-flex align-items-start gap-2 small"
          role="alert"
        >
          <AlertCircle
            size={16}
            className="flex-shrink-0 mt-1"
            aria-hidden="true"
          />
          <span className="flex-grow-1">{actionError}</span>
          <button
            type="button"
            className="btn-close"
            aria-label="Close alert"
            onClick={() => setActionError(null)}
          />
        </div>
      )}

      <div className="row g-4">
        <div className="col-12 col-lg-7">
          <section className="wg-card p-4 h-100">
            <div className="d-flex align-items-center gap-2 mb-3">
              <UserIcon
                size={18}
                style={{ color: 'var(--wg-teal)' }}
                aria-hidden="true"
              />
              <h2 className="h5 fw-semibold mb-0">Profile Details</h2>
            </div>

            <dl className="row mb-0 small">
              <dt className="col-sm-4 text-muted mb-2">User ID</dt>
              <dd className="col-sm-8 mb-2 fw-medium">#{userRecord.id}</dd>

              <dt className="col-sm-4 text-muted mb-2">First Name</dt>
              <dd className="col-sm-8 mb-2 fw-medium">
                {userRecord.firstName}
              </dd>

              <dt className="col-sm-4 text-muted mb-2">Last Name</dt>
              <dd className="col-sm-8 mb-2 fw-medium">{userRecord.lastName}</dd>

              <dt className="col-sm-4 text-muted mb-2">Email Address</dt>
              <dd className="col-sm-8 mb-2 fw-medium">{userRecord.email}</dd>

              <dt className="col-sm-4 text-muted mb-2">Phone</dt>
              <dd className="col-sm-8 mb-2">{userRecord.phone ?? '—'}</dd>

              <dt className="col-sm-4 text-muted mb-2">Profile Image</dt>
              <dd className="col-sm-8 mb-2 text-break">
                {userRecord.profileImage ?? '—'}
              </dd>

              <dt className="col-sm-4 text-muted mb-2">Created At</dt>
              <dd className="col-sm-8 mb-2">
                {formatUserDateTime(userRecord.createdAt)}
              </dd>

              <dt className="col-sm-4 text-muted mb-0">Last Updated</dt>
              <dd className="col-sm-8 mb-0">
                {formatUserDateTime(userRecord.updatedAt)}
              </dd>
            </dl>
          </section>
        </div>

        <div className="col-12 col-lg-5">
          <section className="wg-card p-4 h-100">
            <div className="d-flex align-items-center gap-2 mb-3">
              <Shield
                size={18}
                style={{ color: 'var(--wg-teal)' }}
                aria-hidden="true"
              />
              <h2 className="h5 fw-semibold mb-0">Account Access &amp; Status</h2>
            </div>

            <UserStatusActionBar
              currentStatus={userRecord.status}
              isSelf={isSelf}
              isUpdating={isUpdatingStatus}
              onUpdateStatus={handleStatusUpdate}
            />

            <hr className="my-4" />

            <div>
              <h3 className="h6 fw-semibold mb-1">Soft Deactivation</h3>
              <p className="text-muted small mb-3">
                Deactivating sets this account to <strong>INACTIVE</strong> and
                preserves the historical database record.
              </p>
              <button
                type="button"
                className="btn btn-outline-danger btn-sm d-inline-flex align-items-center gap-2"
                disabled={deactivateDisabled}
                onClick={() => setConfirmDeactivateOpen(true)}
              >
                <UserMinus size={14} aria-hidden="true" />
                <span>
                  {isAlreadyInactive
                    ? 'Account Already Inactive'
                    : 'Deactivate Account'}
                </span>
              </button>
              {isSelf && (
                <div className="form-text text-danger mt-2">
                  Self-deactivation is blocked for the signed-in administrator.
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmDeactivateOpen}
        title="Deactivate User Account"
        variant="danger"
        confirmLabel="Deactivate User"
        submittingLabel="Deactivating..."
        isSubmitting={isDeactivating}
        onCancel={() => {
          if (!isDeactivating) {
            setConfirmDeactivateOpen(false)
          }
        }}
        onConfirm={() => void handleConfirmDeactivate()}
        message={
          <>
            Are you sure you want to deactivate{' '}
            <strong>
              {userRecord.firstName} {userRecord.lastName}
            </strong>{' '}
            ({userRecord.email})? The account status will be changed to{' '}
            <strong>INACTIVE</strong> without deleting the database record.
          </>
        }
      />
    </div>
  )
}

export default UserDetailsPage
