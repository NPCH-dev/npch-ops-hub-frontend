import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth'
import Layout from './Layout'
import Login from './pages/Login'
import Orders from './pages/Orders'
import OrderDetail from './pages/OrderDetail'
import NewOrder from './pages/NewOrder'
import DataPage from './pages/DataPage'
import Development from './pages/Development'
import Users from './pages/Users'
import Today from './pages/Today'
import Dashboard from './pages/Dashboard'
import Settings from './pages/Settings'
import { Backlog, SprintBoard } from './pages/Sprint'
import { Approvals, Bookings, Inquiries, Invoices, Payments, Questions, Trainers } from './pages/Lists'

export default function App() {
  const { user, loading } = useAuth()
  if (loading) return <div className="center muted">Loading…</div>
  if (!user) return <Login />
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Navigate to="/today" replace />} />
        <Route path="/today" element={<Today />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/orders/new" element={<NewOrder />} />
        <Route path="/orders/:id" element={<OrderDetail />} />
        <Route path="/inquiries" element={<Inquiries />} />
        <Route path="/bookings" element={<Bookings />} />
        <Route path="/trainers" element={<Trainers />} />
        <Route path="/approvals" element={<Approvals />} />
        <Route path="/questions" element={<Questions />} />
        <Route path="/invoices" element={<Invoices />} />
        <Route path="/payments" element={<Payments />} />
        <Route path="/sprint" element={<SprintBoard />} />
        <Route path="/backlog" element={<Backlog />} />
        <Route path="/development" element={<Development />} />
        <Route path="/tasks" element={<DataPage title="Tasks" path="/tasks?limit=200" />} />
        <Route path="/delivery" element={<DataPage title="Delivery calendar" path="/delivery/calendar?year=2026" />} />
        <Route path="/servers" element={<DataPage title="Servers" path="/admin/system/servers" />} />
        <Route path="/users" element={<Users />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/today" replace />} />
      </Route>
    </Routes>
  )
}
