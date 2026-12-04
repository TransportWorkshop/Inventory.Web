import { Navigate, Outlet } from 'react-router-dom'
import { useSession } from './session'

export default function RequireSession() {
  const { user } = useSession()

  return user === null ? <Navigate to="/login" replace /> : <Outlet />
}
