import { useState } from "react"
import { showToast } from "@/editor/lib/toast"
import { getAuthHeaders } from "@/lib/auth"

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'

export interface FormData {
  name: string;
  description?: string;
  formType?: string;
  formDefinition: any;
  formHtml?: string;
  workspaceId: string;
  createdBy?: string;
  isActive?: boolean;
}

export interface Form {
  id: string;
  name: string;
  description?: string;
  formType: string;
  formDefinition: any;
  formHtml?: string;
  workspaceId: string;
  createdBy?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  count?: number;
}

export function useForms() {
  const [forms, setForms] = useState<Form[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Save a form to the backend
  const saveForm = async (formData: FormData): Promise<ApiResponse<Form>> => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`${API_BASE_URL}/forms`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(formData),
      })

      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.message || 'Failed to save form')
      }

      if (result.success) {
        // Add the new form to local state
        if (result.data) {
          setForms(prev => [...prev, result.data])
        }
        
        // Show success toast
        if (showToast.form?.created) {
          showToast.form.created(formData.name)
        } else {

        }
      }

      return result
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to save form'
      setError(errorMessage)

      // Show appropriate error toast
      if (errorMessage.includes('fetch')) {
        if (showToast.api?.connectionError) {
          showToast.api.connectionError()
        } else {
          console.error('Connection error')
        }
      } else {
        if (showToast.form?.createError) {
          showToast.form.createError(errorMessage)
        } else {
          console.error('Create error:', errorMessage)
        }
      }

      return {
        success: false,
        message: errorMessage,
        error: errorMessage
      }
    } finally {
      setLoading(false)
    }
  }

  // Update an existing form
  const updateForm = async (formId: string, formData: Partial<FormData>): Promise<ApiResponse<Form>> => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`${API_BASE_URL}/forms/${formId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(formData),
      })

      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.message || 'Failed to update form')
      }

      if (result.success) {
        // Update the form in local state
        if (result.data) {
          setForms(prev => prev.map(form => 
            form.id === formId ? result.data : form
          ))
        }
        
        // Show success toast
        if (showToast.form?.updated) {
          showToast.form.updated(formData.name || 'Form')
        } else {

        }
      }

      return result
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update form'
      setError(errorMessage)

      // Show appropriate error toast
      if (errorMessage.includes('fetch')) {
        if (showToast.api?.connectionError) {
          showToast.api.connectionError()
        } else {
          console.error('Connection error')
        }
      } else {
        if (showToast.form?.updateError) {
          showToast.form.updateError(errorMessage)
        } else {
          console.error('Update error:', errorMessage)
        }
      }

      return {
        success: false,
        message: errorMessage,
        error: errorMessage
      }
    } finally {
      setLoading(false)
    }
  }

  // Get a form by ID
  const getFormById = async (formId: string): Promise<ApiResponse<Form>> => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`${API_BASE_URL}/forms/${formId}`, {
        headers: getAuthHeaders()
      })
      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.message || 'Failed to get form')
      }

      return result
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to get form'
      setError(errorMessage)

      // Show appropriate error toast
      if (errorMessage.includes('fetch')) {
        if (showToast.api?.connectionError) {
          showToast.api.connectionError()
        } else {
          console.error('Connection error')
        }
      } else {
        // Use generic error since loadError doesn't exist
        showToast.error('Failed to load form', errorMessage)
      }

      return {
        success: false,
        message: errorMessage,
        error: errorMessage
      }
    } finally {
      setLoading(false)
    }
  }

  // Get forms by workspace
  const getFormsByWorkspace = async (workspaceId: string): Promise<ApiResponse<Form[]>> => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`${API_BASE_URL}/forms/workspace/${workspaceId}`, {
        headers: getAuthHeaders()
      })
      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.message || 'Failed to get forms')
      }

      if (result.success && result.data) {
        setForms(result.data)
      }

      return result
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to get forms'
      setError(errorMessage)

      // Show appropriate error toast
      if (errorMessage.includes('fetch')) {
        if (showToast.api?.connectionError) {
          showToast.api.connectionError()
        } else {
          console.error('Connection error')
        }
      } else {
        // Use generic error since loadError doesn't exist
        showToast.error('Failed to load forms', errorMessage)
      }

      return {
        success: false,
        message: errorMessage,
        error: errorMessage
      }
    } finally {
      setLoading(false)
    }
  }

  // Get all forms
  const getAllForms = async (): Promise<ApiResponse<Form[]>> => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`${API_BASE_URL}/forms`, {
        headers: getAuthHeaders()
      })
      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.message || 'Failed to get forms')
      }

      if (result.success && result.data) {
        setForms(result.data)
      }

      return result
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to get forms'
      setError(errorMessage)

      // Show appropriate error toast
      if (errorMessage.includes('fetch')) {
        if (showToast.api?.connectionError) {
          showToast.api.connectionError()
        } else {
          console.error('Connection error')
        }
      } else {
        // Use generic error since loadError doesn't exist
        showToast.error('Failed to load forms', errorMessage)
      }

      return {
        success: false,
        message: errorMessage,
        error: errorMessage
      }
    } finally {
      setLoading(false)
    }
  }

  // Delete a form
  const deleteForm = async (formId: string, formName?: string): Promise<ApiResponse<any>> => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`${API_BASE_URL}/forms/${formId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      })
      
      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.message || 'Failed to delete form')
      }
      
      if (result.success) {
        // Remove form from local state
        setForms(prev => prev.filter(form => form.id !== formId))
        
        // Show success toast
        if (showToast.form?.deleted) {
          showToast.form.deleted(formName || 'Form')
        } else {

        }
      }
      
      return result
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete form'
      setError(errorMessage)
      
      // Show appropriate error toast
      if (errorMessage.includes('fetch')) {
        if (showToast.api?.connectionError) {
          showToast.api.connectionError()
        } else {
          console.error('Connection error')
        }
      } else {
        if (showToast.form?.deleteError) {
          showToast.form.deleteError(errorMessage)
        } else {
          console.error('Delete error:', errorMessage)
        }
      }

      return {
        success: false,
        message: errorMessage,
        error: errorMessage
      }
    } finally {
      setLoading(false)
    }
  }

  // Search forms
  const searchForms = async (searchTerm?: string): Promise<ApiResponse<Form[]>> => {
    try {
      setLoading(true)
      setError(null)

      const url = searchTerm 
        ? `${API_BASE_URL}/forms/search?q=${encodeURIComponent(searchTerm)}`
        : `${API_BASE_URL}/forms`

      const response = await fetch(url, {
        headers: getAuthHeaders()
      })
      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.message || 'Failed to search forms')
      }

      return result
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to search forms'
      setError(errorMessage)

      // Show appropriate error toast
      if (errorMessage.includes('fetch')) {
        if (showToast.api?.connectionError) {
          showToast.api.connectionError()
        } else {
          console.error('Connection error')
        }
      } else {
        // Use generic error since loadError doesn't exist
        showToast.error('Failed to search forms', errorMessage)
      }

      return {
        success: false,
        message: errorMessage,
        error: errorMessage
      }
    } finally {
      setLoading(false)
    }
  }

  return {
    forms,
    loading,
    error,
    saveForm,
    updateForm,
    getFormById,
    getFormsByWorkspace,
    getAllForms,
    deleteForm,
    searchForms,
  }
}
