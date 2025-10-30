// Workspace Dashboard system types and interfaces

export type FilterState = {
  initiatives: Record<string, boolean> // Dynamic initiative IDs
  status: {
    critical: boolean
    warning: boolean
    success: boolean
    exceeding: boolean
  }
  risk: {
    low: boolean
    medium: boolean
    high: boolean
  }
  growth: {
    high: boolean
    medium: boolean
    low: boolean
  }
}

export type SavedView = {
  id: number
  name: string
  filters: FilterState
  createdAt: string
}

export interface HeroMetric {
  label: string
  value: string
  total?: string
  percentage?: number
  status?: string
  trend: 'up' | 'down'
  comparison?: string
  change?: string
}

export interface DashboardState {
  searchQuery: string
  filters: FilterState
  selectedView: number | null
  isLoading: boolean
  error: string | null
}

export interface WorkspaceControlsProps {
  onSearchChange: (query: string) => void
  onFiltersChange: (filters: FilterState) => void
  availableInitiatives: Array<{ id: string; name: string }>
}

export interface HeroMetricsProps {
  variant: 'concept1' | 'concept2' | 'concept3'
}

export interface InitiativeGridProps {
  initiatives: any[]
  searchQuery: string
  filters: FilterState
}

export interface ProductTableProps {
  searchQuery: string
}

export interface ProjectsTableProps {
  searchQuery: string
  filters: FilterState
}

// Product data interface
export interface Product {
  id: string
  name: string
  category: string
  revenue: number
  growth_rate: number
  status: 'active' | 'inactive' | 'pending'
  last_updated: string
}

// Project data interface for table display
export interface ProjectTableData {
  id: string
  name: string
  initiative_name: string
  initiative_id: string
  assigned_to: string[]
  budget_allocated: number
  expected_roi: number
  status: 'Planning' | 'Active' | 'Paused' | 'Completed'
  start_date: string
  target_date: string
}

// Search and filter utilities
export interface SearchableItem {
  id: string
  searchableText: string
  category?: string
  status?: string
}

export interface FilterOptions {
  initiatives: Array<{ id: string; name: string }>
  statuses: string[]
  risks: string[]
  growthLevels: string[]
}

// Dashboard metrics calculation interfaces
export interface MetricsCalculation {
  totalRevenue: number
  revenueTarget: number
  revenuePercentage: number
  avgMargin: number
  avgROI: number
  totalBudget: number
  totalSpent: number
}

export interface TrendIndicator {
  direction: 'up' | 'down' | 'stable'
  percentage: number
  isSignificant: boolean
}

// Constants for dashboard configuration
export const DEFAULT_FILTER_STATE: FilterState = {
  initiatives: {},
  status: {
    critical: true,
    warning: true,
    success: true,
    exceeding: true,
  },
  risk: {
    low: true,
    medium: true,
    high: true,
  },
  growth: {
    high: true,
    medium: true,
    low: true,
  },
}

export const DASHBOARD_CONSTANTS = {
  SEARCH_DEBOUNCE_MS: 300,
  MAX_SAVED_VIEWS: 10,
  DEFAULT_PAGE_SIZE: 20,
  REFRESH_INTERVAL_MS: 30000, // 30 seconds
  TREND_THRESHOLD_PERCENTAGE: 5,
} as const

export const HERO_METRICS_VARIANTS = {
  CONCEPT1: 'concept1',
  CONCEPT2: 'concept2',
  CONCEPT3: 'concept3',
} as const

// Validation and utility functions
export function createDefaultFilterState(initiatives: Array<{ id: string; name: string }>): FilterState {
  const initiativesFilter: Record<string, boolean> = {}
  initiatives.forEach((init) => {
    initiativesFilter[init.id] = true
  })
  
  return {
    ...DEFAULT_FILTER_STATE,
    initiatives: initiativesFilter,
  }
}

export function isFilterStateEmpty(filters: FilterState): boolean {
  const hasInitiatives = Object.values(filters.initiatives).some(Boolean)
  const hasStatus = Object.values(filters.status).some(Boolean)
  const hasRisk = Object.values(filters.risk).some(Boolean)
  const hasGrowth = Object.values(filters.growth).some(Boolean)
  
  return !hasInitiatives || !hasStatus || !hasRisk || !hasGrowth
}

export function getActiveFilterCount(filters: FilterState): number {
  let count = 0
  
  // Count active initiatives
  count += Object.values(filters.initiatives).filter(Boolean).length
  
  // Count active status filters
  count += Object.values(filters.status).filter(Boolean).length
  
  // Count active risk filters
  count += Object.values(filters.risk).filter(Boolean).length
  
  // Count active growth filters
  count += Object.values(filters.growth).filter(Boolean).length
  
  return count
}

export function searchItems<T extends SearchableItem>(
  items: T[],
  query: string,
  searchFields: (keyof T)[] = ['searchableText' as keyof T]
): T[] {
  if (!query.trim()) return items
  
  const searchTerm = query.toLowerCase().trim()
  
  return items.filter(item => {
    return searchFields.some(field => {
      const value = item[field]
      if (typeof value === 'string') {
        return value.toLowerCase().includes(searchTerm)
      }
      return false
    })
  })
}

