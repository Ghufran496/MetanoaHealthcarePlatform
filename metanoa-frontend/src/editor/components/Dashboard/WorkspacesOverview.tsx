import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, Folder, FileText, FolderOpen, MoreHorizontal, Edit2, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { EmptyState } from '@/editor/components/common'
import {
  EditorDialog,
  EditorDialogContent,
  EditorDialogDescription,
  EditorDialogFooter,
  EditorDialogHeader,
  EditorDialogTitle,
} from "@/components/ui/editor-dialog"
import { Label } from "@/components/ui/label"
import { AddWorkspaceModal } from './AddWorkspaceModal'
import { useTranslation } from "react-i18next"

interface Form {
  id: string
  name: string
  createdAt: string
  status: 'active' | 'draft'
}

interface Workspace {
  id: string
  title: string
  forms: Form[]
}

interface WorkspacesOverviewProps {
  workspaces: Workspace[]
  onWorkspaceClick: (workspaceName: string) => void
  onCreateWorkspace: (name: string) => void
  onRenameWorkspace: (newName: string, currentName: string, redirect?: boolean) => void
  onDeleteWorkspace: (workspaceId: string, workspaceName: string) => void
}

export function WorkspacesOverview({
  workspaces,
  onCreateWorkspace,
  onRenameWorkspace,
  onDeleteWorkspace
}: WorkspacesOverviewProps) {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [renameDialogOpen, setRenameDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [addWorkspaceModalOpen, setAddWorkspaceModalOpen] = useState(false)
  const [selectedWorkspace, setSelectedWorkspace] = useState<Workspace | null>(null)
  const [newWorkspaceName, setNewWorkspaceName] = useState('')
  const [openPopoverId, setOpenPopoverId] = useState<string | null>(null)
  const popoverRef = useRef<HTMLDivElement>(null)

  // Handle click outside to close popover
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setOpenPopoverId(null)
      }
    }

    if (openPopoverId) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [openPopoverId])

  const handleWorkspaceClick = (workspace: Workspace) => {
    const workspaceSlug = workspace.title.toLowerCase().replace(/\s+/g, '-')
    navigate(`/dashboard/workspaces/${workspaceSlug}`)
  }

  const filteredWorkspaces = workspaces.filter(workspace =>
    workspace.title.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleRenameClick = (workspace: Workspace) => {
    setSelectedWorkspace(workspace)
    setNewWorkspaceName(workspace.title)
    setRenameDialogOpen(true)
    setOpenPopoverId(null) // Close popover
  }

  const handleRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedWorkspace && newWorkspaceName.trim() && onRenameWorkspace) {
      // Pass false to avoid redirecting after rename when in overview list
      onRenameWorkspace(newWorkspaceName.trim(), selectedWorkspace.title, false)
      setRenameDialogOpen(false)
      setSelectedWorkspace(null)
      setNewWorkspaceName('')
    }
  }

  const handleDeleteClick = (workspace: Workspace) => {
    setSelectedWorkspace(workspace)
    setDeleteDialogOpen(true)
    setOpenPopoverId(null) // Close popover
  }

  const { t } = useTranslation()

  const handleDeleteConfirm = () => {
    if (selectedWorkspace && onDeleteWorkspace) {
      onDeleteWorkspace(selectedWorkspace.id, selectedWorkspace.title)
      setDeleteDialogOpen(false)
      setSelectedWorkspace(null)
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Main Content */}
      <div className="flex-1 p-6 space-y-6">
        {/* Header Section */}
        <div className='flex justify-between items-center'>
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Folder className="h-6 w-6 text-primary" />
              <h1 className="text-2xl font-bold">{t("workspaces.title", "Workspaces")}</h1>
            </div>
          </div>

          {/* Create New Workspace Button */}
          <div>
            <Button onClick={() => setAddWorkspaceModalOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              {t("workspaces.create_new", "Create New Workspace")}
            </Button>
          </div>
        </div>
        {/* Workspaces Section */}
        <div className="space-y-4">
          <div className="flex items-center">
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t("workspaces.search_placeholder", "Search workspaces...")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Workspaces List */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredWorkspaces.map((workspace) => (
              <Card
                key={workspace.id}
                className="cursor-pointer hover:shadow-md transition-shadow relative group overflow-visible"
                onClick={() => handleWorkspaceClick(workspace)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Folder className="h-4 w-4" />
                      {workspace.title}
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      {/* Form count removed */}
                      <div className="relative" ref={openPopoverId === workspace.id ? popoverRef : null}>
                        <Button
                          variant="ghost"
                          size="sm"
                          className={`h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-accent relative z-10 ${
                            openPopoverId === workspace.id ? 'opacity-100' : ''
                          }`}
                          onClick={(e) => {
                            e.stopPropagation()

                            setOpenPopoverId(openPopoverId === workspace.id ? null : workspace.id)
                          }}
                        >
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">{t("common.open_menu", "Open menu")}</span>
                        </Button>
                        
                        {/* Custom Dropdown Menu */}
                        {openPopoverId === workspace.id && (
                          <div className="absolute right-0 top-full mt-1 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg z-50 p-2">
                            <div className="space-y-1">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()

                                  handleRenameClick(workspace)
                                }}
                                className="w-full flex items-center justify-start gap-2 h-8 px-2 text-sm rounded-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                              >
                                <Edit2 className="h-4 w-4" />
                                {t("workspaces.rename", "Rename")}
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()

                                  handleDeleteClick(workspace)
                                }}
                                className="w-full flex items-center justify-start gap-2 h-8 px-2 text-sm rounded-sm text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                              >
                                <Trash2 className="h-4 w-4" />
                                {t("common.delete", "Delete")}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <FileText className="h-3 w-3" />
                      {workspace.forms.length === 0
                        ? t("workspaces.no_forms", "No forms yet")
                        : t("workspaces.form_count", { count: workspace.forms.length, defaultValue: "{{count}} form{{count, plural, one {} other {s}}}" })
                      }
                    </div>
                    {/* Latest form info removed */}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredWorkspaces.length === 0 && (
            <>
              {searchQuery ? (
                <EmptyState
                  icon={Search}
                  title={t("workspaces.no_results.title", "No workspaces found")}
                  description={t("workspaces.no_results.description", { query: searchQuery, defaultValue: "No workspaces match \"{{query}}\". Try adjusting your search terms." })}
                  size="sm"
                />
              ) : (
                <EmptyState
                  icon={FolderOpen}
                  title={t("workspaces.empty.title", "No workspaces yet")}
                  description={t("workspaces.empty.description", "Create your first workspace to start organizing your forms and projects.")}
                  actionLabel={t("workspaces.create_new", "Create New Workspace")}
                  onAction={() => setAddWorkspaceModalOpen(true)}
                />
              )}
            </>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <EditorDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <EditorDialogContent className="sm:max-w-[425px]">
          <EditorDialogHeader>
            <EditorDialogTitle>{t("workspaces.delete.title", "Delete workspace")}</EditorDialogTitle>
            <EditorDialogDescription>
              {t("workspaces.delete.description", { name: selectedWorkspace?.title, defaultValue: "Are you sure you want to delete the workspace \"{{name}}\"? This action cannot be undone and will permanently delete all forms and data within this workspace." })}
            </EditorDialogDescription>
          </EditorDialogHeader>
          <EditorDialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              {t("common.cancel", "Cancel")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDeleteConfirm}
            >
              {t("workspaces.delete.confirm", "Delete Workspace")}
            </Button>
          </EditorDialogFooter>
        </EditorDialogContent>
      </EditorDialog>

      {/* Rename Dialog */}
      <EditorDialog open={renameDialogOpen} onOpenChange={setRenameDialogOpen}>
        <EditorDialogContent className="sm:max-w-[425px]">
          <EditorDialogHeader>
            <EditorDialogTitle>{t("workspaces.rename_title", "Rename workspace")}</EditorDialogTitle>
          </EditorDialogHeader>
          <form onSubmit={handleRenameSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="workspace-name">{t("workspaces.name_label", "Workspace name")}</Label>
              <Input
                id="workspace-name"
                value={newWorkspaceName}
                onChange={(e) => setNewWorkspaceName(e.target.value)}
                placeholder={t("workspaces.name_placeholder", "Enter workspace name...")}
                autoFocus
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setRenameDialogOpen(false)}
              >
                {t("common.cancel", "Cancel")}
              </Button>
              <Button type="submit" disabled={!newWorkspaceName.trim()}>
                {t("common.save_changes", "Save Changes")}
              </Button>
            </div>
          </form>
        </EditorDialogContent>
      </EditorDialog>

      {/* Add Workspace Modal */}
      <AddWorkspaceModal
        open={addWorkspaceModalOpen}
        onOpenChange={setAddWorkspaceModalOpen}
        onAddWorkspace={onCreateWorkspace}
      />
    </div>
  )
}
