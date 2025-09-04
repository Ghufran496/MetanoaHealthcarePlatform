import { useEffect } from "react"
import { Routes, Route, useNavigate, useLocation } from "react-router-dom"
import { WorkspacesRoute } from "./WorkspacesRoute"
import { WorkspaceRoute } from "./WorkspaceRoute"
import { FormBuilderRoute } from "./FormBuilderRoute"
import { FormSubmissions } from "../Forms/FormSubmissions"
import { FormPublishedSuccess } from "../Forms/FormPublishedSuccess"
import { useWorkspaces } from "@/editor/apiHooks/useWorkspaces"
import { ErrorDisplay } from "@/editor/components/common"
import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { FormBuilder } from "./FormBuilder"
import { PublicFormFill } from "@/editor/components/Forms/PublicFormFill"

// Skeleton component for workspaces loading
function WorkspacesSkeleton() {
  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 p-6 space-y-6">
        {/* Header Section Skeleton */}
        <div className='flex justify-between items-center'>
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Skeleton className="h-6 w-6" />
              <Skeleton className="h-8 w-32" />
            </div>
          </div>
          <div>
            <Skeleton className="h-10 w-40" />
          </div>
        </div>

        {/* Search Section Skeleton */}
        <div className="space-y-4">
          <div className="flex items-center">
            <div className="relative w-64">
              <Skeleton className="h-10 w-64" />
            </div>
          </div>

          {/* Workspaces Grid Skeleton */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Card key={index} className="cursor-pointer hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-4 w-4" />
                      <Skeleton className="h-5 w-24" />
                    </div>
                    <Skeleton className="h-8 w-8 rounded" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-3 w-3" />
                      <Skeleton className="h-4 w-20" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function Dashboard() {
  const navigate = useNavigate()
  const location = useLocation()

  const {
    workspaces,
    loading,
    error,
    handleWorkspaceClick,
    handleAddWorkspace,
    handleCreateWorkspace,
    handleWorkspaceNameChange,
    handleCreateForm,
    handleRenameForm,
    handleDuplicateForm,
    handleDeleteForm,
    handleDeleteWorkspace,
    fetchWorkspaces
  } = useWorkspaces()

  // Redirect to workspaces if on dashboard root
  useEffect(() => {
    if (location.pathname === '/dashboard' || location.pathname === '/dashboard/') {
      navigate('/dashboard/workspaces', { replace: true })
    }
  }, [location.pathname, navigate])

  // Show skeleton loading state
  if (loading) {
    return <WorkspacesSkeleton />
  }

  // Show error state
  if (error) {
    return (
      <ErrorDisplay
        title="Error Loading Workspaces"
        message={error}
        onRetry={() => window.location.reload()}
        onGoHome={() => navigate('/dashboard/workspaces')}
        className="h-full"
      />
    )
  }

  return (
    <Routes>
      {/* Legacy flat form routes (kept for backward compatibility) */}
      <Route path="forms/:formId/edit" element={<FormBuilder workspaces={workspaces} />} />
      <Route path="forms/:formId/submissions" element={<FormSubmissions />} />
      <Route path="forms/:formId/published" element={<FormPublishedSuccess />} />
      <Route path="forms/:formId/response" element={<PublicFormFill />} />

      {/* New nested form routes inside workspace context */}
      <Route path="workspaces/:workspaceSlug/forms/:formId">
        <Route path="edit" element={<FormBuilder workspaces={workspaces} />} />
        <Route path="submissions" element={<FormSubmissions />} />
        <Route path="published" element={<FormPublishedSuccess />} />
        <Route path="response" element={<PublicFormFill />} />
      </Route>
      <Route
        path="workspaces"
        element={
          <WorkspacesRoute
            workspaces={workspaces}
            onWorkspaceClick={handleWorkspaceClick}
            onCreateWorkspace={handleCreateWorkspace}
            onRenameWorkspace={handleWorkspaceNameChange}
            onDeleteWorkspace={handleDeleteWorkspace}
            onRefreshForms={() => fetchWorkspaces(true)}
          />
        }
      />

      <Route
        path="workspaces/:workspaceName/:formName"
        element={
          <FormBuilderRoute
            workspaces={workspaces}
          />
        }
      />
      <Route
        path="workspaces/:workspaceName"
        element={
          <WorkspaceRoute
            workspaces={workspaces}
            onRenameWorkspace={handleWorkspaceNameChange}
            onCreateForm={handleCreateForm}
            onRenameForm={handleRenameForm}
            onDuplicateForm={handleDuplicateForm}
            onDeleteForm={handleDeleteForm}
            onDeleteWorkspace={handleDeleteWorkspace}
            onRefreshForms={() => fetchWorkspaces(true)}
          />
        }
      />

      <Route path="forms/:formId/response" element={<PublicFormFill />} />
      <Route path="patient/:id/forms/:formId/response" element={<PublicFormFill />} />
    </Routes>
  )
}
