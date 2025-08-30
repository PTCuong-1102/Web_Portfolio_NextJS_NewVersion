'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { Search, Filter, X, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
} from '@/components/ui/dropdown-menu';

export interface SearchFilterProps<T> {
  data: T[];
  searchFields: (keyof T)[];
  filterCategories?: {
    key: keyof T;
    label: string;
    options: string[];
  }[];
  onFilteredDataChange: (filteredData: T[]) => void;
  placeholder?: string;
  className?: string;
}

export function SearchFilter<T extends Record<string, any>>({
  data,
  searchFields,
  filterCategories = [],
  onFilteredDataChange,
  placeholder = 'Search...',
  className = ''
}: SearchFilterProps<T>) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilters, setActiveFilters] = useState<Record<string, string[]>>({});

  // Memoized filtered data
  const filteredData = useMemo(() => {
    let result = data;

    // Apply search filter
    if (searchTerm.trim()) {
      const lowerSearchTerm = searchTerm.toLowerCase();
      result = result.filter(item =>
        searchFields.some(field => {
          const fieldValue = item[field];
          if (typeof fieldValue === 'string') {
            return fieldValue.toLowerCase().includes(lowerSearchTerm);
          }
          if (Array.isArray(fieldValue)) {
            return fieldValue.some(val => 
              typeof val === 'string' && val.toLowerCase().includes(lowerSearchTerm)
            );
          }
          return false;
        })
      );
    }

    // Apply category filters
    Object.entries(activeFilters).forEach(([category, values]) => {
      if (values.length > 0) {
        result = result.filter(item => {
          const itemValue = item[category];
          if (typeof itemValue === 'string') {
            return values.includes(itemValue);
          }
          if (Array.isArray(itemValue)) {
            return itemValue.some(val => values.includes(val));
          }
          return false;
        });
      }
    });

    return result;
  }, [data, searchTerm, activeFilters, searchFields]);

  // Update parent component when filtered data changes
  React.useEffect(() => {
    onFilteredDataChange(filteredData);
  }, [filteredData, onFilteredDataChange]);

  const handleSearchChange = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  const handleFilterToggle = useCallback((category: string, value: string) => {
    setActiveFilters(prev => {
      const categoryFilters = prev[category] || [];
      const isSelected = categoryFilters.includes(value);
      
      if (isSelected) {
        return {
          ...prev,
          [category]: categoryFilters.filter(v => v !== value)
        };
      } else {
        return {
          ...prev,
          [category]: [...categoryFilters, value]
        };
      }
    });
  }, []);

  const clearAllFilters = useCallback(() => {
    setSearchTerm('');
    setActiveFilters({});
  }, []);

  const clearCategoryFilter = useCallback((category: string) => {
    setActiveFilters(prev => ({
      ...prev,
      [category]: []
    }));
  }, []);

  const totalActiveFilters = Object.values(activeFilters).reduce(
    (sum, filters) => sum + filters.length, 
    0
  ) + (searchTerm.trim() ? 1 : 0);

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Search and Filter Controls */}
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder={placeholder}
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-10 pr-10"
            aria-label="Search"
          />
          {searchTerm && (
            <button
              onClick={() => handleSearchChange('')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter Dropdowns */}
        {filterCategories.map((category) => (
          <DropdownMenu key={category.key.toString()}>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="outline" 
                className="justify-between min-w-[120px]"
                aria-label={`Filter by ${category.label}`}
              >
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4" />
                  {category.label}
                  {activeFilters[category.key.toString()]?.length > 0 && (
                    <Badge variant="secondary" className="ml-1">
                      {activeFilters[category.key.toString()].length}
                    </Badge>
                  )}
                </div>
                <ChevronDown className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>{category.label}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {category.options.map((option) => (
                <DropdownMenuCheckboxItem
                  key={option}
                  checked={activeFilters[category.key.toString()]?.includes(option) || false}
                  onCheckedChange={() => handleFilterToggle(category.key.toString(), option)}
                >
                  {option}
                </DropdownMenuCheckboxItem>
              ))}
              {activeFilters[category.key.toString()]?.length > 0 && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => clearCategoryFilter(category.key.toString())}
                    className="text-destructive"
                  >
                    Clear {category.label} Filters
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        ))}

        {/* Clear All Filters */}
        {totalActiveFilters > 0 && (
          <Button
            variant="ghost"
            onClick={clearAllFilters}
            className="shrink-0"
            aria-label="Clear all filters"
          >
            Clear All ({totalActiveFilters})
          </Button>
        )}
      </div>

      {/* Active Filters Display */}
      {totalActiveFilters > 0 && (
        <div className="flex flex-wrap gap-2">
          {searchTerm && (
            <Badge variant="secondary" className="gap-1">
              Search: "{searchTerm}"
              <button
                onClick={() => handleSearchChange('')}
                className="ml-1 hover:text-destructive"
                aria-label="Remove search filter"
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          )}
          
          {Object.entries(activeFilters).map(([category, values]) =>
            values.map((value) => (
              <Badge key={`${category}-${value}`} variant="secondary" className="gap-1">
                {value}
                <button
                  onClick={() => handleFilterToggle(category, value)}
                  className="ml-1 hover:text-destructive"
                  aria-label={`Remove ${value} filter`}
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            ))
          )}
        </div>
      )}

      {/* Results Summary */}
      <div className="text-sm text-muted-foreground">
        Showing {filteredData.length} of {data.length} results
        {totalActiveFilters > 0 && ` (${totalActiveFilters} filter${totalActiveFilters === 1 ? '' : 's'} applied)`}
      </div>
    </div>
  );
}

// Hook for search and filter functionality
export function useSearchAndFilter<T extends Record<string, any>>(
  data: T[],
  searchFields: (keyof T)[],
  initialFilters: Record<string, string[]> = {}
) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState(initialFilters);

  const filteredData = useMemo(() => {
    let result = data;

    // Apply search
    if (searchTerm.trim()) {
      const lowerSearchTerm = searchTerm.toLowerCase();
      result = result.filter(item =>
        searchFields.some(field => {
          const value = item[field];
          return typeof value === 'string' && 
                 value.toLowerCase().includes(lowerSearchTerm);
        })
      );
    }

    // Apply filters
    Object.entries(filters).forEach(([key, values]) => {
      if (values.length > 0) {
        result = result.filter(item => {
          const itemValue = item[key];
          return Array.isArray(itemValue)
            ? itemValue.some(val => values.includes(val))
            : values.includes(itemValue);
        });
      }
    });

    return result;
  }, [data, searchTerm, filters, searchFields]);

  return {
    searchTerm,
    setSearchTerm,
    filters,
    setFilters,
    filteredData,
    totalFilters: Object.values(filters).reduce((sum, arr) => sum + arr.length, 0) + (searchTerm.trim() ? 1 : 0)
  };
}
