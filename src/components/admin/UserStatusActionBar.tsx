import { useState, type FormEvent } from 'react'
import type { AssignableUserStatus, UserStatus } from '../../types/user'

const ASSIGNABLE_STATUSES: AssignableUserStatus[] = [
  'ACTIVE',
  'INACTIVE',
  'SUSPENDED',
]

interface UserStatusActionBarProps {
  currentStatus: UserStatus
  isSelf: boolean
  isUpdating: boolean
  onUpdateStatus: (nextStatus: AssignableUserStatus) => Promise<void>
}

export function UserStatusActionBar({
  currentStatus,
  isSelf,
  isUpdating,
  onUpdateStatus,
}: UserStatusActionBarProps) {
  const defaultStatus: AssignableUserStatus =
    currentStatus === 'PENDING_VERIFICATION' ? 'ACTIVE' : currentStatus
  const [selection, setSelection] = useState<{
    forStatus: UserStatus
    value: AssignableUserStatus
  }>({
    forStatus: currentStatus,
    value: defaultStatus,
  })

  const selectedStatus =
    selection.forStatus === currentStatus ? selection.value : defaultStatus

  const wouldSelfDeactivate = isSelf && selectedStatus !== 'ACTIVE'
  const isUnchanged = selectedStatus === currentStatus

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    if (isUpdating || isUnchanged || wouldSelfDeactivate) {
      return
    }
    await onUpdateStatus(selectedStatus)
  }

  return (
    <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
      <div>
        <label htmlFor="user-status-select" className="form-label wg-form-label">
          Account Status
        </label>
        <select
          id="user-status-select"
          className="form-select wg-input"
          value={selectedStatus}
          disabled={isUpdating}
          onChange={(event) =>
            setSelection({
              forStatus: currentStatus,
              value: event.target.value as AssignableUserStatus,
            })
          }
        >
          {ASSIGNABLE_STATUSES.map((statusOption) => {
            const optionDisabled = isSelf && statusOption !== 'ACTIVE'
            return (
              <option
                key={statusOption}
                value={statusOption}
                disabled={optionDisabled}
              >
                {statusOption}
                {optionDisabled ? ' (Unavailable for own account)' : ''}
              </option>
            )
          })}
        </select>
        <div className="form-text">
          {isSelf
            ? 'You cannot set your own administrator account to INACTIVE or SUSPENDED.'
            : 'Allowed statuses: ACTIVE, INACTIVE, and SUSPENDED.'}
        </div>
      </div>

      <div>
        <button
          type="submit"
          className="btn wg-btn-primary btn-sm d-inline-flex align-items-center gap-2"
          disabled={isUpdating || isUnchanged || wouldSelfDeactivate}
        >
          {isUpdating && (
            <span
              className="spinner-border spinner-border-sm"
              role="status"
              aria-hidden="true"
            />
          )}
          <span>{isUpdating ? 'Updating...' : 'Update Status'}</span>
        </button>
      </div>
    </form>
  )
}

export default UserStatusActionBar
