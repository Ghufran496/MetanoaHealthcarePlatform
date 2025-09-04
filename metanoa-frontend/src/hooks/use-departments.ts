import { useState, useEffect } from 'react'

interface Department {
  id: number
  name: string
  description?: string
  isActive?: boolean
}

interface DepartmentsResponse {
  success: boolean
  data: Department[]
  message?: string
}

/**
 * Hook to fetch and manage departments data
 * Simple implementation that can be enhanced later
 */
export function useDepartments() {
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchDepartments = async () => {
    try {
      setLoading(true)
      setError(null)

      const token = sessionStorage.getItem('access_token')
      if (!token) {
        throw new Error('No access token found')
      }

      // Try to fetch from departments endpoint
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/departments`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        // If departments endpoint doesn't exist, fall back to hardcoded options
        console.warn('Departments endpoint not found, using fallback data')
        const fallbackDepartments: Department[] = [
          { id: 1, name: 'Therapy', isActive: true },
          { id: 2, name: 'Assessment', isActive: true },
          { id: 3, name: 'Goals', isActive: true },
          { id: 4, name: 'Sessions', isActive: true },
          { id: 5, name: 'Reports', isActive: true }
        ]
        setDepartments(fallbackDepartments)
        return
      }

      const data: DepartmentsResponse = await response.json()

      if (data.success && data.data) {
        setDepartments(data.data)
      } else {
        throw new Error(data.message || 'Failed to fetch departments')
      }
    } catch (error) {
      console.error('Error fetching departments:', error)
      
      // Fallback to hardcoded departments on error
      const fallbackDepartments: Department[] = [
        { id: 1, name: 'Therapy', isActive: true },
        { id: 2, name: 'Assessment', isActive: true },
        { id: 3, name: 'Goals', isActive: true },
        { id: 4, name: 'Sessions', isActive: true },
        { id: 5, name: 'Reports', isActive: true }
      ]
      setDepartments(fallbackDepartments)
      setError('Using fallback department data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDepartments()
  }, [])

  const refetch = () => {
    fetchDepartments()
  }

  return {
    departments,
    loading,
    error,
    refetch
  }
}
