// Workspace search component with real-time filtering

"use client"

import { useState, useCallback, useEffect } from "react"
import { Search, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { DASHBOARD_CONSTANTS } from "@/lib/types/workspace"

interface WorkspaceSearchProps {
  onSearchChange: (query: string) => void
  placeholder?: string
  className?: string
  disabled?: boolean
}

export function WorkspaceSearch({ 
  onSearchChange, 
  placeholder = "Search initiatives, projects, products...",
  className = "",
  disabled = false 
}: WorkspaceSearchProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [searchTimer, setSearchTimer] = useState<NodeJS.Timeout | null>(null)

  // Debounced search handler
  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value)
    
    // Clear existing timer
    if (searchTimer) {
      clearTimeout(searchTimer)
    }
    
    // Set new timer for debounced search
    const timer = setTimeout(() => {
      onSearchChange(value)
    }, DASHBOARD_CONSTANTS.SEARCH_DEBOUNCE_MS)
    
    setSearchTimer(timer)
  }, [onSearchChange, searchTimer])

  // Clear search
  const handleClearSearch = useCallback(() => {
    setSearchQuery("")
    onSearchChange("")
    
    if (searchTimer) {
      clearTimeout(searchTimer)
      setSearchTimer(null)
    }
  }, [onSearchChange, searchTimer])

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (searchTimer) {
        clearTimeout(searchTimer)
      }
    }
  }, [searchTimer])

  return (
    <div className={`relative flex-1 ${className}`}>
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8B8B8B]" />
      <Input
        type="text"
        placeholder={placeholder}
        value={searchQuery}
        onChange={(e) => handleSearchChange(e.target.value)}
        disabled={disabled}
        className="pl-10 bg-[#1A1A1A] border-[#2A2A2A] text-[#F5F5F5] placeholder:text-[#8B8B8B] focus-visible:ring-[#D4AF37] h-11 pr-10"
      />
      {searchQuery && (
        <button
          onClick={handleClearSearch}
          disabled={disabled}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8B8B8B] hover:text-[#F5F5F5] transition-colors disabled:opacity-50"
          aria-label="Clear search"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}

// Search results highlighting utility
export function highlightSearchTerm(text: string, searchTerm: string): string {
  if (!searchTerm.trim()) return text
  
  const regex = new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')
  return text.replace(regex, '<mark class="bg-[#D4AF37]/20 text-[#D4AF37]">$1</mark>')
}

// Search utility functions
export function createSearchableText(...fields: (string | number | undefined | null)[]): string {
  return fields
    .filter(field => field !== null && field !== undefined)
    .map(field => String(field).toLowerCase())
    .join(' ')
}

export function searchInText(text: string, query: string): boolean {
  if (!query.trim()) return true
  
  const searchTerms = query.toLowerCase().trim().split(/\s+/)
  const searchableText = text.toLowerCase()
  
  return searchTerms.every(term => searchableText.includes(term))
}

// Advanced search with field-specific matching
export interface SearchField {
  key: string
  weight: number // Higher weight = more important in search results
  exact?: boolean // Exact match vs partial match
}

export interface SearchResult<T> {
  item: T
  score: number
  matchedFields: string[]
}

export function advancedSearch<T extends Record<string, any>>(
  items: T[],
  query: string,
  fields: SearchField[]
): SearchResult<T>[] {
  if (!query.trim()) {
    return items.map(item => ({ item, score: 0, matchedFields: [] }))
  }

  const searchTerms = query.toLowerCase().trim().split(/\s+/)
  const results: SearchResult<T>[] = []

  for (const item of items) {
    let totalScore = 0
    const matchedFields: string[] = []

    for (const field of fields) {
      const fieldValue = String(item[field.key] || '').toLowerCase()
      let fieldScore = 0

      for (const term of searchTerms) {
        if (field.exact) {
          if (fieldValue === term) {
            fieldScore += field.weight
          }
        } else {
          if (fieldValue.includes(term)) {
            // Bonus for exact word match
            const wordMatch = new RegExp(`\\b${term}\\b`).test(fieldValue)
            fieldScore += field.weight * (wordMatch ? 1.5 : 1)
          }
        }
      }

      if (fieldScore > 0) {
        totalScore += fieldScore
        matchedFields.push(field.key)
      }
    }

    if (totalScore > 0) {
      results.push({ item, score: totalScore, matchedFields })
    }
  }

  // Sort by score (highest first)
  return results.sort((a, b) => b.score - a.score)
}

// Search history management
export class SearchHistory {
  private static readonly STORAGE_KEY = 'workspace-search-history'
  private static readonly MAX_HISTORY = 10

  static getHistory(): string[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  }

  static addToHistory(query: string): void {
    if (!query.trim()) return

    try {
      const history = this.getHistory()
      const trimmedQuery = query.trim()
      
      // Remove if already exists
      const filtered = history.filter(item => item !== trimmedQuery)
      
      // Add to beginning
      const newHistory = [trimmedQuery, ...filtered].slice(0, this.MAX_HISTORY)
      
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(newHistory))
    } catch (error) {
      console.error('Error saving search history:', error)
    }
  }

  static clearHistory(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY)
    } catch (error) {
      console.error('Error clearing search history:', error)
    }
  }
}

// Search suggestions component
interface SearchSuggestionsProps {
  query: string
  onSelectSuggestion: (suggestion: string) => void
  className?: string
}

export function SearchSuggestions({ query, onSelectSuggestion, className }: SearchSuggestionsProps) {
  const [suggestions, setSuggestions] = useState<string[]>([])

  useEffect(() => {
    if (!query.trim()) {
      // Show recent searches when no query
      setSuggestions(SearchHistory.getHistory())
    } else {
      // Filter history based on current query
      const history = SearchHistory.getHistory()
      const filtered = history.filter(item => 
        item.toLowerCase().includes(query.toLowerCase()) && item !== query
      )
      setSuggestions(filtered)
    }
  }, [query])

  if (suggestions.length === 0) return null

  return (
    <div className={`absolute top-full left-0 right-0 mt-1 bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg shadow-lg z-50 ${className}`}>
      <div className="py-2">
        {suggestions.map((suggestion, index) => (
          <button
            key={index}
            onClick={() => onSelectSuggestion(suggestion)}
            className="w-full px-3 py-2 text-left text-sm text-[#F5F5F5] hover:bg-[#2A2A2A] transition-colors"
          >
            <Search className="inline w-3 h-3 mr-2 text-[#8B8B8B]" />
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  )
}