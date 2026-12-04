import type { UserResponse } from '../../types/user'

export const PHONE_REGEX = /^$|^(?=.*\d)[+]?[0-9\s()-]{7,20}$/
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export interface ProfileFieldErrors {
  firstName?: string
  lastName?: string
  phone?: string
  profileImage?: string
}

export function parsePositiveUserId(rawId: string | undefined): number | null {
  if (!rawId || !/^\d+$/.test(rawId.trim())) {
    return null
  }
  const parsed = Number(rawId.trim())
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    return null
  }
  return parsed
}

export function normalizeOptionalInput(value: string): string | null {
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

export function validateProfileFields(values: {
  firstName: string
  lastName: string
  phone: string
  profileImage: string
}): ProfileFieldErrors {
  const errors: ProfileFieldErrors = {}

  const firstName = values.firstName.trim()
  if (!firstName) {
    errors.firstName = 'First name is required.'
  } else if (firstName.length > 100) {
    errors.firstName = 'First name must not exceed 100 characters.'
  }

  const lastName = values.lastName.trim()
  if (!lastName) {
    errors.lastName = 'Last name is required.'
  } else if (lastName.length > 100) {
    errors.lastName = 'Last name must not exceed 100 characters.'
  }

  const phone = values.phone.trim()
  if (phone.length > 20) {
    errors.phone = 'Phone number must not exceed 20 characters.'
  } else if (!PHONE_REGEX.test(phone)) {
    errors.phone = 'Please provide a valid phone number.'
  }

  const profileImage = values.profileImage.trim()
  if (profileImage.length > 255) {
    errors.profileImage = 'Profile image must not exceed 255 characters.'
  }

  return errors
}

export function isSameUser(
  targetUser: Pick<UserResponse, 'id' | 'email'>,
  currentUser: Pick<UserResponse, 'id' | 'email'> | null,
): boolean {
  if (!currentUser) {
    return false
  }
  return (
    targetUser.id === currentUser.id ||
    targetUser.email.trim().toLowerCase() ===
      currentUser.email.trim().toLowerCase()
  )
}

export function formatUserDateTime(isoValue: string): string {
  const parsed = new Date(isoValue)
  if (Number.isNaN(parsed.getTime())) {
    return isoValue
  }
  return parsed.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}
