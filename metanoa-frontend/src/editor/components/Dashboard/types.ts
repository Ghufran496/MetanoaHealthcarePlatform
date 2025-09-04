import { type LucideIcon } from "lucide-react"

export interface Form {
  id: string
  name: string
  createdAt: string
  status: 'active' | 'draft'
}

export interface Workspace {
  id: string
  title: string
  url: string
  icon?: LucideIcon
  isActive?: boolean
  forms: Form[]
}
