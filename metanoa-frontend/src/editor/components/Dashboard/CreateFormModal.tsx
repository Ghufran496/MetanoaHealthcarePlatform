import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { FileText, ArrowRight, Loader2 } from 'lucide-react'
import {
  EditorDialog,
  EditorDialogContent,
  EditorDialogHeader,
  EditorDialogTitle,
} from '@/components/ui/editor-dialog'

interface CreateFormModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  workspaceName: string
  onCreateForm: (workspaceName: string, formName: string) => Promise<string | null>
}

export function CreateFormModal({ 
  open, 
  onOpenChange, 
  workspaceName, 
  onCreateForm 
}: CreateFormModalProps) {
  const [formName, setFormName] = useState('')
  const [isCreating, setIsCreating] = useState(false)

  // Keep the original workspace slug for API calls, but decode for display
  const workspaceSlug = workspaceName || ''
  const decodedWorkspaceName = workspaceName?.replace(/-/g, ' ') || ''

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (formName.trim() && workspaceSlug && !isCreating) {
      setIsCreating(true)
      
      try {
        // Pass the workspace slug directly to the API
        const formId = await onCreateForm(workspaceSlug, formName.trim())
        
        if (formId) {
          // Close modal and let parent handle navigation
          onOpenChange(false)
          setFormName('')
          setIsCreating(false)
        } else {
          // Fallback if form ID is not available
          onOpenChange(false)
          setFormName('')
          setIsCreating(false)
        }
      } catch (error) {
        console.error('Error creating form:', error)
        setIsCreating(false)
      }
    }
  }

  const handleCancel = () => {
    setFormName('')
    setIsCreating(false)
    onOpenChange(false)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit(e as any)
    }
  }

  return (
    <EditorDialog open={open} onOpenChange={onOpenChange}>
      <EditorDialogContent className="sm:max-w-[425px]">
        <EditorDialogHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <FileText className="h-6 w-6 text-primary" />
            </div>
          </div>
          <EditorDialogTitle className="text-xl">Create New Form</EditorDialogTitle>
          <p className="text-sm text-muted-foreground">
            Give your form a name to get started. You can always change it later.
          </p>
        </EditorDialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="form-name">Form Name</Label>
            <Input
              id="form-name"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter form name..."
              autoFocus
              className="text-center"
              disabled={isCreating}
            />
          </div>
          
          <div className="text-xs text-muted-foreground text-center">
            <p>Workspace: <span className="font-medium">{decodedWorkspaceName}</span></p>
            <p className="mt-1">
              Next, you'll be taken to the form builder where you can design your form using our drag-and-drop editor.
            </p>
          </div>

          <div className="flex gap-2 pt-4">
            <Button 
              type="submit" 
              className="flex-1 gap-2" 
              disabled={!formName.trim() || isCreating}
            >
              {isCreating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating Form...
                </>
              ) : (
                <>
                  Create Form
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
            <Button type="button" variant="outline" onClick={handleCancel} disabled={isCreating}>
              Cancel
            </Button>
          </div>
        </form>
      </EditorDialogContent>
    </EditorDialog>
  )
} 
