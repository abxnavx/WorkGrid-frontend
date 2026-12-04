export type UserRole = 'ADMIN' | 'USER'

export type UserStatus =
  | 'PENDING_VERIFICATION'
  | 'ACTIVE'
  | 'INACTIVE'
  | 'SUSPENDED'

export type AssignableUserStatus = Exclude<UserStatus, 'PENDING_VERIFICATION'>

export interface UserResponse {
  id: number
  firstName: string
  lastName: string
  email: string
  phone: string | null
  profileImage: string | null
  role: UserRole
  status: UserStatus
  createdAt: string
  updatedAt: string
}

export interface CreateUserRequest {
  firstName: string
  lastName: string
  email: string
  password: string
  phone?: string | null
  profileImage?: string | null
}

export interface UpdateUserRequest {
  firstName: string
  lastName: string
  phone?: string | null
  profileImage?: string | null
}

export interface UpdateUserStatusRequest {
  status: AssignableUserStatus
}

export interface PagedResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  first: boolean
  last: boolean
}

export type UserSortField =
  | 'id'
  | 'firstName'
  | 'lastName'
  | 'email'
  | 'phone'
  | 'role'
  | 'status'
  | 'createdAt'
  | 'updatedAt'

export type SortDirection = 'asc' | 'desc'

export interface GetUsersParams {
  page?: number
  size?: number
  sortBy?: UserSortField
  sortDirection?: SortDirection
}
