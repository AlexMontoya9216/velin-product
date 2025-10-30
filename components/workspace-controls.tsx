"use client"

import type React from "react"

import { Search, Plus, Filter, Save, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useState, useEffect } from "react"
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
import { Checkbox } from "@/components/ui/checkbox"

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

type SavedView = {
  id: number
  name: string
  filters: FilterState
}

interface WorkspaceControlsProps {
  onSearchChange: (query: string) => void
  onFiltersChange: (filters: FilterState) => void
  availableInitiatives: Array<{ id: string; name: string }>
}

export function WorkspaceControls({ onSearchChange, onFiltersChange, availableInitiatives }: WorkspaceControlsProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [savedViews, setSavedViews] = useState<SavedView[]>([])
  const [selectedView, setSelectedView] = useState<number | null>(null)
  const [isCreateViewOpen, setIsCreateViewOpen] = useState(false)
  const [newViewName, setNewViewName] = useState("")
  const [tempFilters, setTempFilters] = useState<FilterState | null>(null)

  const [filters, setFilters] = useState<FilterState>(() => {
    const initiativesFilter: Record<string, boolean> = {}
    availableInitiatives.forEach((init) => {
      initiativesFilter[init.id] = true
    })
    return {
      initiatives: initiativesFilter,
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
  })

  useEffect(() => {
    const initiativesFilter: Record<string, boolean> = {}
    availableInitiatives.forEach((init) => {
      initiativesFilter[init.id] = filters.initiatives[init.id] ?? true
    })
    setFilters((prev) => ({ ...prev, initiatives: initiativesFilter }))
  }, [availableInitiatives])

  useEffect(() => {
    const stored = localStorage.getItem("workspace-saved-views")
    if (stored) {
      try {
        setSavedViews(JSON.parse(stored))
      } catch (err) {
        console.error("[v0] Error loading saved views:", err)
      }
    }
  }, [])

  useEffect(() => {
    if (savedViews.length > 0) {
      localStorage.setItem("workspace-saved-views", JSON.stringify(savedViews))
    }
  }, [savedViews])

  const handleSearchChange = (value: string) => {
    setSearchQuery(value)
    onSearchChange(value)
  }

  const handleFilterChange = (newFilters: FilterState) => {
    setFilters(newFilters)
    onFiltersChange(newFilters)
  }

  const handleSaveView = () => {
    if (newViewName.trim() && tempFilters) {
      setSavedViews([
        ...savedViews,
        {
          id: Date.now(),
          name: newViewName,
          filters: { ...tempFilters },
        },
      ])
      setNewViewName("")
      setTempFilters(null)
      setIsCreateViewOpen(false)
    }
  }

  const handleApplyView = (viewId: number) => {
    const view = savedViews.find((v) => v.id === viewId)
    if (view) {
      setFilters(view.filters)
      onFiltersChange(view.filters)
      setSelectedView(viewId)
    }
  }

  const handleDeleteView = (viewId: number, e: React.MouseEvent) => {
    e.stopPropagation()
    if (confirm("Are you sure you want to delete this view?")) {
      setSavedViews(savedViews.filter((v) => v.id !== viewId))
      if (selectedView === viewId) {
        setSelectedView(null)
      }
    }
  }

  const handleResetFilters = () => {
    const initiativesFilter: Record<string, boolean> = {}
    availableInitiatives.forEach((init) => {
      initiativesFilter[init.id] = true
    })
    const defaultFilters: FilterState = {
      initiatives: initiativesFilter,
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
    setFilters(defaultFilters)
    onFiltersChange(defaultFilters)
    setSelectedView(null)
  }

  const handleOpenCreateView = () => {
    const initiativesFilter: Record<string, boolean> = {}
    availableInitiatives.forEach((init) => {
      initiativesFilter[init.id] = true
    })
    setTempFilters({
      initiatives: initiativesFilter,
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
    })
    setIsCreateViewOpen(true)
  }

  return (
    <div className="space-y-4 mb-8">
      {/* Search and Actions Bar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8B8B8B]" />
          <Input
            type="text"
            placeholder="Search initiatives, projects, products..."
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-10 bg-[#1A1A1A] border-[#2A2A2A] text-[#F5F5F5] placeholder:text-[#8B8B8B] focus-visible:ring-[#D4AF37] h-11"
          />
          {searchQuery && (
            <button
              onClick={() => handleSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8B8B8B] hover:text-[#F5F5F5]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <NotificationsPanel />

        {/* Filter Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className="bg-[#1A1A1A] border-[#2A2A2A] text-[#F5F5F5] hover:bg-[#2A2A2A] hover:text-[#D4AF37] h-11"
            >
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 bg-[#1A1A1A] border-[#2A2A2A]">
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
            <DropdownMenuLabel className="text-[#D4AF37]">Status</DropdownMenuLabel>
            <DropdownMenuCheckboxItem
              checked={filters.status.critical}
              onCheckedChange={(checked) =>
                handleFilterChange({ ...filters, status: { ...filters.status, critical: checked } })
              }
              className="text-[#F5F5F5]"
            >
              Critical
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={filters.status.warning}
              onCheckedChange={(checked) =>
                handleFilterChange({ ...filters, status: { ...filters.status, warning: checked } })
              }
              className="text-[#F5F5F5]"
            >
              Warning
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={filters.status.success}
              onCheckedChange={(checked) =>
                handleFilterChange({ ...filters, status: { ...filters.status, success: checked } })
              }
              className="text-[#F5F5F5]"
            >
              Success
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={filters.status.exceeding}
              onCheckedChange={(checked) =>
                handleFilterChange({ ...filters, status: { ...filters.status, exceeding: checked } })
              }
              className="text-[#F5F5F5]"
            >
              Exceeding
            </DropdownMenuCheckboxItem>

            <DropdownMenuSeparator className="bg-[#2A2A2A]" />
            <DropdownMenuLabel className="text-[#D4AF37]">Risk Level</DropdownMenuLabel>
            <DropdownMenuCheckboxItem
              checked={filters.risk.low}
              onCheckedChange={(checked) => handleFilterChange({ ...filters, risk: { ...filters.risk, low: checked } })}
              className="text-[#F5F5F5]"
            >
              Low Risk
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={filters.risk.medium}
              onCheckedChange={(checked) =>
                handleFilterChange({ ...filters, risk: { ...filters.risk, medium: checked } })
              }
              className="text-[#F5F5F5]"
            >
              Medium Risk
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={filters.risk.high}
              onCheckedChange={(checked) =>
                handleFilterChange({ ...filters, risk: { ...filters.risk, high: checked } })
              }
              className="text-[#F5F5F5]"
            >
              High Risk
            </DropdownMenuCheckboxItem>

            <DropdownMenuSeparator className="bg-[#2A2A2A]" />
            <DropdownMenuLabel className="text-[#D4AF37]">Growth</DropdownMenuLabel>
            <DropdownMenuCheckboxItem
              checked={filters.growth.high}
              onCheckedChange={(checked) =>
                handleFilterChange({ ...filters, growth: { ...filters.growth, high: checked } })
              }
              className="text-[#F5F5F5]"
            >
              High Growth
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={filters.growth.medium}
              onCheckedChange={(checked) =>
                handleFilterChange({ ...filters, growth: { ...filters.growth, medium: checked } })
              }
              className="text-[#F5F5F5]"
            >
              Medium Growth
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={filters.growth.low}
              onCheckedChange={(checked) =>
                handleFilterChange({ ...filters, growth: { ...filters.growth, low: checked } })
              }
              className="text-[#F5F5F5]"
            >
              Low Growth
            </DropdownMenuCheckboxItem>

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
            <Button onClick={handleOpenCreateView} className="bg-[#D4AF37] text-[#0A0A0A] hover:bg-[#C4A137] h-11">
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
                  onChange={(e) => setNewViewName(e.target.value)}
                  className="bg-[#0A0A0A] border-[#2A2A2A] text-[#F5F5F5]"
                />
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
                              setTempFilters({
                                ...tempFilters,
                                initiatives: {
                                  ...tempFilters.initiatives,
                                  [initiative.id]: checked === true,
                                },
                              })
                            }
                            className="border-[#2A2A2A] data-[state=checked]:bg-[#D4AF37] data-[state=checked]:border-[#D4AF37]"
                          />
                          <label htmlFor={`init-${initiative.id}`} className="text-sm text-[#F5F5F5] cursor-pointer">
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
                              setTempFilters({
                                ...tempFilters,
                                status: {
                                  ...tempFilters.status,
                                  [key]: checked === true,
                                },
                              })
                            }
                            className="border-[#2A2A2A] data-[state=checked]:bg-[#D4AF37] data-[state=checked]:border-[#D4AF37]"
                          />
                          <label htmlFor={`status-${key}`} className="text-sm text-[#F5F5F5] cursor-pointer capitalize">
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
                              setTempFilters({
                                ...tempFilters,
                                risk: {
                                  ...tempFilters.risk,
                                  [key]: checked === true,
                                },
                              })
                            }
                            className="border-[#2A2A2A] data-[state=checked]:bg-[#D4AF37] data-[state=checked]:border-[#D4AF37]"
                          />
                          <label htmlFor={`risk-${key}`} className="text-sm text-[#F5F5F5] cursor-pointer capitalize">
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
                              setTempFilters({
                                ...tempFilters,
                                growth: {
                                  ...tempFilters.growth,
                                  [key]: checked === true,
                                },
                              })
                            }
                            className="border-[#2A2A2A] data-[state=checked]:bg-[#D4AF37] data-[state=checked]:border-[#D4AF37]"
                          />
                          <label htmlFor={`growth-${key}`} className="text-sm text-[#F5F5F5] cursor-pointer capitalize">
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