export function applyFilters<T extends { status?: string; risk?: string; growth?: string; initiativeId?: string }>(
  items: T[],
  filters: FilterState
): T[] {
  return items.filter(item => {
    // Initiative filter
    if (item.initiativeId && !filters.initiatives[item.initiativeId]) {
      return false
    }
    
    // Status filter
    if (item.status && !filters.status[item.status as keyof typeof filters.status]) {
      return false
    }
    
    // Risk filter
    if (item.risk && !filters.risk[item.risk as keyof typeof filters.risk]) {
      return false
    }
    
    // Growth filter
    if (item.growth && !filters.growth[item.growth as keyof typeof filters.growth]) {
      return false
    }
    
    return true
  })
}

// Saved views management
export function validateSavedViewName(name: string, existingViews: SavedView[]): string | null {
  if (!name.trim()) {
    return 'View name is required'
  }
  
  if (name.length > 50) {
    return 'View name is too long'
  }
  
  if (existingViews.some(view => view.name.toLowerCase() === name.toLowerCase())) {
    return 'A view with this name already exists'
  }
  
  return null
}

export function createSavedView(name: string, filters: FilterState): SavedView {
  return {
    id: Date.now(),
    name: name.trim(),
    filters: JSON.parse(JSON.stringify(filters)), // Deep clone
    createdAt: new Date().toISOString(),
  }
}

export function loadSavedViews(): SavedView[] {
  try {
    const stored = localStorage.getItem('workspace-saved-views')
    if (stored) {
      return JSON.parse(stored)
    }
  } catch (error) {
    console.error('Error loading saved views:', error)
  }
  return []
}

export function saveSavedViews(views: SavedView[]): void {
  try {
    localStorage.setItem('workspace-saved-views', JSON.stringify(views))
  } catch (error) {
    console.error('Error saving views:', error)
  }
}

// Metrics calculation utilities
export function calculateHeroMetrics(initiatives: any[]): MetricsCalculation {
  if (initiatives.length === 0) {
    return {
      totalRevenue: 0,
      revenueTarget: 0,
      revenuePercentage: 0,
      avgMargin: 0,
      avgROI: 0,
      totalBudget: 0,
      totalSpent: 0,
    }
  }

  const totalBudget = initiatives.reduce((sum, init) => sum + init.budget, 0)
  const totalSpent = initiatives.reduce((sum, init) => sum + (init.currentProgress?.spent || 0), 0)
  
  const revenueInitiatives = initiatives.filter((init) => init.goal.variable === 'Revenue')
  const totalRevenue = revenueInitiatives.reduce(
    (sum, init) => sum + parseFloat(init.currentProgress?.goalProgress?.replace(/[^0-9.-]+/g, '') || '0'),
    0
  )
  const revenueTarget = revenueInitiatives.reduce((sum, init) => sum + init.goal.target, 0)
  const revenuePercentage = revenueTarget > 0 ? (totalRevenue / revenueTarget) * 100 : 0

  // Calculate average margin (assuming 42% as baseline, can be enhanced)
  const avgMargin = 42

  // Calculate average ROI
  const avgROI = initiatives.reduce((sum, init) => sum + (init.currentProgress?.roi || 0), 0) / initiatives.length || 0

  return {
    totalRevenue,
    revenueTarget,
    revenuePercentage,
    avgMargin,
    avgROI,
    totalBudget,
    totalSpent,
  }
}

export function calculateTrend(current: number, previous: number, threshold: number = DASHBOARD_CONSTANTS.TREND_THRESHOLD_PERCENTAGE): TrendIndicator {
  if (previous === 0) {
    return {
      direction: 'stable',
      percentage: 0,
      isSignificant: false,
    }
  }
  
  const percentage = ((current - previous) / previous) * 100
  const isSignificant = Math.abs(percentage) >= threshold
  
  let direction: 'up' | 'down' | 'stable' = 'stable'
  if (isSignificant) {
    direction = percentage > 0 ? 'up' : 'down'
  }
  
  return {
    direction,
    percentage,
    isSignificant,
  }
}

// Empty state utilities
export interface EmptyStateConfig {
  title: string
  description: string
  actionText?: string
  actionHandler?: () => void
  icon?: string
}

export function getEmptyStateConfig(context: 'no-initiatives' | 'no-search-results' | 'no-filter-results'): EmptyStateConfig {
  switch (context) {
    case 'no-initiatives':
      return {
        title: 'No Initiatives Yet',
        description: 'Create your first initiative to start tracking strategic goals and managing budgets.',
        actionText: 'Create Initiative',
        icon: 'target',
      }
    case 'no-search-results':
      return {
        title: 'No Search Results',
        description: 'Try adjusting your search terms or clearing the search to see all items.',
        actionText: 'Clear Search',
        icon: 'search',
      }
    case 'no-filter-results':
      return {
        title: 'No Matching Results',
        description: 'No initiatives match your current filters. Try adjusting your filter criteria.',
        actionText: 'Reset Filters',
        icon: 'filter',
      }
    default:
      return {
        title: 'No Data Available',
        description: 'There is no data to display at this time.',
        icon: 'info',
      }
  }
}