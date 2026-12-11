export interface User {
  id: string
  email: string
  full_name: string
  is_active: boolean
  role: string
  roles?: string[]
  permissions?: string[]
}

export interface Order {
  id: string
  status: string
  terminal_status: string
  customer_name: string | null
  customer_email: string | null
  training_title: string | null
  trainer_name: string | null
  notes: string | null
  extra: Record<string, any> | null
}

export interface Ticket {
  id: string
  ticket_id: string
  category: string | null
  title: string
  description: string | null
  status: string
  story_points: number | null
  priority: string | null
  sprint_id: string | null
  assigned_agent: string | null
  created_at: string
  updated_at: string
}
