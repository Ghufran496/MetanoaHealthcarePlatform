import React, { useState } from 'react'
import { Plus, Folder } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  EditorDialog,
  EditorDialogContent,
  EditorDialogHeader,
  EditorDialogTitle,
} from '@/components/ui/editor-dialog'
import { useTranslation } from 'react-i18next'

interface AddWorkspaceModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAddWorkspace: (name: string) => void
}

export function AddWorkspaceModal({ open, onOpenChange, onAddWorkspace }: AddWorkspaceModalProps) {
  const { t } = useTranslation()
  const [workspaceName, setWorkspaceName] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (workspaceName.trim()) {
      onAddWorkspace(workspaceName.trim())
      setWorkspaceName('')
      onOpenChange(false)
    }
  }

  const handleCancel = () => {
    setWorkspaceName('')
    onOpenChange(false)
  }

  return (
    <EditorDialog open={open} onOpenChange={onOpenChange}>
      <EditorDialogContent className="sm:max-w-[425px]">
        <EditorDialogHeader>
          <EditorDialogTitle className="flex items-center gap-2">
            <Folder className="h-5 w-5" />
            {t("workspaces.create_new", "Create New Workspace")}
          </EditorDialogTitle>
        </EditorDialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="workspace-name">{t("workspaces.name_label", "Workspace Name")}</Label>
            <Input
              id="workspace-name"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              placeholder={t("workspaces.name_placeholder", "Enter workspace name...")}
              autoFocus
            />
          </div>
          <div className="flex gap-2 pt-4">
            <Button type="submit" disabled={!workspaceName.trim()} className="gap-2">
              <Plus className="h-4 w-4" />
              {t("workspaces.create", "Create Workspace")}
            </Button>
            <Button type="button" variant="outline" onClick={handleCancel}>
              {t("common.cancel", "Cancel")}
            </Button>
          </div>
        </form>
      </EditorDialogContent>
    </EditorDialog>
  )
} 
