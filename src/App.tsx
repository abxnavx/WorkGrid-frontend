import { Navigate, Route, Routes } from 'react-router-dom'
import AdminLayout from './layouts/AdminLayout'
import AdminDashboardPage from './pages/admin/AdminDashboardPage'
import AdminLoginPage from './pages/admin/AdminLoginPage'
import CreateUserPage from './pages/admin/users/CreateUserPage'
import EditUserPage from './pages/admin/users/EditUserPage'
import UserDetailsPage from './pages/admin/users/UserDetailsPage'
import UsersListPage from './pages/admin/users/UsersListPage'
import { GuestOnlyRoute, ProtectedRoute } from './routes/ProtectedRoute'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />

      <Route element={<GuestOnlyRoute />}>
        <Route path="/admin/login" element={<AdminLoginPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          <Route path="/admin/users" element={<UsersListPage />} />
          <Route path="/admin/users/new" element={<CreateUserPage />} />
          <Route path="/admin/users/:id" element={<UserDetailsPage />} />
          <Route path="/admin/users/:id/edit" element={<EditUserPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
    </Routes>
  )
}

export default App
