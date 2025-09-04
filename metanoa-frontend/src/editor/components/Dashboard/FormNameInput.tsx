import React, { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { FileText, ArrowRight, Loader2 } from 'lucide-react'

interface FormNameInputProps {
  onCreateForm: (workspaceName: string, formName: string) => Promise<string | null>
}

export function FormNameInput({ onCreateForm }: FormNameInputProps) {
  const navigate = useNavigate()
  const { workspaceName } = useParams<{ workspaceName: string }>()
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
          // Navigate to the form builder with the form ID
          navigate(`/dashboard/workspaces/${workspaceSlug}/forms/${formId}/edit`)
        } else {
          // Fallback to old navigation if form ID is not available
          const formSlug = formName.trim().toLowerCase().replace(/\s+/g, '-')
          navigate(`/dashboard/workspaces/${workspaceSlug}/forms/${formSlug}/edit`)
        }
      } catch (error) {
        console.error('Error creating form:', error)
      } finally {
        setIsCreating(false)
      }
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit(e as any)
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 p-6 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <FileText className="h-6 w-6 text-primary" />
              </div>
            </div>
            <CardTitle className="text-xl">Create New Form</CardTitle>
            <p className="text-sm text-muted-foreground">
              Give your form a name to get started. You can always change it later.
            </p>
          </CardHeader>
          <CardContent>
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

              <Button 
                type="submit" 
                className="w-full gap-2" 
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
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
