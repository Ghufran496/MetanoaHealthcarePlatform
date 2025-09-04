import { useState, useEffect } from 'react';

interface Assessment {
  id: number;
  name: string;
  isActive?: boolean;
  responseId?: string;
  status?: string;
  lastUpdatedDate?: string; // Last updated date from the submission data
}

interface AssessmentsData {
  available: Assessment[];
  completed: Assessment[];
}

interface AssessmentsResponse {
  success: boolean;
  data: AssessmentsData;
}

// Function to check signature status for completed assessments
const checkSignatureStatus = async (assessments: Assessment[]): Promise<Assessment[]> => {
  const token = sessionStorage.getItem('access_token');
  if (!token) {
    console.log('No access token found');
    return assessments.map(assessment => ({ ...assessment, isSigned: false, lastUpdatedDate: new Date().toISOString() }));
  }

  const updatedAssessments = await Promise.all(
    assessments.map(async (assessment) => {
      if (!assessment.responseId) {
        console.log(`Assessment ${assessment.id} has no responseId`);
        return { ...assessment, isSigned: false, lastUpdatedDate: new Date().toISOString() };
      }

      try {
        console.log(`Checking signature for assessment ${assessment.id} with responseId ${assessment.responseId}`);

        // Use direct fetch call instead of hook - correct endpoint is /form-responses/
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/form-responses/${assessment.responseId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          console.log(`Failed to fetch submission for assessment ${assessment.id}: ${response.status}`);
          return { ...assessment, isSigned: false, lastUpdatedDate: new Date().toISOString() };
        }

        const submissionData = await response.json();
        console.log(`Submission data for ${assessment.id}:`, submissionData);

        if (submissionData.success && submissionData.data) {
          // Extract last updated datetime from updatedAt (keep full datetime for time formatting)
          const updatedAt = submissionData.data.updatedAt;
          const lastUpdatedDate = updatedAt ? new Date(updatedAt).toISOString() : new Date().toISOString();

          console.log(`FULL SUBMISSION DATA for ${assessment.id}:`, JSON.stringify(submissionData.data, null, 2));
          const responseData = submissionData.data.responseData || {};
          console.log(`RESPONSE DATA OBJECT for ${assessment.id}:`, JSON.stringify(responseData, null, 2));

          // Check for signature in responseData (not responses)
          const signature = responseData.signature;
          console.log(`SIGNATURE OBJECT for ${assessment.id}:`, signature);

          const isSigned = signature?.isSigned === true;
          console.log(`FINAL SIGNATURE STATUS for ${assessment.id}: ${isSigned}`);

          return { ...assessment, isSigned, lastUpdatedDate };
        } else {
          console.log(`INVALID SUBMISSION DATA for ${assessment.id}:`, submissionData);
        }
      } catch (error) {
        console.error(`Error checking signature for assessment ${assessment.id}:`, error);
      }

      return { ...assessment, isSigned: false, lastUpdatedDate: new Date().toISOString() };
    })
  );

  return updatedAssessments;
};

export function useClientAssessments(clientId: number | null, departmentId: number | null) {
  const [assessments, setAssessments] = useState<AssessmentsData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    if (!clientId || !departmentId) {
      setAssessments(null);
      return;
    }

    const fetchAssessments = async () => {
      try {
        setLoading(true);
        setError(null);
        const token = sessionStorage.getItem('access_token');

        const apiUrl = `${import.meta.env.VITE_API_BASE_URL}/patient/clients/assessments/${clientId}/${departmentId}`;

        const response = await fetch(apiUrl, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          throw new Error('Failed to fetch assessments data');
        }

        const data: AssessmentsResponse = await response.json();

        if (data.success) {
          console.log('Original completed assessments:', data.data.completed);
          // Check signature status for completed assessments
          const completedWithSignatureStatus = await checkSignatureStatus(data.data.completed);
          console.log('Updated completed assessments:', completedWithSignatureStatus);
          const updatedData = {
            ...data.data,
            completed: completedWithSignatureStatus
          };
          setAssessments(updatedData);
          setError(null);
        } else {
          throw new Error('Failed to fetch assessments data');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
        setAssessments(null);
      } finally {
        setLoading(false);
      }
    };

    fetchAssessments();
  }, [clientId, departmentId, refreshTrigger]);

  const refetch = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  // Delete assessment response function
  const deleteAssessmentResponse = async (responseId: string) => {
    try {
      const token = sessionStorage.getItem('access_token');
      const apiUrl = `${import.meta.env.VITE_API_BASE_URL}/form-responses/${responseId}`;

      const response = await fetch(apiUrl, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete assessment response');
      }

      // Refresh the assessments data after successful deletion
      refetch();
      
      return true;
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to delete assessment response');
    }
  };

  return { assessments, loading, error, refetch, deleteAssessmentResponse };
} 