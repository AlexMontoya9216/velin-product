"use client"

import { TrendingUp, TrendingDown } from "lucide-react"
import { useState, useMemo } from "react"
import type { FilterState } from "@/components/workspace-controls"
import { useInitiatives } from "@/lib/initiatives-context"

interface ProjectsTableProps {
  searchQuery: string
  filters: FilterState
}

export function ProjectsTable({ searchQuery, filters }: ProjectsTableProps) {
  const { initiatives } = useInitiatives()
  const [subscribedProjects, setSubscribedProjects] = useState<Set<string>>(new Set())

  console.log("[v0] ProjectsTable - initiatives:", initiatives)
  console.log("[v0] ProjectsTable - filters:", filters)

  const toggleSubscription = (projectId: string) => {
    setSubscribedProjects((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(projectId)) {
        newSet.delete(projectId)
      } else {
        newSet.add(projectId)
      }
      return newSet
    })
  }

  const projectsByInitiative = useMemo(() => {
    const result = initiatives
      .filter((init) => {
        // Check if initiative is enabled in filters
        const isEnabled = filters.initiatives[init.id]
        console.log(
          `[v0] Initiative ${init.name} (${init.id}): enabled=${isEnabled}, has projects=${init.projects?.length || 0}`,
        )
        return isEnabled && init.projects && init.projects.length > 0
      })
      .map((init) => {
        let initiativeColor = "text-blue-400"
        if (init.name.toLowerCase().includes("revenue") || init.name.toLowerCase().includes("protecting")) {
          initiativeColor = "text-red-400"
        } else if (init.name.toLowerCase().includes("sales")) {
          initiativeColor = "text-amber-400"
        } else if (init.name.toLowerCase().includes("marketing")) {
          initiativeColor = "text-emerald-400"
        }

        return {
          initiativeId: init.id,
          initiative: init.name,
          initiativeColor,
          projects: (init.projects || []).map((project) => {
            const goal = init.goals?.find((g) => g.id === project.goalId)
            const daysTotal = Math.ceil(
              (new Date(project.targetDate).getTime() - new Date(project.startDate).getTime()) / (1000 * 60 * 60 * 24),
            )
            const daysElapsed = Math.ceil(
              (new Date().getTime() - new Date(project.startDate).getTime()) / (1000 * 60 * 60 * 24),
            )
            const daysLeft = Math.max(0, daysTotal - daysElapsed)
            const progress = Math.min(100, Math.round((daysElapsed / daysTotal) * 100))

            const spent = Math.round(project.budgetAllocated * (progress / 100))
            const actualROI = project.expectedROI / 100
            const targetROI = project.expectedROI / 100
            const roiPerUnit = actualROI / 10

            return {
              id: project.id,
              name: project.name,
              owner: project.assignedTo?.[0] || "Unassigned",
              status: project.status,
              budget: project.budgetAllocated,
              spent,
              daysLeft,
              progress,
              keyIndicator: {
                name: goal?.variable || "Goal",
                target: goal?.target || 100,
                actual: Math.round((goal?.target || 100) * (progress / 100)),
                unit: goal?.format === "currency" ? "$" : goal?.format === "percent" ? "%" : "",
              },
              roi: { target: targetROI, actual: actualROI },
              roiPerUnit: { value: roiPerUnit, isHealthy: roiPerUnit > 0.1 },
              growth: progress > 70 ? "high" : progress > 40 ? "medium" : "low",
              risk: progress < 50 && daysLeft < 30 ? "high" : progress < 70 ? "medium" : "low",
            }
          }),
        }
      })

    console.log("[v0] ProjectsTable - projectsByInitiative result:", result)
    return result
  }, [initiatives, filters.initiatives])

  const filteredProjectsByInitiative = useMemo(() => {
    return projectsByInitiative
      .map((group) => ({
        ...group,
        projects: group.projects.filter((project) => {
          if (searchQuery) {
            const query = searchQuery.toLowerCase()
            const matchesSearch =
              project.name.toLowerCase().includes(query) ||
              project.owner.toLowerCase().includes(query) ||
              project.keyIndicator.name.toLowerCase().includes(query)
            if (!matchesSearch) return false
          }

          if (!filters.risk[project.risk as keyof typeof filters.risk]) return false
          if (!filters.growth[project.growth as keyof typeof filters.growth]) return false

          return true
        }),
      }))
      .filter((group) => group.projects.length > 0)
  }, [searchQuery, filters, projectsByInitiative])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Completed":
        return "bg-emerald-500/20 text-emerald-400"
      case "Active":
        return "bg-blue-500/20 text-blue-400"
      case "Planning":
        return "bg-gray-500/20 text-gray-400"
      case "Paused":
        return "bg-amber-500/20 text-amber-400"
      default:
        return "bg-gray-500/20 text-gray-400"
    }
  }

  const getPerformanceStatus = (project: any) => {
    const keyIndicatorProgress = (project.keyIndicator.actual / project.keyIndicator.target) * 100
    const roiProgress = (project.roi.actual / project.roi.target) * 100
    const isRoiHealthy = project.roiPerUnit.isHealthy

    if (keyIndicatorProgress >= 80 && roiProgress >= 90 && isRoiHealthy) {
      return { status: "excellent", icon: TrendingUp, color: "text-emerald-400", label: "Performing Well" }
    }
    if (keyIndicatorProgress < 70 || roiProgress < 80 || !isRoiHealthy) {
      return { status: "poor", icon: TrendingDown, color: "text-red-400", label: "Underperforming" }
    }
    return { status: "good", icon: TrendingDown, color: "text-amber-400", label: "On Track" }
  }

  if (projectsByInitiative.length === 0) {
    return (
      <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg p-12 text-center">
        <p className="text-[#8B8B8B] mb-2">No projects created yet</p>
        <p className="text-sm text-[#666]">Create goals in Canvas and convert them to projects to see them here</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {filteredProjectsByInitiative.length > 0 ? (
        filteredProjectsByInitiative.map((group) => (
          <div key={group.initiativeId} className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg overflow-hidden">
            <div className="px-6 py-3 border-b border-[#2A2A2A]">
              <h4 className={`text-sm font-medium ${group.initiativeColor}`}>{group.initiative}</h4>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#2A2A2A]">
                    <th className="text-left px-6 py-3 text-xs font-medium text-[#8B8B8B] uppercase">Project</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-[#8B8B8B] uppercase">Owner</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-[#8B8B8B] uppercase">Status</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-[#8B8B8B] uppercase">Progress</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-[#8B8B8B] uppercase">Key Indicator</th>
                    <th className="text-left px-6 py-3 text-xs font-medium text-[#8B8B8B] uppercase">ROI</th>
                    <th className="text-right px-6 py-3 text-xs font-medium text-[#8B8B8B] uppercase">Budget</th>
                    <th className="text-center px-6 py-3 text-xs font-medium text-[#8B8B8B] uppercase">Subscribe</th>
                  </tr>
                </thead>
                <tbody>
                  {group.projects.map((project) => {
                    const performance = getPerformanceStatus(project)
                    const keyIndicatorProgress = (project.keyIndicator.actual / project.keyIndicator.target) * 100
                    const isSubscribed = subscribedProjects.has(project.id)

                    return (
                      <tr key={project.id} className="border-b border-[#2A2A2A] last:border-0 hover:bg-[#1E1E1E]">
                        <td className="px-6 py-4 text-sm text-[#F5F5F5]">{project.name}</td>
                        <td className="px-6 py-4 text-sm text-[#8B8B8B]">{project.owner}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex px-2 py-0.5 text-xs rounded ${getStatusColor(project.status)}`}>
                            {project.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 bg-[#2A2A2A] rounded-full h-1.5 w-20">
                              <div
                                className="h-full bg-[#D4AF37] rounded-full"
                                style={{ width: `${project.progress}%` }}
                              />
                            </div>
                            <span className="text-xs text-[#8B8B8B]">{project.progress}%</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-[#F5F5F5]">
                              {project.keyIndicator.actual}
                              {project.keyIndicator.unit}
                            </span>
                            <span className="text-xs text-[#8B8B8B]">
                              / {project.keyIndicator.target}
                              {project.keyIndicator.unit}
                            </span>
                            {keyIndicatorProgress >= 100 ? (
                              <TrendingUp className="w-3 h-3 text-emerald-400" />
                            ) : keyIndicatorProgress < 70 ? (
                              <TrendingDown className="w-3 h-3 text-red-400" />
                            ) : null}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`text-sm ${project.roiPerUnit.isHealthy ? "text-emerald-400" : "text-red-400"}`}
                          >
                            {project.roi.actual.toFixed(1)}x
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="text-sm text-[#F5F5F5]">${project.budget.toLocaleString()}</div>
                          <div className="text-xs text-[#8B8B8B]">${project.spent.toLocaleString()} spent</div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => toggleSubscription(project.id)}
                            className={`px-2 py-1 rounded text-xs transition-colors ${
                              isSubscribed
                                ? "bg-[#D4AF37] text-[#0A0A0A]"
                                : "bg-[#2A2A2A] text-[#8B8B8B] hover:text-[#F5F5F5]"
                            }`}
                          >
                            {isSubscribed ? "✓" : "Subscribe"}
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ))
      ) : (
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg p-12 text-center">
          <p className="text-[#8B8B8B]">No projects match your filters</p>
        </div>
      )}
    </div>
  )
}
