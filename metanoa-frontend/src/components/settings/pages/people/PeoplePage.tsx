import React, { useState } from 'react'
import { ColumnDef } from "@tanstack/react-table"
import { DataTable } from '@/components/datatable/data-table'
import { createTableConfig } from '@/components/datatable/data-table-columns'
import { Button } from "@/components/ui/button"
import { MoreHorizontal, Trash2, Edit } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useTranslation } from "react-i18next"
import { TeamDialog, TeamMember, TeamDialogMode } from './TeamDialog'

/**
 * People Page Component
 * Main entry point for user and team management
 * Styled to match the reference design exactly
 */
export function PeoplePage() {
  const { t } = useTranslation()
  
  // Team state management
  const [teamData, setTeamData] = useState<TeamMember[]>([
    {
      id: "1",
      name: "Sujith Paul",
      role: "Admin",
      access: ["Therapy", "Assessment", "Goals"]
    },
    {
      id: "2",
      name: "Dr. Sarah Johnson",
      role: "Therapist",
      access: ["Therapy", "Sessions"]
    },
    {
      id: "3",
      name: "Dr. Michael Chen",
      role: "Therapist",
      access: ["Assessment", "Goals"]
    },
    {
      id: "4",
      name: "Lisa Thompson",
      role: "Coordinator",
      access: ["Sessions", "Reports"]
    }
  ])

  // Dialog states
  const [teamDialogOpen, setTeamDialogOpen] = useState(false)
  const [teamDialogMode, setTeamDialogMode] = useState<TeamDialogMode>("add")
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null)

  const handleAddTeam = () => {
    setTeamDialogMode("add")
    setSelectedMember(null)
    setTeamDialogOpen(true)
  }

  const handleEditMember = (id: string) => {
    const member = teamData.find(m => m.id === id)
    if (member) {
      setSelectedMember(member)
      setTeamDialogMode("edit")
      setTeamDialogOpen(true)
    }
  }

  const handleSaveTeam = async (memberData: Omit<TeamMember, 'id'>) => {
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      if (teamDialogMode === "add") {
        // Add new member
        const newMember: TeamMember = {
          ...memberData,
          id: String(Date.now()), // Simple ID generation
        }
        setTeamData(prev => [...prev, newMember])
        console.log("Team member added:", newMember)
      } else if (teamDialogMode === "edit" && selectedMember) {
        // Update existing member
        setTeamData(prev => 
          prev.map(member => 
            member.id === selectedMember.id 
              ? { ...memberData, id: selectedMember.id }
              : member
          )
        )
        console.log("Team member updated:", { ...memberData, id: selectedMember.id })
      }
    } catch (error) {
      console.error("Error saving team member:", error)
      throw error // Re-throw to let dialog handle the error
    }
  }

  const handleDeleteMember = (id: string) => {
    console.log("Delete member clicked for ID:", id)
    // TODO: Implement delete confirmation dialog later
    // For now, just remove from state
    setTeamData(prev => prev.filter(member => member.id !== id))
  }

  // Define columns for the team table
  const teamColumns: ColumnDef<typeof teamData[0]>[] = [
    {
      accessorKey: "name",
      header: "Name",
      size: 300, // Using pixel-based for consistency with goals
      minSize: 200,
      maxSize: 400,
    },
    {
      accessorKey: "role",
      header: "Role",
      size: 150,
      minSize: 100,
      maxSize: 200,
    },
    {
      accessorKey: "access",
      header: "Access",
      size: 120,
      minSize: 80,
      maxSize: 150,
      cell: ({ row }) => {
        const access = row.getValue("access") as string[]
        const deptCount = access.length
        const deptText = deptCount === 1 ? "Dept" : "Depts"
        return (
          <span className="text-sm text-muted-foreground">
            {deptCount} {deptText}
          </span>
        )
      },
    },
    {
      id: "actions",
      header: ({ column }) => (
        <div className="text-right">Actions</div>
      ),
      size: 80,
      minSize: 80,
      maxSize: 80,
      cell: ({ row }) => {
        const member = row.original

        return (
          <div data-column-id="actions" className="flex justify-end w-full">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <span className="sr-only">Open menu</span>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => handleEditMember(member.id)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleDeleteMember(member.id)} className="text-red-600">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Remove
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )
      },
    },
  ]

  return (
    <div className="flex flex-1 flex-col">
      {/* Team Management Section */}
      <div className="space-y-6">
        <div className="space-y-0">
          <div className="mb-2 pb-2 border-b border-border">
            <h2 className="text-base font-medium text-foreground">Team Management</h2>
          </div>
          
          {/* Team Table */}
          <div className="mt-4 w-full">
            <DataTable
              data={teamData}
              columns={teamColumns}
              config={createTableConfig({
                enableSearch: true,
                enablePagination: false,
                enableSelection: false,
                enableColumnVisibility: false,
                enableDragAndDrop: false,
                enableColumnSizing: true,
                searchPlaceholder: "Search team members...",
                onAdd: handleAddTeam,
                addButtonText: "Add Team",
                showAddButton: true,
              })}
            />
          </div>
        </div>
      </div>
      
      {/* Team Dialog */}
      <TeamDialog
        mode={teamDialogMode}
        member={selectedMember}
        onSave={handleSaveTeam}
        open={teamDialogOpen}
        onOpenChange={setTeamDialogOpen}
      />
    </div>
  )
}
