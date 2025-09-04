import { useState } from "react"
import { showToast } from "@/editor/lib/toast"
import { getAuthHeaders } from "@/lib/auth"

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'

export interface FormSubmission {
  id: string
  formId: string
  responses: Record<string, any>
  submittedAt: string
  submitterInfo?: {
    ip?: string
    userAgent?: string
    location?: string
  }
}

export interface SubmissionData {
  formId: string
  responses: Record<string, any>
  submitterInfo?: {
    ip?: string
    userAgent?: string
    location?: string
  }
  patientId?: number // Add patient ID support
}

export interface ApiResponse<T> {
  success: boolean
  message: string
  data?: T
  error?: string
  count?: number
}

export function useFormSubmissions() {
  const [submissions, setSubmissions] = useState<FormSubmission[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Submit a form response
  const submitForm = async (submissionData: SubmissionData): Promise<ApiResponse<FormSubmission>> => {
    try {
      setLoading(true)
      setError(null)

      const payload = {
        formId: submissionData.formId,
        responseData: submissionData.responses,
        status: 'submitted',
        submittedBy: submissionData.patientId,
        // Include patient ID if provided
        ...(submissionData.patientId && { patientId: submissionData.patientId })
      }

      const response = await fetch(`${API_BASE_URL}/form-responses`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      })

      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.message || 'Failed to submit form')
      }

      if (result.success) {
        // Transform the response to match frontend expectations
        const transformedData = {
          id: result.data.id,
          formId: result.data.formId,
          responses: result.data.responseData,
          submittedAt: result.data.createdAt,
          submitterInfo: submissionData.submitterInfo || {}
        }
        
        // Add the new submission to local state
        setSubmissions(prev => [transformedData, ...prev])
        
        // Show success toast
        showToast.success('Form Submitted', 'Your response has been submitted successfully.')
        
        return {
          success: true,
          message: result.message,
          data: transformedData
        }
      }

      return result
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to submit form'
      setError(errorMessage)

      // Show appropriate error toast
      if (errorMessage.includes('fetch')) {
        if (showToast.api?.connectionError) {
          showToast.api.connectionError()
        } else {
          console.error('Connection error')
        }
      } else {
        showToast.error('Submission Failed', errorMessage)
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

  // Get submissions for a specific form
  const getFormSubmissions = async (formId: string): Promise<ApiResponse<FormSubmission[]>> => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`${API_BASE_URL}/form-responses/form/${formId}`, {
        headers: getAuthHeaders()
      })
      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.message || 'Failed to get submissions')
      }

      if (result.success && result.data) {
        // Transform the data to match frontend expectations
        const transformedData = result.data.map((submission: any) => ({
          id: submission.id,
          formId: submission.formId,
          responses: submission.responseData,
          submittedAt: submission.createdAt,
          submitterInfo: {} // Will be populated if available
        }))
        
        setSubmissions(transformedData)
        
        return {
          success: true,
          message: result.message,
          data: transformedData,
          count: result.count
        }
      }

      return result
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to get submissions'
      setError(errorMessage)

      // Show appropriate error toast
      if (errorMessage.includes('fetch')) {
        if (showToast.api?.connectionError) {
          showToast.api.connectionError()
        } else {
          console.error('Connection error')
        }
      } else {
        showToast.error('Failed to load submissions', errorMessage)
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

  // Get a specific submission by ID
  const getSubmissionById = async (submissionId: string): Promise<ApiResponse<FormSubmission>> => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`${API_BASE_URL}/form-responses/${submissionId}`, {
        headers: getAuthHeaders()
      })
      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.message || 'Failed to get submission')
      }

      return result
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to get submission'
      setError(errorMessage)

      // Show appropriate error toast
      if (errorMessage.includes('fetch')) {
        if (showToast.api?.connectionError) {
          showToast.api.connectionError()
        } else {
          console.error('Connection error')
        }
      } else {
        showToast.error('Failed to load submission', errorMessage)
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

  const getPatientSubmissionById = async (submissionId: string): Promise<ApiResponse<FormSubmission>> => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`${API_BASE_URL}/form-responses/patient/${submissionId}`, {
        headers: getAuthHeaders()
      })
      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.message || 'Failed to get submission')
      }

      return result
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to get submission'
      setError(errorMessage)

      // Show appropriate error toast
      if (errorMessage.includes('fetch')) {
        if (showToast.api?.connectionError) {
          showToast.api.connectionError()
        } else {
          console.error('Connection error')
        }
      } else {
        showToast.error('Failed to load submission', errorMessage)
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

  // Delete a submission
  const deleteSubmission = async (submissionId: string): Promise<ApiResponse<any>> => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`${API_BASE_URL}/form-responses/${submissionId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      })
      
      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.message || 'Failed to delete submission')
      }
      
      if (result.success) {
        // Remove submission from local state
        setSubmissions(prev => prev.filter(submission => submission.id !== submissionId))
        
        // Show success toast
        showToast.success('Submission Deleted', 'The submission has been deleted successfully.')
      }
      
      return result
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete submission'
      setError(errorMessage)
      
      // Show appropriate error toast
      if (errorMessage.includes('fetch')) {
        if (showToast.api?.connectionError) {
          showToast.api.connectionError()
        } else {
          console.error('Connection error')
        }
      } else {
        showToast.error('Delete Failed', errorMessage)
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

  // Export submissions data
  const exportSubmissions = async (formId: string, format: 'json' | 'csv' = 'json'): Promise<ApiResponse<any>> => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`${API_BASE_URL}/form-responses/form/${formId}/export?format=${format}`, {
        headers: getAuthHeaders()
      })
      
      if (!response.ok) {
        const result = await response.json()
        throw new Error(result.message || 'Failed to export submissions')
      }

      // Handle file download
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `form-${formId}-submissions.${format}`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      showToast.success('Export Complete', 'Submissions have been exported successfully.')

      return {
        success: true,
        message: 'Export completed successfully'
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to export submissions'
      setError(errorMessage)
      
      // Show appropriate error toast
      if (errorMessage.includes('fetch')) {
        if (showToast.api?.connectionError) {
          showToast.api.connectionError()
        } else {
          console.error('Connection error')
        }
      } else {
        showToast.error('Export Failed', errorMessage)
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

  // Update a submission
  const updateSubmission = async (submissionId: string, submissionData: SubmissionData): Promise<ApiResponse<FormSubmission>> => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`${API_BASE_URL}/form-responses/${submissionId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          responseData: submissionData.responses,
          status: 'submitted'
        }),
      })

      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.message || 'Failed to update submission')
      }

      if (result.success) {
        // Transform the response to match frontend expectations
        const transformedData = {
          id: result.data.id,
          formId: result.data.formId,
          responses: result.data.responseData,
          submittedAt: result.data.updatedAt,
          submitterInfo: submissionData.submitterInfo || {}
        }
        
        // Update the submission in local state
        setSubmissions(prev => prev.map(submission => 
          submission.id === submissionId ? transformedData : submission
        ))
        
        // Show success toast
        showToast.success('Submission Updated', 'Your response has been updated successfully.')
        
        return {
          success: true,
          message: result.message,
          data: transformedData
        }
      }

      return result
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update submission'
      setError(errorMessage)

      // Show appropriate error toast
      if (errorMessage.includes('fetch')) {
        if (showToast.api?.connectionError) {
          showToast.api.connectionError()
        } else {
          console.error('Connection error')
        }
      } else {
        showToast.error('Update Failed', errorMessage)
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

  const updatePatientSubmission = async (submissionId: string, submissionData: SubmissionData): Promise<ApiResponse<FormSubmission>> => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`${API_BASE_URL}/form-responses/patient/${submissionId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          responseData: submissionData.responses,
          status: 'submitted'
        }),
      })

      const result = await response.json()
      
      if (!response.ok) {
        throw new Error(result.message || 'Failed to update submission')
      }

      if (result.success) {
        // Transform the response to match frontend expectations
        const transformedData = {
          id: result.data.id,
          formId: result.data.formId,
          responses: result.data.responseData,
          submittedAt: result.data.updatedAt,
          submitterInfo: submissionData.submitterInfo || {}
        }
        
        // Update the submission in local state
        setSubmissions(prev => prev.map(submission => 
          submission.id === submissionId ? transformedData : submission
        ))
        
        // Show success toast
        showToast.success('Submission Updated', 'Your response has been updated successfully.')
        
        return {
          success: true,
          message: result.message,
          data: transformedData
        }
      }

      return result
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update submission'
      setError(errorMessage)

      // Show appropriate error toast
      if (errorMessage.includes('fetch')) {
        if (showToast.api?.connectionError) {
          showToast.api.connectionError()
        } else {
          console.error('Connection error')
        }
      } else {
        showToast.error('Update Failed', errorMessage)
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
    submissions,
    loading,
    error,
    submitForm,
    getFormSubmissions,
    getSubmissionById,
    getPatientSubmissionById,
    deleteSubmission,
    exportSubmissions,
    updateSubmission,
    updatePatientSubmission
  }
}
