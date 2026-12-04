import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
} from 'axios'
import type { ApiErrorResponse } from '../types/auth'

const DEFAULT_API_BASE_URL = 'http://localhost:8080'
const rawBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim()
const API_BASE_URL = (
  rawBaseUrl && rawBaseUrl.length > 0 ? rawBaseUrl : DEFAULT_API_BASE_URL
).replace(/\/+$/, '')

const API_ORIGIN = new URL(API_BASE_URL, window.location.origin).origin

export class ApiRequestError extends Error {
  readonly status: number
  readonly error: string
  readonly path: string
  readonly fieldErrors?: Record<string, string>

  constructor(params: {
    message: string
    status: number
    error: string
    path: string
    fieldErrors?: Record<string, string>
  }) {
    super(params.message)
    this.name = 'ApiRequestError'
    this.status = params.status
    this.error = params.error
    this.path = params.path
    this.fieldErrors = params.fieldErrors
  }
}

let inMemoryAccessToken: string | null = null
let unauthorizedHandler: (() => void) | null = null

export function setApiAccessToken(token: string | null): void {
  inMemoryAccessToken = token
}

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler
}

function isTargetApiOrigin(config?: InternalAxiosRequestConfig): boolean {
  if (!config) {
    return false
  }
  const requestUrl = config.url ?? ''
  const baseUrl = config.baseURL ?? API_BASE_URL
  try {
    const resolvedBase = new URL(baseUrl, window.location.origin)
    const resolvedTarget = new URL(requestUrl, resolvedBase)
    return resolvedTarget.origin === API_ORIGIN
  } catch {
    return false
  }
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (inMemoryAccessToken && isTargetApiOrigin(config)) {
    config.headers.Authorization = `Bearer ${inMemoryAccessToken}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const normalized = normalizeApiError(error)
    const axiosConfig = axios.isAxiosError(error) ? error.config : undefined
    const requestUrl = axiosConfig?.url ?? ''

    if (
      normalized.status === 401 &&
      isTargetApiOrigin(axiosConfig) &&
      !requestUrl.includes('/api/auth/login')
    ) {
      inMemoryAccessToken = null
      unauthorizedHandler?.()
    }

    return Promise.reject(normalized)
  },
)

function normalizeApiError(error: unknown): ApiRequestError {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<Partial<ApiErrorResponse>>
    const data = axiosError.response?.data
    const status = axiosError.response?.status ?? 0

    if (data && typeof data.message === 'string') {
      return new ApiRequestError({
        message: data.message,
        status: data.status ?? status,
        error: data.error ?? 'Request Failed',
        path: data.path ?? axiosError.config?.url ?? '',
        fieldErrors: data.fieldErrors,
      })
    }

    if (axiosError.code === 'ECONNABORTED') {
      return new ApiRequestError({
        message: 'The request timed out. Please try again.',
        status: 408,
        error: 'Request Timeout',
        path: axiosError.config?.url ?? '',
      })
    }

    if (!axiosError.response) {
      return new ApiRequestError({
        message: 'Unable to reach the server. Please check your connection.',
        status: 0,
        error: 'Network Error',
        path: axiosError.config?.url ?? '',
      })
    }

    return new ApiRequestError({
      message: 'An unexpected error occurred while processing your request.',
      status,
      error: axiosError.response.statusText || 'Error',
      path: axiosError.config?.url ?? '',
    })
  }

  return new ApiRequestError({
    message: 'An unexpected client error occurred.',
    status: 0,
    error: 'Client Error',
    path: '',
  })
}

export default apiClient
