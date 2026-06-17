import { createBrowserRouter, Navigate } from 'react-router-dom'
import JoinPage from './pages/JoinPage'
import GamePage from './pages/GamePage'
import AdminLogin from './pages/admin/AdminLogin'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminPoints from './pages/admin/AdminPoints'
import AdminGrading from './pages/admin/AdminGrading'
import AdminLayout from './pages/admin/AdminLayout'

export const router = createBrowserRouter([
  { path: '/', element: <JoinPage /> },
  { path: '/spel', element: <GamePage /> },
  { path: '/admin/login', element: <AdminLogin /> },
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: 'dashboard', element: <AdminDashboard /> },
      { path: 'punten', element: <AdminPoints /> },
      { path: 'beoordelen', element: <AdminGrading /> },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])
