import React, { useState } from 'react'
import { ColumnDef } from "@tanstack/react-table"
import { DataTable } from '@/components/datatable/data-table'
import { createTableConfig } from '@/components/datatable/data-table-columns'
import { Button } from "@/components/ui/button"
import { MoreHorizontal, Trash2, Edit, Plus } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useTranslation } from "react-i18next"
import { DynamicOrganisationDialog } from './DynamicOrganisationDialog'
import { BranchDialog, Branch, BranchDialogMode } from './BranchDialog'

/**
 * Organisation Page Component
 * Main entry point for organisation settings and branch management
 * Styled to match the Profile page pattern for organisation name
 * Includes branches table similar to People page
 */
export function OrganisationPage() {
  const { t } = useTranslation()
  
  // Organisation state
  const [currentOrganisationName, setCurrentOrganisationName] = useState("Metanoa Healthcare")
  
  // Dialog states
  const [organisationDialogOpen, setOrganisationDialogOpen] = useState(false)
  const [branchDialogOpen, setBranchDialogOpen] = useState(false)
  const [branchDialogMode, setBranchDialogMode] = useState<BranchDialogMode>("add")
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null)
  
  // Sample branch data with 10 branches covering all statuses
  const [branchesData, setBranchesData] = useState<Branch[]>([
    {
      id: "1",
      name: "Main Branch",
      location: "San Francisco, CA",
      status: "Active",
    },
    {
      id: "2",
      name: "Downtown Clinic",
      location: "San Francisco, CA", 
      status: "Active"
    },
    {
      id: "3",
      name: "North Bay Center",
      location: "Marin County, CA",
      status: "Inactive"
    },
    {
      id: "4",
      name: "East Bay Facility",
      location: "Oakland, CA",
      status: "Planning"
    },
    {
      id: "5",
      name: "Peninsula Medical Center",
      location: "Palo Alto, CA",
      status: "Active"
    },
    {
      id: "6",
      name: "South Bay Clinic",
      location: "San Jose, CA",
      status: "Maintenance"
    },
    {
      id: "7",
      name: "Mountain View Branch",
      location: "Mountain View, CA",
      status: "Active"
    },
    {
      id: "8",
      name: "Fremont Healthcare Hub",
      location: "Fremont, CA",
      status: "Inactive"
    },
    {
      id: "9",
      name: "Berkeley Wellness Center",
      location: "Berkeley, CA",
      status: "Maintenance"
    },
    {
      id: "10",
      name: "Walnut Creek Branch",
      location: "Walnut Creek, CA",
      status: "Planning"
    }
  ])

  const handleChangeOrganisationName = () => {
    setOrganisationDialogOpen(true)
  }

  const handleSaveOrganisationName = async (newName: string) => {
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000))
      setCurrentOrganisationName(newName)
      console.log("Organisation name updated to:", newName)
    } catch (error) {
      console.error("Error updating organisation name:", error)
      throw error // Re-throw to let dialog handle the error
    }
  }

  const handleAddBranch = () => {
    setBranchDialogMode("add")
    setSelectedBranch(null)
    setBranchDialogOpen(true)
  }

  const handleSaveBranch = async (branchData: Omit<Branch, 'id'>) => {
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      if (branchDialogMode === "add") {
        // Add new branch
        const newBranch: Branch = {
          ...branchData,
          id: String(Date.now()), // Simple ID generation
        }
        setBranchesData(prev => [...prev, newBranch])
        console.log("Branch added:", newBranch)
      } else if (branchDialogMode === "edit" && selectedBranch) {
        // Update existing branch
        setBranchesData(prev => 
          prev.map(branch => 
            branch.id === selectedBranch.id 
              ? { ...branchData, id: selectedBranch.id }
              : branch
          )
        )
        console.log("Branch updated:", { ...branchData, id: selectedBranch.id })
      }
    } catch (error) {
      console.error("Error saving branch:", error)
      throw error // Re-throw to let dialog handle the error
    }
  }

  const handleEditBranch = (id: string) => {
    const branch = branchesData.find(b => b.id === id)
    if (branch) {
      setSelectedBranch(branch)
      setBranchDialogMode("edit")
      setBranchDialogOpen(true)
    }
  }

  const handleDeleteBranch = (id: string) => {
    console.log("Delete branch clicked for ID:", id)
    // TODO: Implement delete confirmation dialog later
    // For now, just remove from state
    setBranchesData(prev => prev.filter(branch => branch.id !== id))
  }

  // Define columns for the branches table
  const branchColumns: ColumnDef<typeof branchesData[0]>[] = [
    {
      accessorKey: "name",
      header: "Name",
      size: 300,
      minSize: 200,
      maxSize: 400,
    },
    {
      accessorKey: "location",
      header: "Location",
      size: 200,
      minSize: 150,
      maxSize: 300,
    },
    {
      accessorKey: "status",
      header: "Status",
      size: 120,
      minSize: 100,
      maxSize: 150,
      cell: ({ row }) => {
        const status = row.getValue("status") as string
        const isActive = status === "Active"
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            isActive 
              ? "bg-green-100 text-green-800" 
              : "bg-yellow-100 text-yellow-800"
          }`}>
            {status}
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
        const branch = row.original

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
                <DropdownMenuItem onClick={() => handleEditBranch(branch.id)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleDeleteBranch(branch.id)} className="text-red-600">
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
    <div className="space-y-6">
      {/* Organisation Name Section - styled like Profile page */}
      <div className="space-y-0">
        <h2 className="text-base font-medium text-foreground mb-2 pb-2 border-b border-border">Company</h2>
        <div className="flex items-center justify-between py-4">
          <div className="space-y-1">
            <h3 className="text-sm font-medium text-foreground">Name</h3>
            <p className="text-sm text-muted-foreground">{currentOrganisationName}</p>
          </div>
          <button 
            onClick={handleChangeOrganisationName} 
            className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3"
          >
            Change name
          </button>
          </div>
        </div>

      {/* Branches Management Section */}
      <div className="space-y-0">
        <div className="mb-2 pb-2 border-b border-border">
          <h2 className="text-base font-medium text-foreground">Branches</h2>
        </div>

        {/* Branches Table */}
        <div className="mt-4 w-full">
          <DataTable
            data={branchesData}
            columns={branchColumns}
            config={createTableConfig({
              enableSearch: true,
              enablePagination: false,
              enableSelection: false,
              enableColumnVisibility: false,
              enableDragAndDrop: false,
              enableColumnSizing: true,
              searchPlaceholder: "Search branches...",
              onAdd: handleAddBranch,
              addButtonText: "Add Branch",
              showAddButton: true,
            })}
          />
        </div>
      </div>
      
      {/* Dynamic Organisation Dialog */}
      <DynamicOrganisationDialog
        type="companyName"
        currentValue={currentOrganisationName}
        onSave={handleSaveOrganisationName}
        open={organisationDialogOpen}
        onOpenChange={setOrganisationDialogOpen}
      />

      {/* Branch Dialog */}
      <BranchDialog
        mode={branchDialogMode}
        branch={selectedBranch}
        onSave={handleSaveBranch}
        open={branchDialogOpen}
        onOpenChange={setBranchDialogOpen}
      />
    </div>
  )
}
