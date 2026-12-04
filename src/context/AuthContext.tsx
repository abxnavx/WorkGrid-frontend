import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { setApiAccessToken, setUnauthorizedHandler } from '../services/api'
import { authService } from '../services/authService'
import type { AuthResponse, LoginRequest } from '../types/auth'
import type { UserResponse } from '../types/user'

const MAX_TIMEOUT_MS = 2_147_483_647

interface AuthContextValue {
  user: UserResponse | null
  isAuthenticated: boolean
  isAdmin: boolean
  login: (credentials: LoginRequest) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

interface AuthProviderProps {
  children: ReactNode
}

function isValidAdminAuthResponse(authResponse: AuthResponse): boolean {
  const hasValidToken =
    typeof authResponse.accessToken === 'string' &&
    authResponse.accessToken.trim().length > 0

  const hasBearerType =
    typeof authResponse.tokenType === 'string' &&
    authResponse.tokenType.trim().toLowerCase() === 'bearer'

  const hasValidExpiration =
    typeof authResponse.expiresIn === 'number' &&
    Number.isFinite(authResponse.expiresIn) &&
    authResponse.expiresIn > 0

  const hasActiveAdminUser =
    authResponse.user?.role === 'ADMIN' &&
    authResponse.user?.status === 'ACTIVE'

  return (
    hasValidToken &&
    hasBearerType &&
    hasValidExpiration &&
    hasActiveAdminUser
  )
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<UserResponse | null>(null)
  const expirationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearExpirationTimer = useCallback(() => {
    if (expirationTimerRef.current !== null) {
      clearTimeout(expirationTimerRef.current)
      expirationTimerRef.current = null
    }
  }, [])

  const logout = useCallback(() => {
    clearExpirationTimer()
    setApiAccessToken(null)
    setUser(null)
  }, [clearExpirationTimer])

  const scheduleTokenExpiration = useCallback(
    (expiresInSeconds: number) => {
      clearExpirationTimer()

      const expiresAtMs = Date.now() + expiresInSeconds * 1000

      function scheduleStep(): void {
        const remainingMs = expiresAtMs - Date.now()
        if (remainingMs <= 0) {
          logout()
          return
        }

        const nextDelay = Math.min(remainingMs, MAX_TIMEOUT_MS)
        expirationTimerRef.current = setTimeout(() => {
          if (expiresAtMs - Date.now() <= 0) {
            logout()
          } else {
            scheduleStep()
          }
        }, nextDelay)
      }

      scheduleStep()
    },
    [clearExpirationTimer, logout],
  )

  const login = useCallback(
    async (credentials: LoginRequest): Promise<void> => {
      const authResponse = await authService.loginAdmin(credentials)

      if (!isValidAdminAuthResponse(authResponse)) {
        logout()
        throw new Error(
          'Invalid authentication response or insufficient administrator privileges.',
        )
      }

      setApiAccessToken(authResponse.accessToken)
      scheduleTokenExpiration(authResponse.expiresIn)
      setUser(authResponse.user)
    },
    [logout, scheduleTokenExpiration],
  )

  useEffect(() => {
    setUnauthorizedHandler(logout)
    return () => {
      setUnauthorizedHandler(null)
      clearExpirationTimer()
    }
  }, [clearExpirationTimer, logout])

  const value = useMemo<AuthContextValue>(() => {
    const isAdmin = user?.role === 'ADMIN'
    const isAuthenticated = Boolean(user && isAdmin && user.status === 'ACTIVE')
    return {
      user,
      isAuthenticated,
      isAdmin,
      login,
      logout,
    }
  }, [login, logout, user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.')
  }
  return context
}
