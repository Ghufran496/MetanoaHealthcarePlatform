import { WorkspacesOverview } from "./WorkspacesOverview"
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

interface WorkspacesRouteProps {
  workspaces: Workspace[]
  onWorkspaceClick: (workspaceName: string) => void
  onCreateWorkspace: (name: string) => void
  onRenameWorkspace: (newName: string, currentName: string, redirect?: boolean) => void
  onDeleteWorkspace: (workspaceId: string, workspaceName: string) => void
  onRefreshForms?: () => void;
}

export function WorkspacesRoute({ 
  workspaces, 
  onWorkspaceClick, 
  onCreateWorkspace,
  onRenameWorkspace,
  onDeleteWorkspace
}: WorkspacesRouteProps) {

  return (
    <div className="flex flex-col h-full">
      <WorkspacesOverview
        workspaces={workspaces}
        onWorkspaceClick={onWorkspaceClick}
        onCreateWorkspace={onCreateWorkspace}
        onRenameWorkspace={onRenameWorkspace}
        onDeleteWorkspace={onDeleteWorkspace}
      />
    </div>
  )
}
