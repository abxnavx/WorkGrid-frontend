import type { ReactNode } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

interface RouteGuardProps {
  children?: ReactNode
}

export function ProtectedRoute({ children }: RouteGuardProps) {
  const { isAuthenticated, isAdmin } = useAuth()
  const location = useLocation()

  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />
  }

  return children ? <>{children}</> : <Outlet />
}

export function GuestOnlyRoute({ children }: RouteGuardProps) {
  const { isAuthenticated, isAdmin } = useAuth()

  if (isAuthenticated && isAdmin) {
    return <Navigate to="/admin/dashboard" replace />
  }

  return children ? <>{children}</> : <Outlet />
}

export default ProtectedRoute
