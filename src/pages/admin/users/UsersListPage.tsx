import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  Plus,
  RefreshCw,
  UserMinus,
  Users,
} from 'lucide-react'
import { UserRoleBadge, UserStatusBadge } from '../../../components/admin/UserBadges'
import {
  formatUserDateTime,
  isSameUser,
} from '../../../components/admin/userFormUtils'
import ConfirmModal from '../../../components/common/ConfirmModal'
import { useAuth } from '../../../context/AuthContext'
import { ApiRequestError } from '../../../services/api'
import { userService } from '../../../services/userService'
import type {
  PagedResponse,
  SortDirection,
  UserResponse,
  UserSortField,
} from '../../../types/user'

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const

const SORT_FIELD_LABELS: { value: UserSortField; label: string }[] = [
  { value: 'createdAt', label: 'Created Date' },
  { value: 'updatedAt', label: 'Updated Date' },
  { value: 'firstName', label: 'First Name' },
  { value: 'lastName', label: 'Last Name' },
  { value: 'email', label: 'Email' },
  { value: 'role', label: 'Role' },
  { value: 'status', label: 'Status' },
  { value: 'id', label: 'User ID' },
]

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

export function UsersListPage() {
  const { user: currentAdmin } = useAuth()
  const location = useLocation()

  const [page, setPage] = useState(0)
  const [size, setSize] = useState(20)
  const [sortBy, setSortBy] = useState<UserSortField>('createdAt')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')

  const [pagedUsers, setPagedUsers] =
    useState<PagedResponse<UserResponse> | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(() =>
    getInitialSuccessMessage(location.state),
  )

  const [userToDeactivate, setUserToDeactivate] = useState<UserResponse | null>(
    null,
  )
  const [isDeactivating, setIsDeactivating] = useState(false)

  const loadUsers = useCallback(async () => {
    setIsLoading(true)
    setErrorMessage(null)

    try {
      const data = await userService.getUsers({
        page,
        size,
        sortBy,
        sortDirection,
      })
      setPagedUsers(data)
    } catch (error: unknown) {
      if (error instanceof ApiRequestError) {
        setErrorMessage(error.message)
      } else {
        setErrorMessage('Failed to load users. Please try again.')
      }
    } finally {
      setIsLoading(false)
    }
  }, [page, size, sortBy, sortDirection])

  useEffect(() => {
    let active = true

    async function fetchPage(): Promise<void> {
      setIsLoading(true)
      setErrorMessage(null)
      try {
        const data = await userService.getUsers({
          page,
          size,
          sortBy,
          sortDirection,
        })
        if (active) {
          setPagedUsers(data)
        }
      } catch (error: unknown) {
        if (active) {
          if (error instanceof ApiRequestError) {
            setErrorMessage(error.message)
          } else {
            setErrorMessage('Failed to load users. Please try again.')
          }
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    void fetchPage()
    return () => {
      active = false
    }
  }, [page, size, sortBy, sortDirection])

  function handleSortColumn(field: UserSortField): void {
    setPage(0)
    if (sortBy === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortBy(field)
      setSortDirection(field === 'createdAt' || field === 'updatedAt' ? 'desc' : 'asc')
    }
  }

  function renderSortIcon(field: UserSortField) {
    if (sortBy !== field) {
      return <ArrowUpDown size={14} className="text-muted" aria-hidden="true" />
    }
    return sortDirection === 'asc' ? (
      <ArrowUp size={14} className="text-teal" aria-hidden="true" />
    ) : (
      <ArrowDown size={14} className="text-teal" aria-hidden="true" />
    )
  }

  async function handleConfirmDeactivate(): Promise<void> {
    if (!userToDeactivate || isDeactivating) {
      return
    }
    if (isSameUser(userToDeactivate, currentAdmin)) {
      setUserToDeactivate(null)
      setErrorMessage('Administrators cannot deactivate their own account.')
      return
    }

    setIsDeactivating(true)
    setErrorMessage(null)

    try {
      const updatedUser = await userService.deactivateUser(userToDeactivate.id)
      setPagedUsers((prev) => {
        if (!prev) {
          return prev
        }
        return {
          ...prev,
          content: prev.content.map((item) =>
            item.id === updatedUser.id ? updatedUser : item,
          ),
        }
      })
      setSuccessMessage(
        `${updatedUser.firstName} ${updatedUser.lastName} (${updatedUser.email}) has been deactivated.`,
      )
      setUserToDeactivate(null)
    } catch (error: unknown) {
      setUserToDeactivate(null)
      if (error instanceof ApiRequestError) {
        setErrorMessage(error.message)
      } else {
        setErrorMessage('Unable to deactivate user. Please try again.')
      }
    } finally {
      setIsDeactivating(false)
    }
  }

  const users = pagedUsers?.content ?? []
  const totalElements = pagedUsers?.totalElements ?? 0
  const totalPages = pagedUsers?.totalPages ?? 0
  const currentPage = pagedUsers?.page ?? page
  const currentSize = pagedUsers?.size ?? size
  const startItem = totalElements === 0 ? 0 : currentPage * currentSize + 1
  const endItem = Math.min((currentPage + 1) * currentSize, totalElements)

  return (
    <div className="container-fluid px-0">
      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">User Management</h1>
          <p className="text-muted small mb-0">
            View, create, update, and manage WorkGrid user accounts.
          </p>
        </div>

        <Link
          to="/admin/users/new"
          className="btn wg-btn-primary btn-sm d-inline-flex align-items-center justify-content-center gap-2"
        >
          <Plus size={16} aria-hidden="true" />
          <span>Create User</span>
        </Link>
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

      {errorMessage && (
        <div
          className="alert alert-danger d-flex flex-wrap align-items-center justify-content-between gap-2 small"
          role="alert"
        >
          <div className="d-flex align-items-center gap-2">
            <AlertCircle size={16} className="flex-shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            className="btn btn-outline-danger btn-sm d-inline-flex align-items-center gap-1"
            onClick={() => void loadUsers()}
            disabled={isLoading}
          >
            <RefreshCw size={14} aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      <div className="wg-card">
        <div className="p-3 border-bottom d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
          <div className="small text-muted">
            {pagedUsers ? (
              <>
                Showing <strong>{startItem}</strong>–<strong>{endItem}</strong> of{' '}
                <strong>{totalElements}</strong>{' '}
                {totalElements === 1 ? 'user' : 'users'}
              </>
            ) : (
              'Loading user directory...'
            )}
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2">
            <label
              htmlFor="users-sort-field"
              className="small text-muted mb-0"
            >
              Sort by
            </label>
            <select
              id="users-sort-field"
              className="form-select form-select-sm wg-input w-auto"
              value={sortBy}
              disabled={isLoading}
              onChange={(event) => {
                setSortBy(event.target.value as UserSortField)
                setPage(0)
              }}
            >
              {SORT_FIELD_LABELS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort direction"
              className="form-select form-select-sm wg-input w-auto"
              value={sortDirection}
              disabled={isLoading}
              onChange={(event) => {
                setSortDirection(event.target.value as SortDirection)
                setPage(0)
              }}
            >
              <option value="desc">Newest / Z–A</option>
              <option value="asc">Oldest / A–Z</option>
            </select>

            <label
              htmlFor="users-page-size"
              className="small text-muted mb-0 ms-md-2"
            >
              Rows
            </label>
            <select
              id="users-page-size"
              className="form-select form-select-sm wg-input w-auto"
              value={size}
              disabled={isLoading}
              onChange={(event) => {
                setSize(Number(event.target.value))
                setPage(0)
              }}
            >
              {PAGE_SIZE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="p-5 text-center text-muted">
            <div className="spinner-border text-secondary mb-2" role="status">
              <span className="visually-hidden">Loading users...</span>
            </div>
            <div className="small">Loading users...</div>
          </div>
        ) : users.length === 0 ? (
          <div className="p-5 text-center">
            <Users
              size={36}
              className="text-muted mb-2 opacity-75"
              aria-hidden="true"
            />
            <h2 className="h6 fw-semibold mb-1">No users found</h2>
            <p className="text-muted small mb-3">
              {currentPage > 0
                ? 'This page has no records. Return to the first page to view available users.'
                : 'No user accounts have been created yet.'}
            </p>
            {currentPage > 0 ? (
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={() => setPage(0)}
              >
                Go to First Page
              </button>
            ) : (
              <Link to="/admin/users/new" className="btn wg-btn-primary btn-sm">
                Create First User
              </Link>
            )}
          </div>
        ) : (
          <>
            {/* Desktop / Tablet Table */}
            <div className="table-responsive d-none d-md-block">
              <table className="table table-hover align-middle mb-0 wg-table">
                <thead className="table-light">
                  <tr>
                    <th scope="col">
                      <button
                        type="button"
                        className="wg-sort-btn"
                        onClick={() => handleSortColumn('firstName')}
                      >
                        <span>Name</span>
                        {renderSortIcon('firstName')}
                      </button>
                    </th>
                    <th scope="col">
                      <button
                        type="button"
                        className="wg-sort-btn"
                        onClick={() => handleSortColumn('email')}
                      >
                        <span>Email</span>
                        {renderSortIcon('email')}
                      </button>
                    </th>
                    <th scope="col">Phone</th>
                    <th scope="col">
                      <button
                        type="button"
                        className="wg-sort-btn"
                        onClick={() => handleSortColumn('role')}
                      >
                        <span>Role</span>
                        {renderSortIcon('role')}
                      </button>
                    </th>
                    <th scope="col">
                      <button
                        type="button"
                        className="wg-sort-btn"
                        onClick={() => handleSortColumn('status')}
                      >
                        <span>Status</span>
                        {renderSortIcon('status')}
                      </button>
                    </th>
                    <th scope="col">
                      <button
                        type="button"
                        className="wg-sort-btn"
                        onClick={() => handleSortColumn('createdAt')}
                      >
                        <span>Created</span>
                        {renderSortIcon('createdAt')}
                      </button>
                    </th>
                    <th scope="col" className="text-end">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((item) => {
                    const isSelf = isSameUser(item, currentAdmin)
                    const isAlreadyInactive = item.status === 'INACTIVE'
                    const deactivateDisabled = isSelf || isAlreadyInactive

                    return (
                      <tr key={item.id}>
                        <td>
                          <div className="fw-semibold">
                            {item.firstName} {item.lastName}
                            {isSelf && (
                              <span className="badge text-bg-light border ms-2 fw-normal">
                                You
                              </span>
                            )}
                          </div>
                          <div className="text-muted small">ID #{item.id}</div>
                        </td>
                        <td className="small">{item.email}</td>
                        <td className="small text-muted">
                          {item.phone ?? '—'}
                        </td>
                        <td>
                          <UserRoleBadge role={item.role} />
                        </td>
                        <td>
                          <UserStatusBadge status={item.status} />
                        </td>
                        <td className="small text-muted">
                          {formatUserDateTime(item.createdAt)}
                        </td>
                        <td className="text-end">
                          <div className="d-inline-flex gap-1">
                            <Link
                              to={`/admin/users/${item.id}`}
                              className="btn btn-outline-secondary btn-sm"
                              title="View user details"
                              aria-label={`View ${item.firstName} ${item.lastName}`}
                            >
                              <Eye size={14} aria-hidden="true" />
                            </Link>
                            <Link
                              to={`/admin/users/${item.id}/edit`}
                              className="btn btn-outline-primary btn-sm"
                              title="Edit user profile"
                              aria-label={`Edit ${item.firstName} ${item.lastName}`}
                            >
                              <Edit3 size={14} aria-hidden="true" />
                            </Link>
                            <button
                              type="button"
                              className="btn btn-outline-danger btn-sm"
                              disabled={deactivateDisabled}
                              onClick={() => setUserToDeactivate(item)}
                              title={
                                isSelf
                                  ? 'You cannot deactivate your own account'
                                  : isAlreadyInactive
                                    ? 'User is already inactive'
                                    : 'Deactivate user'
                              }
                              aria-label={`Deactivate ${item.firstName} ${item.lastName}`}
                            >
                              <UserMinus size={14} aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="d-md-none divide-y">
              {users.map((item) => {
                const isSelf = isSameUser(item, currentAdmin)
                const isAlreadyInactive = item.status === 'INACTIVE'
                const deactivateDisabled = isSelf || isAlreadyInactive

                return (
                  <div key={item.id} className="p-3 border-bottom">
                    <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                      <div>
                        <div className="fw-semibold">
                          {item.firstName} {item.lastName}
                          {isSelf && (
                            <span className="badge text-bg-light border ms-2 fw-normal">
                              You
                            </span>
                          )}
                        </div>
                        <div className="small text-muted">{item.email}</div>
                      </div>
                      <div className="d-flex flex-column align-items-end gap-1">
                        <UserRoleBadge role={item.role} />
                        <UserStatusBadge status={item.status} />
                      </div>
                    </div>

                    <div className="small text-muted mb-3">
                      <div>Phone: {item.phone ?? '—'}</div>
                      <div>Created: {formatUserDateTime(item.createdAt)}</div>
                    </div>

                    <div className="d-flex flex-wrap gap-2">
                      <Link
                        to={`/admin/users/${item.id}`}
                        className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1"
                      >
                        <Eye size={14} aria-hidden="true" />
                        <span>View</span>
                      </Link>
                      <Link
                        to={`/admin/users/${item.id}/edit`}
                        className="btn btn-outline-primary btn-sm d-inline-flex align-items-center gap-1"
                      >
                        <Edit3 size={14} aria-hidden="true" />
                        <span>Edit</span>
                      </Link>
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm d-inline-flex align-items-center gap-1"
                        disabled={deactivateDisabled}
                        onClick={() => setUserToDeactivate(item)}
                      >
                        <UserMinus size={14} aria-hidden="true" />
                        <span>Deactivate</span>
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}

        {pagedUsers && totalPages > 0 && (
          <div className="p-3 border-top d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2">
            <div className="small text-muted">
              Page <strong>{currentPage + 1}</strong> of{' '}
              <strong>{totalPages}</strong>
            </div>

            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1"
                disabled={pagedUsers.first || isLoading}
                onClick={() => setPage((prev) => Math.max(prev - 1, 0))}
              >
                <ChevronLeft size={15} aria-hidden="true" />
                <span>Previous</span>
              </button>

              <button
                type="button"
                className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1"
                disabled={pagedUsers.last || isLoading}
                onClick={() => setPage((prev) => prev + 1)}
              >
                <span>Next</span>
                <ChevronRight size={15} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(userToDeactivate)}
        title="Deactivate User Account"
        variant="danger"
        confirmLabel="Deactivate User"
        submittingLabel="Deactivating..."
        isSubmitting={isDeactivating}
        onCancel={() => {
          if (!isDeactivating) {
            setUserToDeactivate(null)
          }
        }}
        onConfirm={() => void handleConfirmDeactivate()}
        message={
          userToDeactivate ? (
            <>
              Are you sure you want to deactivate{' '}
              <strong>
                {userToDeactivate.firstName} {userToDeactivate.lastName}
              </strong>{' '}
              ({userToDeactivate.email})? The account status will be set to{' '}
              <strong>INACTIVE</strong> and the record will remain in the
              database.
            </>
          ) : null
        }
      />
    </div>
  )
}

export default UsersListPage
