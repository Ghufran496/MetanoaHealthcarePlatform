import React, { useState } from 'react'
import { Plus, Folder } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface AddWorkspaceProps {
  onAddWorkspace: (name: string) => void
  onCancel: () => void
}

export function AddWorkspace({ onAddWorkspace, onCancel }: AddWorkspaceProps) {
  const [workspaceName, setWorkspaceName] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (workspaceName.trim()) {
      onAddWorkspace(workspaceName.trim())
      setWorkspaceName('')
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Main Content */}
      <div className="flex-1 p-6">
        <div className="max-w-md mx-auto mt-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Folder className="h-5 w-5" />
                Create New Workspace
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="workspace-name">Workspace Name</Label>
                  <Input
                    id="workspace-name"
                    value={workspaceName}
                    onChange={(e) => setWorkspaceName(e.target.value)}
                    placeholder="Enter workspace name..."
                    autoFocus
                  />
                </div>
                <div className="flex gap-2 pt-4">
                  <Button type="submit" disabled={!workspaceName.trim()} className="gap-2">
                    <Plus className="h-4 w-4" />
                    Create Workspace
                  </Button>
                  <Button type="button" variant="outline" onClick={onCancel}>
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
