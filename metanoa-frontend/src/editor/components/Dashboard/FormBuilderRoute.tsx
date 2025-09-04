import { useNavigate, useParams } from "react-router-dom"
import { FormBuilder } from "./FormBuilder"

interface FormBuilderRouteProps {
  workspaces: any[]
}

export function FormBuilderRoute({ workspaces }: FormBuilderRouteProps) {
  const { workspaceName, formName } = useParams<{ workspaceName: string; formName: string }>()
  const navigate = useNavigate()
  
  // Decode names from URL
  const decodedWorkspaceName = workspaceName?.replace(/-/g, ' ') || ''
  const decodedFormName = formName?.replace(/-/g, ' ') || ''

  return (
    <div className="flex flex-col h-full">
      <FormBuilder workspaces={workspaces} />
    </div>
  )
}
