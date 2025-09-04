"use client"

import { Plus, type LucideIcon } from "lucide-react"
import {
  SidebarGroup,
  SidebarGroupLabel,

} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"

export function NavMain({
  onWorkspaceClick,
  onAddWorkspace,
}: {
  items: {
    title: string
    url: string
    icon?: LucideIcon
    isActive?: boolean
    items?: {
      title: string
      url: string
    }[]
  }[]
  onWorkspaceClick?: (workspaceName: string) => void
  onAddWorkspace?: () => void
}) {
  return (
    <SidebarGroup>
      <div className="flex items-center justify-between px-2">
        <SidebarGroupLabel
          className="cursor-pointer hover:text-foreground transition-colors"
          onClick={() => onWorkspaceClick?.('Assessments')}
        >
          Assessments
        </SidebarGroupLabel>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0 hover:bg-accent"
          onClick={onAddWorkspace}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      {/* List of workspaces/forms intentionally hidden as per new requirements */}
    </SidebarGroup>
  )
}
