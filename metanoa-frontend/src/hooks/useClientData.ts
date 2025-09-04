import { useState, useEffect } from 'react';

interface Department {
  id: number;
  name: string;
  progress?: string;
}

interface ClientData {
  id: number;
  mrn: string;
  name: string;
  age: number;
  dob: string;
  gender: string;
  phone: string;
  email: string | null;
  metadata: any;
  departments: Department[];
}

interface ClientResponse {
  success: boolean;
  data: ClientData;
  message: string;
}

export function useClientData(clientId: number | null) {
  const [clientData, setClientData] = useState<ClientData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    if (!clientId) {
      setClientData(null);
      return;
    }

    const fetchClientData = async () => {
      try {
        setLoading(true);
        setError(null);
        const token = sessionStorage.getItem('access_token');

        const apiUrl = `${import.meta.env.VITE_API_BASE_URL}/patient/clients/${clientId}`;

        const response = await fetch(apiUrl, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          throw new Error('Failed to fetch client data');
        }

        const data: ClientResponse = await response.json();

        if (data.success) {
          setClientData(data.data);
          setError(null);
        } else {
          throw new Error(data.message || 'Failed to fetch client data');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
        setClientData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchClientData();
  }, [clientId, refreshTrigger]);

  const refetch = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  return { clientData, loading, error, refetch };
} 