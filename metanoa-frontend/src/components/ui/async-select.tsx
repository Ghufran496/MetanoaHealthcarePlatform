"use client"

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Check, ChevronsUpDown, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

export interface AsyncSelectOption<T> {
  value: string;
  label: string;
  data: T;
}

export interface AsyncSelectProps<T> {
  // Core props
  fetcher: (query: string) => Promise<T[]>;
  value?: T | null;
  onChange: (value: T | null) => void;
  
  // Display props
  label?: string;
  placeholder?: string;
  width?: string;
  
  // Custom rendering
  renderOption?: (item: T) => React.ReactNode;
  getOptionValue: (item: T) => string;
  getDisplayValue?: (item: T) => React.ReactNode;
  
  // UI customization
  notFound?: React.ReactNode;
  loadingText?: string;
  errorText?: string;
  
  // Behavior
  debounceMs?: number;
  minQueryLength?: number;
  disabled?: boolean;
  closeOnSelect?: boolean;
  
  // Validation
  error?: boolean;
  errorMessage?: string;
}

export function AsyncSelect<T>({
  fetcher,
  value,
  onChange,
  label,
  placeholder = "Search...",
  width = "w-full",
  renderOption,
  getOptionValue,
  getDisplayValue,
  notFound = <div className="py-6 text-center text-sm text-muted-foreground">No results found</div>,
  loadingText = "Loading...",
  errorText = "Error loading options",
  debounceMs = 300,
  minQueryLength = 0,
  disabled = false,
  closeOnSelect = false,
  error = false,
  errorMessage
}: AsyncSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [options, setOptions] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [selectedItem, setSelectedItem] = useState<T | null>(value || null);
  
  const debounceTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const abortControllerRef = useRef<AbortController | undefined>(undefined);

  // Update selected item when value prop changes
  useEffect(() => {
    setSelectedItem(value || null);
  }, [value]);

  // Debounced search function
  const performSearch = useCallback(async (searchQuery: string) => {
    if (searchQuery.length < minQueryLength) {
      setOptions([]);
      setLoading(false);
      return;
    }

    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller
    abortControllerRef.current = new AbortController();

    setLoading(true);
    setSearchError(false);

    try {
      const results = await fetcher(searchQuery);
      setOptions(results);
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        // Request was cancelled, ignore
        return;
      }
      console.error('AsyncSelect search error:', err);
      setSearchError(true);
      setOptions([]);
    } finally {
      setLoading(false);
    }
  }, [fetcher, minQueryLength]);

  // Debounce search
  useEffect(() => {
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    debounceTimeoutRef.current = setTimeout(() => {
      performSearch(query);
    }, debounceMs);

    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, [query, performSearch, debounceMs]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const handleSelect = (selectedValue: string) => {
    const selectedOption = options.find(option => getOptionValue(option) === selectedValue);
    if (selectedOption) {
      setSelectedItem(selectedOption);
      onChange(selectedOption);
      setQuery("");
      
      // Close dropdown if closeOnSelect is true
      if (closeOnSelect) {
        setOpen(false);
      }
    }
  };

  const displayValue = selectedItem && getDisplayValue 
    ? getDisplayValue(selectedItem) 
    : selectedItem 
      ? (renderOption ? renderOption(selectedItem) : getOptionValue(selectedItem))
      : placeholder;

  return (
    <div className={width}>
      {label && (
        <label className="text-sm font-medium mb-2 block">
          {label}
        </label>
      )}
      
      <Popover>
        <PopoverTrigger asChild>
          <div className="relative">
            <ChevronsUpDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input
              type="text"
              value={typeof displayValue === 'string' ? displayValue : ''}
              placeholder={placeholder}
              readOnly
              className={cn(
                "w-full pr-10 focus:ring-0 focus:ring-offset-0 focus:outline-none focus:border-0 text-sm bg-white",
                error && "border-destructive",
                disabled && "opacity-50 cursor-not-allowed"
              )}
              disabled={disabled}
            />
          </div>
        </PopoverTrigger>
        
        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
          <Command>
            <CommandInput
              placeholder={placeholder}
              value={query}
              onValueChange={setQuery}
              className="h-9"
            />
            <CommandList>
              {loading && (
                <div className="py-6 text-center text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin mx-auto mb-2" />
                  {loadingText}
                </div>
              )}
              
              {searchError && !loading && (
                <div className="py-6 text-center text-sm text-destructive">
                  {errorText}
                </div>
              )}
              
              {!loading && !searchError && options.length === 0 && query.length >= minQueryLength && (
                notFound
              )}
              
              {!loading && !searchError && options.length > 0 && (
                <CommandGroup>
                  {options.map((option) => {
                    const optionValue = getOptionValue(option);
                    const isSelected = selectedItem && getOptionValue(selectedItem) === optionValue;
                    
                    return (
                      <CommandItem
                        key={optionValue}
                        value={optionValue}
                        onSelect={handleSelect}
                        className="cursor-pointer !px-2"
                      >
                        {isSelected && (
                          <Check className="h-4 w-4 shrink-0 ml-3 mr-2" />
                        )}
                        <div className="flex-1 min-w-0">
                          {renderOption ? renderOption(option) : getOptionValue(option)}
                        </div>
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      
      {error && errorMessage && (
        <p className="text-sm text-destructive mt-1">{errorMessage}</p>
      )}
    </div>
  );
} 