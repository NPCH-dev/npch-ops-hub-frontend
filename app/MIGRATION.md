# React migration checklist

Source of truth for porting the old single-file SPA (`index.html`, served at `/legacy.html`) to `app/`.

- [x] Login (password + Google)
- [x] Orderbook list
- [x] Development board (tickets)
- [x] Deployment chain (Deployment-Agent target frontend-dev, Deploy-Now webhook)
- [x] Order detail: header, SP stepper, master data, Activities (notes), Comments
- [x] Order detail: editing master data, status transitions, archive
- [ ] Order detail: stage fields, Files, Emails, AI insights (need backend shapes, see notes)
- [x] New Order (from booking or blank, payment model)
- [x] User management and roles
- [ ] Agents and infrastructure (admin/n8n)
- [x] Sprint, Backlog
- [x] Dashboard, Today
- [ ] Cockpit
- [x] Invoices, Payments
- [ ] Finance dashboard (P&L, liquidity)
- [x] Inquiries, Bookings, Approvals, Questions
- [ ] Proposals
- [x] Trainers
- [ ] Delivery calendar, Tasks, Notes, Wiki, Prompts, Status
- [x] Settings (profile, API URL)
- [x] Responsive layout (off-canvas menu, scrollable tables, below 900px)
