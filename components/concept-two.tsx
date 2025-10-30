"use client"

import { HeroMetrics } from "@/components/hero-metrics"
import { InitiativeCard } from "@/components/initiative-card"
import { ProductTable } from "@/components/product-table"
import { ProjectsTable } from "@/components/projects-table"
import { WorkspaceControls, type FilterState } from "@/components/workspace-controls"
import { useState, useMemo } from "react"
import { useInitiatives } from "@/lib/initiatives-context"
import { VelinLoader } from "@/components/velin-loader"

export function ConceptTwo() {
  const { initiatives: contextInitiatives, isLoading } = useInitiatives()

  const [searchQuery, setSearchQuery] = useState("")

  const [filters, setFilters] = useState<FilterState>(() => {
    const initiativesFilter: Record<string, boolean> = {}
    contextInitiatives.forEach((init) => {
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

  const initiatives = useMemo(() => {
    return contextInitiatives.map((init) => {
      // Calculate status based on progress
      const budgetUsed = init.currentProgress?.spent || 0
      const budgetPercent = (budgetUsed / init.budget) * 100
      const roiCurrent = init.currentProgress?.roi || 0
      const roiTarget = init.expectedROI / 100

      let status: "critical" | "warning" | "success" | "exceeding" = "success"
      if (roiCurrent < roiTarget * 0.5) status = "critical"
      else if (roiCurrent < roiTarget * 0.8) status = "warning"
      else if (roiCurrent > roiTarget * 1.2) status = "exceeding"

      let risk: "low" | "medium" | "high" = "low"
      if (budgetPercent > 80 && roiCurrent < roiTarget * 0.7) risk = "high"
      else if (budgetPercent > 60 || roiCurrent < roiTarget * 0.85) risk = "medium"

      let growth: "high" | "medium" | "low" = "medium"
      if (roiCurrent > roiTarget * 1.2) growth = "high"
      else if (roiCurrent < roiTarget * 0.8) growth = "low"

      return {
        id: Number.parseInt(init.id) || Date.now(),
        initiativeId: init.id, // Added initiativeId for filtering
        title: init.name,
        owner: init.owner || { name: "Unassigned", avatar: "?" },
        status,
        risk,
        growth,
        budget: {
          spent: init.currentProgress?.spent || 0,
          total: init.budget,
        },
        day: {
          current: init.currentProgress?.daysElapsed || 0,
          total: Math.ceil(
            (new Date(init.targetDate).getTime() - new Date(init.startDate).getTime()) / (1000 * 60 * 60 * 24),
          ),
        },
        roi: {
          current: roiCurrent,
          target: roiTarget,
          trend: (roiCurrent >= roiTarget ? "up" : "down") as "up" | "down",
        },
        goal: {
          target: `${init.goal.variable}: ${init.goal.target.toLocaleString()}`,
          current: init.currentProgress?.goalProgress || "In Progress",
          status: status,
        },
        insight: `Tracking ${init.goal.variable} with ${init.expectedROI}% expected ROI`,
        subInitiatives: [],
      }
    })
  }, [contextInitiatives])

  const filteredInitiatives = useMemo(() => {
    return initiatives.filter((initiative) => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        const matchesSearch =
          initiative.title.toLowerCase().includes(query) ||
          initiative.owner.name.toLowerCase().includes(query) ||
          initiative.insight.toLowerCase().includes(query)
        if (!matchesSearch) return false
      }

      if (!filters.initiatives[initiative.initiativeId]) return false

      // Status filter
      if (!filters.status[initiative.status]) return false

      // Risk filter
      if (!filters.risk[initiative.risk]) return false

      // Growth filter
      if (!filters.growth[initiative.growth]) return false

      return true
    })
  }, [searchQuery, filters, initiatives])

  const availableInitiatives = useMemo(() => {
    return contextInitiatives.map((init) => ({
      id: init.id,
      name: init.name,
    }))
  }, [contextInitiatives])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <VelinLoader message="Loading workspace..." />
      </div>
    )
  }

  return (
    <section className="space-y-8">
      <WorkspaceControls
        onSearchChange={setSearchQuery}
        onFiltersChange={setFilters}
        availableInitiatives={availableInitiatives}
      />

      <HeroMetrics variant="concept2" />

      <div>
        <h3 className="text-sm font-medium text-[#8B8B8B] uppercase tracking-wider mb-4">Initiatives</h3>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filteredInitiatives.length > 0 ? (
            filteredInitiatives.map((initiative) => (
              <InitiativeCard key={initiative.id} initiative={initiative} compact />
            ))
          ) : (
            <div className="col-span-full text-center py-12 text-[#8B8B8B]">No initiatives match your filters</div>
          )}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-medium text-[#8B8B8B] uppercase tracking-wider mb-4">Product Performance</h3>
        <div className="overflow-x-auto">
          <ProductTable searchQuery={searchQuery} />
        </div>
      </div>

      <div className="border-t border-[#2A2A2A] my-8"></div>

      <div>
        <h3 className="text-sm font-medium text-[#8B8B8B] uppercase tracking-wider mb-4">Projects</h3>
        <div className="overflow-x-auto">
          <ProjectsTable searchQuery={searchQuery} filters={filters} />
        </div>
      </div>
    </section>
  )
}
