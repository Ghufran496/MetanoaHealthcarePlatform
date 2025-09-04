import { useState, useEffect, useRef } from 'react';

interface UseDebouncedSearchProps {
  initialValue?: string;
  delay?: number;
  minChars?: number;
  onSearch: (value: string) => void;
}

export const useDebouncedSearch = ({
  initialValue = '',
  delay = 500,
  minChars = 2,
  onSearch
}: UseDebouncedSearchProps) => {
  const [searchTerm, setSearchTerm] = useState(initialValue);
  const [isSearchActive, setIsSearchActive] = useState(false);
  const debounceTimerRef = useRef<NodeJS.Timeout>();

  // Handle immediate search (e.g., on Enter key)
  const handleImmediateSearch = (value: string) => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    setIsSearchActive(!!value.trim());
    onSearch(value);
  };

  // Handle search input change with debounce
  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    
    // Clear any existing timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Always set the timer, even for empty strings
    debounceTimerRef.current = setTimeout(() => {
      setIsSearchActive(!!value.trim());
      onSearch(value);
    }, delay);
  };

  // Handle search clear
  const handleClearSearch = () => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    setSearchTerm('');
    setIsSearchActive(false);
    onSearch('');
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  return {
    searchTerm,
    isSearchActive,
    handleSearchChange,
    handleImmediateSearch,
    handleClearSearch
  };
};