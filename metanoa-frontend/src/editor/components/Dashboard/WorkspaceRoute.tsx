import { useNavigate, useParams } from "react-router-dom"
import { WorkspaceManager } from "./WorkspaceManager"

interface Form {
  id: string
  name: string
  createdAt: string
  status: 'active' | 'draft'
}

interface Workspace {
  id: string
  title: string
  url: string
  icon?: any
  isActive?: boolean
  forms: Form[]
}

interface WorkspaceRouteProps {
  workspaces: Workspace[]
  onRenameWorkspace: (newName: string, currentName: string, redirect?: boolean) => void
  onCreateForm: (workspaceName: string, formName: string) => Promise<string | null>
  onRenameForm: (formId: string, newName: string) => void
  onDuplicateForm: (formId: string) => void
  onDeleteForm: (formId: string) => void
  onDeleteWorkspace: (workspaceId: string, workspaceName: string) => void
  onRefreshForms?: () => void
}

export function WorkspaceRoute({ 
  workspaces,
  onRenameWorkspace,
  onCreateForm,
  onRenameForm,
  onDuplicateForm,
  onDeleteForm,
  onDeleteWorkspace,
  onRefreshForms
}: WorkspaceRouteProps) {
  const { workspaceName } = useParams<{ workspaceName: string }>()
  const navigate = useNavigate()
  
  const currentWorkspace = workspaces.find(workspace => 
    workspace.title.toLowerCase().replace(/\s+/g, '-') === workspaceName
  )

  if (!currentWorkspace) {
    return <div>Workspace not found</div>
  }

  return (
    <div className="flex flex-col h-full">
      <WorkspaceManager 
        workspaceName={currentWorkspace.title}
        workspaceId={currentWorkspace.id}
        forms={currentWorkspace.forms}
        onWorkspaceNameChange={(newName) => onRenameWorkspace(newName, currentWorkspace.title, true)}
        onCreateForm={onCreateForm}
        onRenameForm={onRenameForm}
        onDuplicateForm={onDuplicateForm}
        onDeleteForm={onDeleteForm}
        onDeleteWorkspace={onDeleteWorkspace}
        onRefreshForms={onRefreshForms}
      />
    </div>
  )
}
