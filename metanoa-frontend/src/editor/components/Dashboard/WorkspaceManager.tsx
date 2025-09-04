import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, Edit2, Folder, Trash2, MoreHorizontal, Copy, FileText, BarChart3 } from 'lucide-react'
import { generateFormEditUrl } from '@/editor/helpers/formUtils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { EditorDialog, EditorDialogContent, EditorDialogDescription, EditorDialogFooter, EditorDialogHeader, EditorDialogTitle } from '@/components/ui/editor-dialog'
import { Label } from '@/components/ui/label'
import { CreateFormModal } from './CreateFormModal'

interface Form {
  id: string
  name: string
  createdAt: string
  status: 'active' | 'draft'
}

interface WorkspaceManagerProps {
  workspaceName: string
  workspaceId: string
  forms: Form[]
  onWorkspaceNameChange: (name: string) => void
  onCreateForm: (workspaceName: string, formName: string) => Promise<string | null>
  onRenameForm?: (formId: string, newName: string) => void
  onDuplicateForm?: (formId: string) => void
  onDeleteForm?: (formId: string) => void
  onDeleteWorkspace?: (workspaceId: string, workspaceName: string) => void
  onRefreshForms?: () => void
}

export function WorkspaceManager({
  workspaceName,
  workspaceId,
  forms,
  onWorkspaceNameChange,
  onCreateForm,
  onRenameForm,
  onDuplicateForm,
  onDeleteForm,
  onDeleteWorkspace,
  onRefreshForms
}: WorkspaceManagerProps) {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [renameFormDialogOpen, setRenameFormDialogOpen] = useState(false)
  const [renameWorkspaceDialogOpen, setRenameWorkspaceDialogOpen] = useState(false)
  const [deleteFormDialogOpen, setDeleteFormDialogOpen] = useState(false)
  const [deleteWorkspaceDialogOpen, setDeleteWorkspaceDialogOpen] = useState(false)
  const [createFormModalOpen, setCreateFormModalOpen] = useState(false)
  const [selectedForm, setSelectedForm] = useState<Form | null>(null)
  const [newFormName, setNewFormName] = useState('')
  const [newWorkspaceName, setNewWorkspaceName] = useState('')
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null)
  const [openWorkspaceDropdown, setOpenWorkspaceDropdown] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const workspaceDropdownRef = useRef<HTMLDivElement>(null)

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenDropdownId(null)
      }
      if (workspaceDropdownRef.current && !workspaceDropdownRef.current.contains(event.target as Node)) {
        setOpenWorkspaceDropdown(false)
      }
    }

    if (openDropdownId || openWorkspaceDropdown) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [openDropdownId, openWorkspaceDropdown])

  // Refresh forms when coming back to the page
  useEffect(() => {
    if (onRefreshForms) {
      onRefreshForms()
    }

  }, [])


  const filteredForms = forms.filter(form =>
    form.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleCreateNewForm = () => {
    setCreateFormModalOpen(true)
  }

  const handleFormCreated = async (workspaceName: string, formName: string): Promise<string | null> => {
    try {
      const formId = await onCreateForm(workspaceName, formName)
      if (formId) {
        const workspaceSlug = workspaceName.toLowerCase().replace(/\s+/g, '-')
        navigate(`/dashboard/workspaces/${workspaceSlug}/forms/${formId}/edit`)
      }
      return formId
    } catch (error) {
      console.error('Error creating form:', error)
      return null
    }
  }

  const handleWorkspaceRenameClick = () => {
    setNewWorkspaceName(workspaceName)
    setRenameWorkspaceDialogOpen(true)
  }

  const handleWorkspaceRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (newWorkspaceName.trim() && onWorkspaceNameChange) {
      onWorkspaceNameChange(newWorkspaceName.trim())
      setRenameWorkspaceDialogOpen(false)
      setNewWorkspaceName('')
    }
  }

  const handleWorkspaceDeleteClick = () => {
    setDeleteWorkspaceDialogOpen(true)
    setOpenWorkspaceDropdown(false) // Close dropdown
  }

  const handleWorkspaceDeleteConfirm = () => {
    if (onDeleteWorkspace) {
      onDeleteWorkspace(workspaceId, workspaceName)
      setDeleteWorkspaceDialogOpen(false)
    }
  }

  const handleFormRenameClick = (form: Form) => {
    setSelectedForm(form)
    setNewFormName(form.name)
    setRenameFormDialogOpen(true)
    setOpenDropdownId(null) // Close dropdown
  }

  const handleFormRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedForm && newFormName.trim() && onRenameForm) {
      onRenameForm(selectedForm.id, newFormName.trim())
      setRenameFormDialogOpen(false)
      setSelectedForm(null)
      setNewFormName('')
    }
  }

  const handleDuplicate = (formId: string) => {
    if (onDuplicateForm) {
      onDuplicateForm(formId)
    }
    setOpenDropdownId(null) // Close dropdown
  }

  const handleFormDeleteClick = (form: Form) => {
    setSelectedForm(form)
    setDeleteFormDialogOpen(true)
    setOpenDropdownId(null) // Close dropdown
  }

  const handleFormDeleteConfirm = () => {
    if (selectedForm && onDeleteForm) {
      onDeleteForm(selectedForm.id)
      setDeleteFormDialogOpen(false)
      setSelectedForm(null)
    }
  }

  const workspaceSlug = workspaceName.toLowerCase().replace(/\s+/g, '-')

  const handleFormEdit = (form: Form) => {
    navigate(generateFormEditUrl(workspaceSlug, form.id))
  }

  const handleFormClick = (formId: string) => {
    navigate(`/dashboard/workspaces/${workspaceSlug}/forms/${formId}/submissions`)
    setOpenDropdownId(null) // Close dropdown
  }

  return (
    <div className="flex flex-col h-full">
      {/* Main Content */}
      <div className="flex-1 p-6 space-y-6">
        <div className='flex justify-between item-center'>
          {/* Workspace Name Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Folder className="h-6 w-6 text-primary" />
              <div className="flex items-center gap-2 flex-1">
                <h1 className="text-2xl font-bold">{workspaceName}</h1>
                <div className="relative" ref={openWorkspaceDropdown ? workspaceDropdownRef : null}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className={`h-8 w-8 p-0 ${openWorkspaceDropdown ? 'bg-accent' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation()
                      setOpenWorkspaceDropdown(!openWorkspaceDropdown)
                    }}
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>

                  {/* Custom Dropdown Menu */}
                  {openWorkspaceDropdown && (
                    <div className="absolute right-0 top-full mt-1 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg z-50 p-2">
                      <div className="space-y-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleWorkspaceRenameClick()
                          }}
                          className="w-full flex items-center justify-start gap-2 h-8 px-2 text-sm rounded-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        >
                          <Edit2 className="h-4 w-4" />
                          Rename
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleWorkspaceDeleteClick()
                          }}
                          className="w-full flex items-center justify-start gap-2 h-8 px-2 text-sm rounded-sm text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Create New Form Button */}
          <div>
            <Button onClick={handleCreateNewForm} className="gap-2">
              <Plus className="h-4 w-4" />
              Create New Form
            </Button>
          </div>
        </div>
        {/* Forms Section */}
        <div className="space-y-4">
          <div className="flex items-center">
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search forms..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Forms List */}
          <div className="space-y-2">
            {filteredForms.map((form) => (
              <div
                key={form.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors cursor-pointer"
              >
                <div
                  className="flex items-center gap-3 cursor-pointer w-full"
                  onClick={() => handleFormClick(form.id)}
                >
                  {/* Left: form name and date */}
                  <div className="w-1/2">
                    <h3 className="font-medium truncate max-w-xs">{form.name}</h3>
                  </div>

                  {/* Center column removed */}
                </div>



                <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  <Badge variant={form.status === 'active' ? 'default' : 'secondary'}>
                    {form.status}
                  </Badge>

                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleFormEdit(form)
                    }}
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleFormDeleteClick(form)
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>

                  <div className="relative" ref={openDropdownId === form.id ? dropdownRef : null}>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={`h-8 w-8 p-0 ${openDropdownId === form.id ? 'bg-accent' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation()
                        setOpenDropdownId(openDropdownId === form.id ? null : form.id)
                      }}
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>

                    {/* Custom Dropdown Menu */}
                    {openDropdownId === form.id && (
                      <div className="absolute right-0 top-full mt-1 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg z-50 py-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleFormClick(form.id)
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        >
                          <BarChart3 className="h-4 w-4" />
                          View Submissions
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleFormEdit(form)
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        >
                          <Edit2 className="h-4 w-4" />
                          Edit
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleFormRenameClick(form)
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        >
                          <FileText className="h-4 w-4" />
                          Rename
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDuplicate(form.id)
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        >
                          <Copy className="h-4 w-4" />
                          Duplicate
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleFormDeleteClick(form)
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredForms.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              {searchQuery ? 'No forms found matching your search.' : 'No forms created yet.'}
            </div>
          )}
        </div>
      </div>

      {/* Delete Form Confirmation Dialog */}
      <EditorDialog open={deleteFormDialogOpen} onOpenChange={setDeleteFormDialogOpen}>
        <EditorDialogContent className="sm:max-w-[425px]">
          <EditorDialogHeader>
            <EditorDialogTitle>Delete form</EditorDialogTitle>
            <EditorDialogDescription>
              Are you sure you want to delete the form "{selectedForm?.name}"?
              This action cannot be undone and will permanently delete the form and all its submissions.
            </EditorDialogDescription>
          </EditorDialogHeader>
          <EditorDialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteFormDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleFormDeleteConfirm}
            >
              Delete Form
            </Button>
          </EditorDialogFooter>
        </EditorDialogContent>
      </EditorDialog>

      {/* Rename Workspace Dialog */}
      <EditorDialog open={renameWorkspaceDialogOpen} onOpenChange={setRenameWorkspaceDialogOpen}>
        <EditorDialogContent className="sm:max-w-[425px]">
          <EditorDialogHeader>
            <EditorDialogTitle>Rename workspace</EditorDialogTitle>
          </EditorDialogHeader>
          <form onSubmit={handleWorkspaceRenameSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="workspace-name">Workspace name</Label>
              <Input
                id="workspace-name"
                value={newWorkspaceName}
                onChange={(e) => setNewWorkspaceName(e.target.value)}
                placeholder="Enter workspace name..."
                autoFocus
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setRenameWorkspaceDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={!newWorkspaceName.trim()}>
                Save Changes
              </Button>
            </div>
          </form>
        </EditorDialogContent>
      </EditorDialog>

      {/* Rename Form Dialog */}
      <EditorDialog open={renameFormDialogOpen} onOpenChange={setRenameFormDialogOpen}>
        <EditorDialogContent className="sm:max-w-[425px]">
          <EditorDialogHeader>
            <EditorDialogTitle>Rename this form</EditorDialogTitle>
          </EditorDialogHeader>
          <form onSubmit={handleFormRenameSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="form-name">Form name</Label>
              <Input
                id="form-name"
                value={newFormName}
                onChange={(e) => setNewFormName(e.target.value)}
                placeholder="Enter form name..."
                autoFocus
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setRenameFormDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={!newFormName.trim()}>
                Complete
              </Button>
            </div>
          </form>
        </EditorDialogContent>
      </EditorDialog>

      {/* Delete Workspace Confirmation Dialog */}
      <EditorDialog open={deleteWorkspaceDialogOpen} onOpenChange={setDeleteWorkspaceDialogOpen}>
        <EditorDialogContent className="sm:max-w-[425px]">
          <EditorDialogHeader>
            <EditorDialogTitle>Delete workspace</EditorDialogTitle>
            <EditorDialogDescription>
              Are you sure you want to delete the workspace "{workspaceName}"?
              This action cannot be undone and will permanently delete all forms and data within this workspace.
            </EditorDialogDescription>
          </EditorDialogHeader>
          <EditorDialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteWorkspaceDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleWorkspaceDeleteConfirm}
            >
              Delete Workspace
            </Button>
          </EditorDialogFooter>
        </EditorDialogContent>
      </EditorDialog>

      {/* Create Form Modal */}
      <CreateFormModal
        open={createFormModalOpen}
        onOpenChange={setCreateFormModalOpen}
        workspaceName={workspaceName}
        onCreateForm={handleFormCreated}
      />
    </div>
  )
}
