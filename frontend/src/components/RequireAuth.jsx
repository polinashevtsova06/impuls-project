import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext.js'

/** Пускает только вошедших; после входа пользователь вернется на страницу, куда шел. */
function RequireAuth() {
  const { user, status } = useAuth()
  const location = useLocation()

  if (status === 'checking') {
    return <p className="container status">Проверяем вход…</p>
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  return <Outlet />
}

export default RequireAuth
