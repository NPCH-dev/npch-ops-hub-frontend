import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth'
import Layout from './Layout'
import Login from './pages/Login'
import LegacyFrame from './pages/LegacyFrame'
import Wiki from './pages/Wiki'
import Development from './pages/Development'
import SwissAdminHub from "./pages/SwissAdminHub"
import FinanceAdmin from "./pages/FinanceAdmin"
import Users from "./pages/Users"

export default function App() {
  const { user, loading } = useAuth()
  if (loading) return <div className="center muted">Loading…</div>
  if (!user) return <Login />
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Navigate to="/today" replace />} />
        <Route path="/today" element={<LegacyFrame />} />
        <Route path="/dashboard" element={<LegacyFrame />} />
        <Route path="/orders" element={<LegacyFrame />} />
        <Route path="/orders/new" element={<LegacyFrame />} />
        <Route path="/orders/:id" element={<LegacyFrame />} />
        <Route path="/inquiries" element={<LegacyFrame />} />
        <Route path="/bookings" element={<LegacyFrame />} />
        <Route path="/trainers" element={<LegacyFrame />} />
        <Route path="/approvals" element={<LegacyFrame />} />
        <Route path="/questions" element={<LegacyFrame />} />
        <Route path="/invoices" element={<LegacyFrame />} />
        <Route path="/payments" element={<LegacyFrame />} />
        <Route path="/sprint" element={<LegacyFrame />} />
        <Route path="/backlog" element={<LegacyFrame />} />
        <Route path="/development" element={<Development />} />
        <Route path="/swiss-admin" element={<SwissAdminHub />} />
        <Route path="/finance-admin" element={<FinanceAdmin />} />
        <Route path="/finance-admin/:ent" element={<FinanceAdmin />} />
        <Route path="/finance-admin/:ent/:view" element={<FinanceAdmin />} />
        <Route path="/tasks" element={<LegacyFrame />} />
        <Route path="/delivery" element={<LegacyFrame />} />
        <Route path="/servers" element={<LegacyFrame />} />
        <Route path="/users" element={<Users />} />
        <Route path="/settings" element={<LegacyFrame />} />
        <Route path="/wiki" element={<Wiki />} />
        <Route path="/:page" element={<LegacyFrame />} />
        <Route path="/:page/:id" element={<LegacyFrame />} />
      </Route>
    </Routes>
  )
}
