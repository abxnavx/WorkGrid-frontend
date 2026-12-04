import type { UserRole, UserStatus } from '../../types/user'

export function UserRoleBadge({ role }: { role: UserRole }) {
  const badgeClass =
    role === 'ADMIN'
      ? 'text-bg-dark'
      : 'bg-secondary-subtle text-secondary-emphasis border'

  return <span className={`badge ${badgeClass}`}>{role}</span>
}

export function UserStatusBadge({ status }: { status: UserStatus }) {
  let badgeClass = 'text-bg-secondary'

  switch (status) {
    case 'ACTIVE':
      badgeClass = 'text-bg-success'
      break
    case 'INACTIVE':
      badgeClass = 'text-bg-secondary'
      break
    case 'SUSPENDED':
      badgeClass = 'text-bg-warning'
      break
    case 'PENDING_VERIFICATION':
      badgeClass = 'text-bg-info'
      break
  }

  return <span className={`badge ${badgeClass}`}>{status}</span>
}
