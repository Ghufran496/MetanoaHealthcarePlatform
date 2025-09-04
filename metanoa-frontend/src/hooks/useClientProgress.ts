import { useState, useEffect } from 'react';

interface ProgressData {
  progress: string;
}

interface ProgressResponse {
  success: boolean;
  data: ProgressData;
}

export function useClientProgress(clientId: number | null, departmentId: number | null) {
  const [progress, setProgress] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    if (!clientId || !departmentId) {
      setProgress(null);
      return;
    }

    const fetchProgress = async () => {
      try {
        setLoading(true);
        setError(null);
        const token = sessionStorage.getItem('access_token');

        const apiUrl = `${import.meta.env.VITE_API_BASE_URL}/patient/clients/progress/${clientId}/${departmentId}`;

        const response = await fetch(apiUrl, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          throw new Error('Failed to fetch progress data');
        }

        const data: ProgressResponse = await response.json();

        if (data.success) {
          setProgress(data.data.progress);
          setError(null);
        } else {
          throw new Error('Failed to fetch progress data');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
        setProgress(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProgress();
  }, [clientId, departmentId, refreshTrigger]);

  const refetch = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  return { progress, loading, error, refetch };
} 