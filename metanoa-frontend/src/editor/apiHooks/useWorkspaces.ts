import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Folder } from "lucide-react"
import type { Form, Workspace } from "../components/Dashboard/types"
import { showToast } from "@/editor/lib/toast"
import { getAuthHeaders } from "@/lib/auth"

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'

export function useWorkspaces() {
  const navigate = useNavigate()

  const [workspaces, setWorkspaces] = useState<Workspace[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch forms for a specific workspace
  const fetchWorkspaceForms = async (workspaceId: string): Promise<Form[]> => {
    try {
      const response = await fetch(`${API_BASE_URL}/forms/workspace/${workspaceId}`, {
        headers: getAuthHeaders()
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch workspace forms')
      }

      if (data.success) {
        // Transform backend form data to frontend format
        return data.data.map((form: any) => ({
          id: form.id,
          name: form.name,
          createdAt: form.createdAt,
          status: form.isActive ? 'active' : 'draft'
        }))
      } else {
        throw new Error(data.message || 'Failed to fetch workspace forms')
      }
    } catch (err) {
      console.error(`Error fetching forms for workspace ${workspaceId}:`, err)
      return [] // Return empty array on error to prevent breaking the UI
    }
  }

  // Fetch workspaces from backend
  // The `silent` flag allows background refreshes without toggling the global loading state.
  const fetchWorkspaces = async (silent = false) => {
    try {
      if (!silent) {
        setLoading(true)
      }
      setError(null)

      const response = await fetch(`${API_BASE_URL}/workspaces`, {
        headers: getAuthHeaders()
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch workspaces')
      }

      if (data.success) {
        // Transform backend data to frontend format and fetch forms for each workspace
        const workspacesWithForms = await Promise.all(
          data.data.map(async (workspace: any) => {
            const forms = await fetchWorkspaceForms(workspace.id)
            return {
              id: workspace.id,
              title: workspace.title,
              url: workspace.url,
              icon: Folder,
              isActive: workspace.isActive,
              forms: forms
            }
          })
        )

        setWorkspaces(workspacesWithForms)
      } else {
        throw new Error(data.message || 'Failed to fetch workspaces')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch workspaces'
      setError(errorMessage)

      // Show appropriate toast based on error type
      if (errorMessage.includes('fetch')) {
        showToast.api.connectionError()
      } else {
        showToast.workspace.loadError(errorMessage)
      }
    } finally {
      if (!silent) {
        setLoading(false)
      }
    }
  }

  // Load workspaces on component mount
  useEffect(() => {
    fetchWorkspaces()
  }, [])

  const handleWorkspaceClick = (workspaceName: string) => {
    if (workspaceName === 'Assessments') {
      navigate('/dashboard/workspaces')
    } else {
      const workspaceSlug = workspaceName.toLowerCase().replace(/\s+/g, '-')
      navigate(`/dashboard/workspaces/${workspaceSlug}`)
    }
  }

  const handleAddWorkspace = () => {
    // This will be handled by the modal in the component
    // The actual workspace creation is handled by handleCreateWorkspace
  }

  const handleCreateWorkspace = async (name: string) => {

    try {
      setError(null)

      const response = await fetch(`${API_BASE_URL}/workspaces`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          title: name,
          url: '#',
          isActive: false
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to create workspace')
      }

      if (data.success) {
        // Dismiss loading toast and show success
        showToast.workspace.created(name)

        // Refresh workspaces list silently so we don't trigger the global spinner
        await fetchWorkspaces(true)

        // Navigate to the newly created workspace
        const workspaceSlug = name.toLowerCase().replace(/\s+/g, '-')
        navigate(`/dashboard/workspaces/${workspaceSlug}`)
      } else {
        throw new Error(data.message || 'Failed to create workspace')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create workspace'
      setError(errorMessage)

      // Show appropriate error toast
      if (errorMessage.includes('fetch')) {
        showToast.api.connectionError()
      } else {
        showToast.workspace.createError(errorMessage)
      }
    }
  }



  const handleWorkspaceNameChange = async (
    newName: string,
    currentWorkspaceName: string,
    redirect: boolean = true
  ) => {

    try {
      setError(null)

      // Find the workspace to update
      const workspaceToUpdate = workspaces.find(w => w.title === currentWorkspaceName)
      if (!workspaceToUpdate) {
        throw new Error('Workspace not found')
      }

      const response = await fetch(`${API_BASE_URL}/workspaces/${workspaceToUpdate.id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          title: newName
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update workspace')
      }

      if (data.success) {
        // Show success toast
        showToast.workspace.updated(newName)

        // Refresh workspaces list silently
        await fetchWorkspaces(true)

        // Navigate to new URL with updated name only if redirect is desired
        if (redirect) {
          const newSlug = newName.toLowerCase().replace(/\s+/g, '-')
          navigate(`/dashboard/workspaces/${newSlug}`, { replace: true })
        }
      } else {
        throw new Error(data.message || 'Failed to update workspace')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update workspace'
      setError(errorMessage)

      // Show appropriate error toast
      if (errorMessage.includes('fetch')) {
        showToast.api.connectionError()
      } else {
        showToast.workspace.updateError(errorMessage)
      }
    }
  }

  const handleCreateForm = async (workspaceName: string, formName: string): Promise<string | null> => {
    try {
      setError(null)

      const workspaceSlug = workspaceName.toLowerCase().replace(/\s+/g, '-')

      const workspace = workspaces.find(w => {
        const currentSlug = w.title.toLowerCase().replace(/\s+/g, '-')
        return currentSlug === workspaceSlug
      })

      if (!workspace) {
        throw new Error(`Workspace not found. Looking for: "${workspaceSlug}", Available: ${workspaces.map(w => w.title.toLowerCase().replace(/\s+/g, '-')).join(', ')}`)
      }

      const response = await fetch(`${API_BASE_URL}/forms`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          name: formName,
          description: '',
          formType: 'Assessment',
          formDefinition: {
            type: 'form',
            content: []
          },
          workspaceId: workspace.id,
          isActive: false
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to create form')
      }

      if (data.success) {
        // Show success toast
        if (showToast.form?.created) {
          showToast.form.created(formName)
        } else {

        }

        // Refresh workspaces to get updated forms silently
        await fetchWorkspaces(true)

        // Return the form ID for navigation
        return data.data.id
      } else {
        throw new Error(data.message || 'Failed to create form')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create form'
      setError(errorMessage)

      // Show appropriate error toast
      if (errorMessage.includes('fetch')) {
        showToast.api.connectionError()
      } else {
        if (showToast.form?.createError) {
          showToast.form.createError(errorMessage)
        } else {
          console.error('Form creation error:', errorMessage)
        }
      }
      return null
    }
  }

  const handleRenameForm = async (formId: string, newName: string) => {
    try {
      setError(null)

      const response = await fetch(`${API_BASE_URL}/forms/${formId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          name: newName
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to rename form')
      }

      if (data.success) {
        // Show success toast
        if (showToast.form?.updated) {
          showToast.form.updated(newName)
        } else {

        }

        // Refresh workspaces to get updated forms silently
        await fetchWorkspaces(true)
      } else {
        throw new Error(data.message || 'Failed to rename form')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to rename form'
      setError(errorMessage)

      // Show appropriate error toast
      if (errorMessage.includes('fetch')) {
        showToast.api.connectionError()
      } else {
        if (showToast.form?.updateError) {
          showToast.form.updateError(errorMessage)
        } else {
          console.error('Form rename error:', errorMessage)
        }
      }
    }
  }

  const handleDuplicateForm = async (formId: string) => {
    try {
      setError(null)

      // First, get the original form data
      const response = await fetch(`${API_BASE_URL}/forms/${formId}`, {
        headers: getAuthHeaders()
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch form for duplication')
      }

      if (data.success) {
        const originalForm = data.data

        // Create a duplicate with modified name
        const duplicateResponse = await fetch(`${API_BASE_URL}/forms`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({
            name: `${originalForm.name} (Copy)`,
            description: originalForm.description,
            formType: originalForm.formType,
            formDefinition: originalForm.formDefinition,
            formHtml: originalForm.formHtml,
            workspaceId: originalForm.workspaceId,
            isActive: false
          })
        })

        const duplicateData = await duplicateResponse.json()

        if (!duplicateResponse.ok) {
          throw new Error(duplicateData.message || 'Failed to duplicate form')
        }

        if (duplicateData.success) {
          // Show success toast
          if (showToast.form?.duplicated) {
            showToast.form.duplicated(originalForm.name)
          } else {

          }

          // Refresh workspaces to get updated forms silently
          await fetchWorkspaces(true)
        } else {
          throw new Error(duplicateData.message || 'Failed to duplicate form')
        }
      } else {
        throw new Error(data.message || 'Failed to fetch form for duplication')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to duplicate form'
      setError(errorMessage)

      // Show appropriate error toast
      if (errorMessage.includes('fetch')) {
        showToast.api.connectionError()
      } else {
        if (showToast.form?.duplicateError) {
          showToast.form.duplicateError(errorMessage)
        } else {
          console.error('Form duplication error:', errorMessage)
        }
      }
    }
  }

  const handleDeleteForm = async (formId: string) => {
    try {
      setError(null)

      const response = await fetch(`${API_BASE_URL}/forms/${formId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete form')
      }

      if (data.success) {
        // Show success toast
        if (showToast.form?.deleted) {
          showToast.form.deleted('Form')
        } else {

        }

        // Refresh workspaces to get updated forms silently
        await fetchWorkspaces(true)
      } else {
        throw new Error(data.message || 'Failed to delete form')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete form'
      setError(errorMessage)

      // Show appropriate error toast
      if (errorMessage.includes('fetch')) {
        showToast.api.connectionError()
      } else {
        if (showToast.form?.deleteError) {
          showToast.form.deleteError(errorMessage)
        } else {
          console.error('Form deletion error:', errorMessage)
        }
      }
    }
  }

  const handleDeleteWorkspace = async (workspaceId: string, workspaceName: string) => {
    try {
      setError(null)

      const response = await fetch(`${API_BASE_URL}/workspaces/${workspaceId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete workspace')
      }

      if (data.success) {
        // Show success toast
        showToast.workspace.deleted(workspaceName)

        // Navigate back to workspaces list
        navigate('/dashboard/workspaces')

        // Refresh workspaces list silently
        await fetchWorkspaces(true)
      } else {
        throw new Error(data.message || 'Failed to delete workspace')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete workspace'
      setError(errorMessage)

      // Show appropriate error toast
      if (errorMessage.includes('fetch')) {
        showToast.api.connectionError()
      } else {
        showToast.workspace.deleteError(errorMessage)
      }
    }
  }

  return {
    workspaces,
    loading,
    error,
    fetchWorkspaces,
    handleWorkspaceClick,
    handleAddWorkspace,
    handleCreateWorkspace,
    handleWorkspaceNameChange,
    handleCreateForm,
    handleRenameForm,
    handleDuplicateForm,
    handleDeleteForm,
    handleDeleteWorkspace,
  }
}
