import { useState, useEffect, useRef } from "react";
import { useDebouncedSearch } from "./use-debounced-search";

interface Client {
  id: number;
  mrn: string;
  name: string;
  age: number | null;
  dob: string | null;
  gender: string | null;
  phone: string | null;
  email: string | null;
  metadata: any;
}

interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

interface CachedData {
  clients: Client[];
  pagination: PaginationInfo;
  timestamp: number;
}

interface ApiResponse {
  success: boolean;
  data: Client[];
  pagination: PaginationInfo;
}

// Cache configuration
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes in milliseconds
const MAX_CACHE_SIZE = 50; // Maximum number of cached pages
const PREFETCH_DELAY = 1000; // 1 second delay for prefetching

// Function to normalize phone number for search
const normalizePhoneNumber = (phone: string): string => {
  // Remove all non-digit characters except plus sign
  return phone.replace(/[^0-9+]/g, '');
};

// Function to check if string might be a phone number
const isPhoneNumberSearch = (search: string): boolean => {
  // Check if the search string contains digits and optional + sign
  return /^[+]?\d/.test(search);
};

export const useClients = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [pageLoading, setPageLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const cacheRef = useRef<Map<string, CachedData>>(new Map());
  const prefetchTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);

  // Function to generate cache key
  const getCacheKey = (page: number, search: string) => `page-${page}-search-${search}`;

  // Function to clean old cache entries
  const cleanCache = () => {
    const now = Date.now();
    const entries = Array.from(cacheRef.current.entries());
    
    // Remove expired entries
    entries.forEach(([key, value]) => {
      if (now - value.timestamp > CACHE_TTL) {
        cacheRef.current.delete(key);
      }
    });

    // If still over size limit, remove oldest entries
    if (cacheRef.current.size > MAX_CACHE_SIZE) {
      const sortedEntries = entries.sort((a, b) => a[1].timestamp - b[1].timestamp);
      const entriesToRemove = sortedEntries.slice(0, sortedEntries.length - MAX_CACHE_SIZE);
      entriesToRemove.forEach(([key]) => cacheRef.current.delete(key));
    }
  };

  // Function to prefetch adjacent pages
  const prefetchAdjacentPages = async (currentPage: number, search: string = '') => {
    if (prefetchTimeoutRef.current) {
      clearTimeout(prefetchTimeoutRef.current);
    }

    prefetchTimeoutRef.current = setTimeout(async () => {
      if (!pagination) return;

      const pagesToPrefetch = [];
      if (pagination.hasNextPage) {
        pagesToPrefetch.push(currentPage + 1);
      }
      if (pagination.hasPreviousPage) {
        pagesToPrefetch.push(currentPage - 1);
      }

      for (const page of pagesToPrefetch) {
        const cacheKey = getCacheKey(page, search || '');
        if (!cacheRef.current.has(cacheKey)) {
          await fetchClients(page, search, false, true);
        }
      }
    }, PREFETCH_DELAY);
  };

  const fetchClients = async (
    page: number = 1,
    search: string = '',
    isPageChange: boolean = false,
    isPrefetch: boolean = false
  ) => {
    try {
      // Don't show loading states for prefetch
      if (!isPrefetch) {
        if (isPageChange) {
          setPageLoading(true);
        } else {
          setLoading(true);
        }
      }

      const token = sessionStorage.getItem('access_token');
      const validPage = Math.max(1, page);
      const cacheKey = getCacheKey(validPage, search || '');

      // Check cache for non-prefetch requests
      if (!isPrefetch) {
        const cachedData = cacheRef.current.get(cacheKey);
        if (cachedData && (Date.now() - cachedData.timestamp) < CACHE_TTL) {
          setClients(cachedData.clients);
          setPagination(cachedData.pagination);
          setLoading(false);
          setPageLoading(false);
          // Still prefetch adjacent pages
          prefetchAdjacentPages(validPage, search);
          return;
        }
      }

      const queryParams = new URLSearchParams({
        page: validPage.toString(),
        limit: '20'
      });

      // If it looks like a phone number search, normalize it
      if (search.trim()) {
        const searchTerm = isPhoneNumberSearch(search.trim()) 
          ? normalizePhoneNumber(search.trim())
          : search.trim();
        queryParams.append('search', searchTerm);
      }

      const apiUrl = `${import.meta.env.VITE_API_BASE_URL}/patient/clients?${queryParams}`;

      const response = await fetch(apiUrl, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch clients');
      }

      const data: ApiResponse = await response.json();

      if (data.success) {
        const validatedPagination = {
          ...data.pagination,
          currentPage: Math.min(Math.max(1, data.pagination.currentPage), data.pagination.totalPages),
          hasNextPage: data.pagination.currentPage < data.pagination.totalPages,
          hasPreviousPage: data.pagination.currentPage > 1
        };

        // Update cache
        cacheRef.current.set(cacheKey, {
          clients: data.data,
          pagination: validatedPagination,
          timestamp: Date.now()
        });

        // Clean cache periodically
        cleanCache();

        // Only update state for non-prefetch requests
        if (!isPrefetch) {
          setClients(data.data);
          setPagination(validatedPagination);
          setError(null);

          // Prefetch adjacent pages
          prefetchAdjacentPages(validPage, search);
        }
      } else {
        throw new Error('API returned error');
      }
    } catch (err) {
      if (!isPrefetch) {
        setError(err instanceof Error ? err.message : 'An error occurred');
        setClients([]);
        setPagination(null);
      }
    } finally {
      if (!isPrefetch) {
        setLoading(false);
        setPageLoading(false);
      }
    }
  };

  // Initialize debounced search
  const {
    searchTerm,
    isSearchActive,
    handleSearchChange,
    handleImmediateSearch,
    handleClearSearch
  } = useDebouncedSearch({
    initialValue: '',
    delay: 500, // 500ms delay
    onSearch: (value) => {
      setCurrentPage(1);
      fetchClients(1, value);
    }
  });

  useEffect(() => {
    fetchClients(currentPage, searchTerm);
    return () => {
      if (prefetchTimeoutRef.current) {
        clearTimeout(prefetchTimeoutRef.current);
      }
    };
  }, [currentPage]);

  const handlePageChange = (newPage: number) => {
    if (!pagination) return;
    const validPage = Math.min(Math.max(1, newPage), pagination.totalPages);
    if (validPage !== currentPage) {
      setCurrentPage(validPage);
      fetchClients(validPage, searchTerm, true);
    }
  };

  const [isAddClientModalOpen, setIsAddClientModalOpen] = useState(false);

  const handleAddClient = () => {
    setIsAddClientModalOpen(true);
  };

  const handleCloseAddClientModal = () => {
    setIsAddClientModalOpen(false);
  };

  const clearCache = () => {
    cacheRef.current.clear();
  };

  const refreshClients = () => {
    clearCache();
    fetchClients(currentPage, searchTerm);
  };

  const deleteClient = async (clientId: string) => {
    try {
      const token = sessionStorage.getItem('access_token');
      const apiUrl = `${import.meta.env.VITE_API_BASE_URL}/patient/${clientId}`;

      const response = await fetch(apiUrl, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete client');
      }

      clearCache();
      refreshClients();
      return true;
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to delete client');
    }
  };

  return {
    clients,
    pagination,
    loading,
    pageLoading,
    error,
    searchTerm,
    currentPage,
    isSearchActive,
    fetchClients,
    handleSearchChange,
    handleImmediateSearch,
    handleClearSearch,
    handlePageChange,
    handleAddClient,
    isAddClientModalOpen,
    handleCloseAddClientModal,
    refreshClients,
    deleteClient
  };
};