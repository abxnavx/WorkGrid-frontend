import apiClient from './api'
import type {
  CreateUserRequest,
  GetUsersParams,
  PagedResponse,
  SortDirection,
  UpdateUserRequest,
  UpdateUserStatusRequest,
  UserResponse,
  UserSortField,
} from '../types/user'

const ADMIN_USERS_BASE_PATH = '/api/admin/users'
const DEFAULT_PAGE = 0
const DEFAULT_PAGE_SIZE = 20
const MAX_PAGE_SIZE = 100
const DEFAULT_SORT_BY: UserSortField = 'createdAt'
const DEFAULT_SORT_DIRECTION: SortDirection = 'desc'

function buildUserPath(id: number, suffix = ''): string {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error('User ID must be a positive integer.')
  }
  return `${ADMIN_USERS_BASE_PATH}/${encodeURIComponent(String(id))}${suffix}`
}

export const userService = {
  async createUser(payload: CreateUserRequest): Promise<UserResponse> {
    const response = await apiClient.post<UserResponse>(
      ADMIN_USERS_BASE_PATH,
      payload,
    )
    return response.data
  },

  async getUsers(
    params: GetUsersParams = {},
  ): Promise<PagedResponse<UserResponse>> {
    const safePage =
      params.page !== undefined && Number.isFinite(params.page)
        ? Math.max(Math.trunc(params.page), 0)
        : DEFAULT_PAGE

    const rawSize =
      params.size !== undefined && Number.isFinite(params.size)
        ? Math.trunc(params.size)
        : DEFAULT_PAGE_SIZE
    const safeSize = Math.min(Math.max(rawSize, 1), MAX_PAGE_SIZE)

    const sortBy = params.sortBy ?? DEFAULT_SORT_BY
    const sortDirection = params.sortDirection ?? DEFAULT_SORT_DIRECTION

    const response = await apiClient.get<PagedResponse<UserResponse>>(
      ADMIN_USERS_BASE_PATH,
      {
        params: {
          page: safePage,
          size: safeSize,
          sort: `${sortBy},${sortDirection}`,
        },
      },
    )
    return response.data
  },

  async getUserById(id: number): Promise<UserResponse> {
    const response = await apiClient.get<UserResponse>(buildUserPath(id))
    return response.data
  },

  async updateUser(
    id: number,
    payload: UpdateUserRequest,
  ): Promise<UserResponse> {
    const response = await apiClient.put<UserResponse>(
      buildUserPath(id),
      payload,
    )
    return response.data
  },

  async updateUserStatus(
    id: number,
    payload: UpdateUserStatusRequest,
  ): Promise<UserResponse> {
    const response = await apiClient.patch<UserResponse>(
      buildUserPath(id, '/status'),
      payload,
    )
    return response.data
  },

  async deactivateUser(id: number): Promise<UserResponse> {
    const response = await apiClient.delete<UserResponse>(buildUserPath(id))
    return response.data
  },
}
