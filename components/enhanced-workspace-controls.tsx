// Enhanced workspace controls with search, filters, and saved views

"use client"

import { useState, useEffect, useCallback } from "react"
import { Filter, Plus, Save, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { WorkspaceSearch } from "@/components/workspace-search"
import { NotificationsPanel } from "@/components/notifications-panel"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { 
  FilterState, 
  SavedView, 
  createDefaultFilterState,
  validateSavedViewName,
  createSavedView,
  loadSavedViews,
  saveSavedViews,
  getActiveFilterCount
} from "@/lib/types/workspace"

interface EnhancedWorkspaceControlsProps {
  onSearchChange: (query: string) => void
  onFiltersChange: (filters: FilterState) => void
  availableInitiatives: Array<{ id: string; name: string }>
  className?: string
}

export function EnhancedWorkspaceControls({
  onSearchChange,
  onFiltersChange,
  availableInitiatives,
  className = ""
}: EnhancedWorkspaceControlsProps) {
  const [filters, setFilters] = useState<FilterState>(() => 
    createDefaultFilterState(availableInitiatives)
  )
  const [savedViews, setSavedViews] = useState<SavedView[]>([])
  const [selectedView, setSelectedView] = useState<number | null>(null)
  const [isCreateViewOpen, setIsCreateViewOpen] = useState(false)
  const [newViewName, setNewViewName] = useState("")
  const [tempFilters, setTempFilters] = useState<FilterState | null>(null)
  const [viewNameError, setViewNameError] = useState<string | null>(null)

  // Load saved views on mount
  useEffect(() => {
    const views = loadSavedViews()
    setSavedViews(views)
  }, [])

  // Update filters when available initiatives change
  useEffect(() => {
    const initiativesFilter: Record<string, boolean> = {}
    availableInitiatives.forEach((init) => {
      initiativesFilter[init.id] = filters.initiatives[init.id] ?? true
    })
    
    const updatedFilters = { ...filters, initiatives: initiativesFilter }
    setFilters(updatedFilters)
    onFiltersChange(updatedFilters)
  }, [availableInitiatives])

  // Handle filter changes
  const handleFilterChange = useCallback((newFilters: FilterState) => {
    setFilters(newFilters)
    onFiltersChange(newFilters)
    setSelectedView(null) // Clear selected view when filters change manually
  }, [onFiltersChange])

  // Handle saved view creation
  const handleOpenCreateView = () => {
    setTempFilters(createDefaultFilterState(availableInitiatives))
    setNewViewName("")
    setViewNameError(null)
    setIsCreateViewOpen(true)
  }

  const handleSaveView = () => {
    if (!tempFilters) return

    const error = validateSavedViewName(newViewName, savedViews)
    if (error) {
      setViewNameError(error)
      return
    }

    const newView = createSavedView(newViewName, tempFilters)
    const updatedViews = [...savedViews, newView]
    
    setSavedViews(updatedViews)
    saveSavedViews(updatedViews)
    
    setIsCreateViewOpen(false)
    setNewViewName("")
    setTempFilters(null)
    setViewNameError(null)
  }

  // Handle saved view application
  const handleApplyView = (viewId: number) => {
    const view = savedViews.find((v) => v.id === viewId)
    if (view) {
      setFilters(view.filters)
      onFiltersChange(view.filters)
      setSelectedView(viewId)
    }
  }

  // Handle saved view deletion
  const handleDeleteView = (viewId: number, e: React.MouseEvent) => {
    e.stopPropagation()
    if (confirm("Are you sure you want to delete this view?")) {
      const updatedViews = savedViews.filter((v) => v.id !== viewId)
      setSavedViews(updatedViews)
      saveSavedViews(updatedViews)
      
      if (selectedView === viewId) {
        setSelectedView(null)
      }
    }
  }

  // Handle filter reset
  const handleResetFilters = () => {
    const defaultFilters = createDefaultFilterState(availableInitiatives)
    setFilters(defaultFilters)
    onFiltersChange(defaultFilters)
    setSelectedView(null)
  }

  // Update temp filters in create view dialog
  const updateTempFilters = (updates: Partial<FilterState>) => {
    if (tempFilters) {
      setTempFilters({ ...tempFilters, ...updates })
    }
  }

  const activeFilterCount = getActiveFilterCount(filters)

  return (
    <div className={`space-y-4 mb-8 ${className}`}>
      {/* Search and Actions Bar */}
      <div className="flex items-center gap-3">
        <WorkspaceSearch onSearchChange={onSearchChange} />
        
        <NotificationsPanel />

        {/* Filter Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className="bg-[#1A1A1A] border-[#2A2A2A] text-[#F5F5F5] hover:bg-[#2A2A2A] hover:text-[#D4AF37] h-11 relative"
            >
              <Filter className="h-4 w-4 mr-2" />
              Filters
              {activeFilterCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#D4AF37] text-[#0D0D0D] text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
                  {activeFilterCount}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 bg-[#1A1A1A] border-[#2A2A2A]">
            {/* Initiatives Filter */}
            <DropdownMenuLabel className="text-[#D4AF37]">Initiatives</DropdownMenuLabel>
            {availableInitiatives.length > 0 ? (
              availableInitiatives.map((initiative) => (
                <DropdownMenuCheckboxItem
                  key={initiative.id}
                  checked={filters.initiatives[initiative.id] ?? true}
                  onCheckedChange={(checked) =>
                    handleFilterChange({
                      ...filters,
                      initiatives: { ...filters.initiatives, [initiative.id]: checked },
                    })
                  }
                  className="text-[#F5F5F5]"
                >
                  {initiative.name}
                </DropdownMenuCheckboxItem>
              ))
            ) : (
              <div className="px-2 py-1.5 text-sm text-[#8B8B8B]">No initiatives available</div>
            )}

            <DropdownMenuSeparator className="bg-[#2A2A2A]" />
            
            {/* Status Filter */}
            <DropdownMenuLabel className="text-[#D4AF37]">Status</DropdownMenuLabel>
            {Object.entries(filters.status).map(([key, value]) => (
              <DropdownMenuCheckboxItem
                key={key}
                checked={value}
                onCheckedChange={(checked) =>
                  handleFilterChange({ 
                    ...filters, 
                    status: { ...filters.status, [key]: checked } 
                  })
                }
                className="text-[#F5F5F5] capitalize"
              >
                {key}
              </DropdownMenuCheckboxItem>
            ))}

            <DropdownMenuSeparator className="bg-[#2A2A2A]" />
            
            {/* Risk Filter */}
            <DropdownMenuLabel className="text-[#D4AF37]">Risk Level</DropdownMenuLabel>
            {Object.entries(filters.risk).map(([key, value]) => (
              <DropdownMenuCheckboxItem
                key={key}
                checked={value}
                onCheckedChange={(checked) =>
                  handleFilterChange({ 
                    ...filters, 
                    risk: { ...filters.risk, [key]: checked } 
                  })
                }
                className="text-[#F5F5F5] capitalize"
              >
                {key} Risk
              </DropdownMenuCheckboxItem>
            ))}

            <DropdownMenuSeparator className="bg-[#2A2A2A]" />
            
            {/* Growth Filter */}
            <DropdownMenuLabel className="text-[#D4AF37]">Growth</DropdownMenuLabel>
            {Object.entries(filters.growth).map(([key, value]) => (
              <DropdownMenuCheckboxItem
                key={key}
                checked={value}
                onCheckedChange={(checked) =>
                  handleFilterChange({ 
                    ...filters, 
                    growth: { ...filters.growth, [key]: checked } 
                  })
                }
                className="text-[#F5F5F5] capitalize"
              >
                {key} Growth
              </DropdownMenuCheckboxItem>
            ))}

            <DropdownMenuSeparator className="bg-[#2A2A2A]" />
            <button
              onClick={handleResetFilters}
              className="w-full px-2 py-1.5 text-sm text-[#D4AF37] hover:bg-[#2A2A2A] rounded"
            >
              Reset All Filters
            </button>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Create View Dialog */}
        <Dialog open={isCreateViewOpen} onOpenChange={setIsCreateViewOpen}>
          <DialogTrigger asChild>
            <Button 
              onClick={handleOpenCreateView} 
              className="bg-[#D4AF37] text-[#0A0A0A] hover:bg-[#C4A137] h-11"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create View
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[#1A1A1A] border-[#2A2A2A] text-[#F5F5F5] max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-[#D4AF37]">Create Custom View</DialogTitle>
              <DialogDescription className="text-[#8B8B8B]">
                Configure filters and save as a custom view for quick access later.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6 py-4">
              <div className="space-y-2">
                <Label htmlFor="view-name" className="text-[#F5F5F5]">
                  View Name
                </Label>
                <Input
                  id="view-name"
                  placeholder="e.g., High Priority Projects"
                  value={newViewName}
                  onChange={(e) => {
                    setNewViewName(e.target.value)
                    if (viewNameError) setViewNameError(null)
                  }}
                  className="bg-[#0A0A0A] border-[#2A2A2A] text-[#F5F5F5]"
                />
                {viewNameError && (
                  <p className="text-sm text-red-400">{viewNameError}</p>
                )}
              </div>

              {tempFilters && (
                <div className="space-y-4">
                  {/* Initiatives Filter */}
                  <div className="space-y-3">
                    <Label className="text-[#D4AF37] text-sm font-semibold">Initiatives</Label>
                    <div className="grid grid-cols-2 gap-3">
                      {availableInitiatives.map((initiative) => (
                        <div key={initiative.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={`init-${initiative.id}`}
                            checked={tempFilters.initiatives[initiative.id] ?? true}
                            onCheckedChange={(checked) =>
                              updateTempFilters({
                                initiatives: {
                                  ...tempFilters.initiatives,
                                  [initiative.id]: checked === true,
                                },
                              })
                            }
                            className="border-[#2A2A2A] data-[state=checked]:bg-[#D4AF37] data-[state=checked]:border-[#D4AF37]"
                          />
                          <label 
                            htmlFor={`init-${initiative.id}`} 
                            className="text-sm text-[#F5F5F5] cursor-pointer"
                          >
                            {initiative.name}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Status Filter */}
                  <div className="space-y-3">
                    <Label className="text-[#D4AF37] text-sm font-semibold">Status</Label>
                    <div className="grid grid-cols-2 gap-3">
                      {Object.keys(tempFilters.status).map((key) => (
                        <div key={key} className="flex items-center space-x-2">
                          <Checkbox
                            id={`status-${key}`}
                            checked={tempFilters.status[key as keyof typeof tempFilters.status]}
                            onCheckedChange={(checked) =>
                              updateTempFilters({
                                status: {
                                  ...tempFilters.status,
                                  [key]: checked === true,
                                },
                              })
                            }
                            className="border-[#2A2A2A] data-[state=checked]:bg-[#D4AF37] data-[state=checked]:border-[#D4AF37]"
                          />
                          <label 
                            htmlFor={`status-${key}`} 
                            className="text-sm text-[#F5F5F5] cursor-pointer capitalize"
                          >
                            {key}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Risk Level Filter */}
                  <div className="space-y-3">
                    <Label className="text-[#D4AF37] text-sm font-semibold">Risk Level</Label>
                    <div className="grid grid-cols-2 gap-3">
                      {Object.keys(tempFilters.risk).map((key) => (
                        <div key={key} className="flex items-center space-x-2">
                          <Checkbox
                            id={`risk-${key}`}
                            checked={tempFilters.risk[key as keyof typeof tempFilters.risk]}
                            onCheckedChange={(checked) =>
                              updateTempFilters({
                                risk: {
                                  ...tempFilters.risk,
                                  [key]: checked === true,
                                },
                              })
                            }
                            className="border-[#2A2A2A] data-[state=checked]:bg-[#D4AF37] data-[state=checked]:border-[#D4AF37]"
                          />
                          <label 
                            htmlFor={`risk-${key}`} 
                            className="text-sm text-[#F5F5F5] cursor-pointer capitalize"
                          >
                            {key} Risk
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Growth Filter */}
                  <div className="space-y-3">
                    <Label className="text-[#D4AF37] text-sm font-semibold">Growth</Label>
                    <div className="grid grid-cols-2 gap-3">
                      {Object.keys(tempFilters.growth).map((key) => (
                        <div key={key} className="flex items-center space-x-2">
                          <Checkbox
                            id={`growth-${key}`}
                            checked={tempFilters.growth[key as keyof typeof tempFilters.growth]}
                            onCheckedChange={(checked) =>
                              updateTempFilters({
                                growth: {
                                  ...tempFilters.growth,
                                  [key]: checked === true,
                                },
                              })
                            }
                            className="border-[#2A2A2A] data-[state=checked]:bg-[#D4AF37] data-[state=checked]:border-[#D4AF37]"
                          />
                          <label 
                            htmlFor={`growth-${key}`} 
                            className="text-sm text-[#F5F5F5] cursor-pointer capitalize"
                          >
                            {key} Growth
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setIsCreateViewOpen(false)
                  setTempFilters(null)
                  setNewViewName("")
                  setViewNameError(null)
                }}
                className="bg-transparent border-[#2A2A2A] text-[#F5F5F5] hover:bg-[#2A2A2A]"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveView}
                disabled={!newViewName.trim()}
                className="bg-[#D4AF37] text-[#0A0A0A] hover:bg-[#C4A137] disabled:opacity-50"
              >
                <Save className="h-4 w-4 mr-2" />
                Save View
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Saved Views */}
      {savedViews.length > 0 && (
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#8B8B8B] uppercase tracking-wider">Saved Views:</span>
          <div className="flex gap-2 flex-wrap">
            {savedViews.map((view) => (
              <div key={view.id} className="relative group">
                <button
                  onClick={() => handleApplyView(view.id)}
                  className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                    selectedView === view.id
                      ? "bg-[#D4AF37] text-[#0A0A0A]"
                      : "bg-[#1A1A1A] text-[#F5F5F5] border border-[#2A2A2A] hover:border-[#D4AF37]"
                  }`}
                >
                  {view.name}
                </button>
                <button
                  onClick={(e) => handleDeleteView(view.id, e)}
                  className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Delete view"
                >
                  <X className="w-3 h-3 text-white" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}