"use client"

import { TrendingUp, TrendingDown } from "lucide-react"
import { useInitiatives } from "@/lib/initiatives-context"
import { useMemo } from "react"

interface HeroMetricsProps {
  variant: "concept1" | "concept2" | "concept3"
}

export function HeroMetrics({ variant }: HeroMetricsProps) {
  const { initiatives } = useInitiatives()

  const calculatedMetrics = useMemo(() => {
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
    const revenueInitiatives = initiatives.filter((init) => init.goal.variable === "Revenue")
    const totalRevenue = revenueInitiatives.reduce(
      (sum, init) => sum + Number.parseFloat(init.currentProgress?.goalProgress?.replace(/[^0-9.-]+/g, "") || "0"),
      0,
    )
    const revenueTarget = revenueInitiatives.reduce((sum, init) => sum + init.goal.target, 0)
    const revenuePercentage = revenueTarget > 0 ? (totalRevenue / revenueTarget) * 100 : 0

    // Calculate average margin (assuming 42% as baseline, can be enhanced)
    const avgMargin = 42

    // Calculate average ROI
    const avgROI =
      initiatives.reduce((sum, init) => sum + (init.currentProgress?.roi || 0), 0) / initiatives.length || 0

    return {
      totalRevenue,
      revenueTarget,
      revenuePercentage,
      avgMargin,
      avgROI,
      totalBudget,
      totalSpent,
    }
  }, [initiatives])

  const metrics = {
    concept1: [
      {
        label: "Revenue Progress",
        value: `$${Math.round(calculatedMetrics.totalRevenue / 1000)}K`,
        total: `$${Math.round(calculatedMetrics.revenueTarget / 1000)}K`,
        percentage: Math.round(calculatedMetrics.revenuePercentage),
        status: calculatedMetrics.revenuePercentage >= 100 ? "On track" : "Behind pace",
        trend: calculatedMetrics.revenuePercentage >= 100 ? "up" : "down",
      },
      {
        label: "Gross Margin",
        value: `${calculatedMetrics.avgMargin}%`,
        comparison: "vs 40% target",
        change: `+${calculatedMetrics.avgMargin - 40}%`,
        trend: "up",
      },
      {
        label: "Budget Runway",
        value: "14mo",
        comparison: `$${Math.round((calculatedMetrics.totalBudget - calculatedMetrics.totalSpent) / 1000)}K left`,
        change: "-2mo",
        trend: "down",
      },
    ],
    concept2: [
      {
        label: "Monthly Revenue",
        value: `${Math.round(calculatedMetrics.revenuePercentage)}%`,
        total: `$${Math.round(calculatedMetrics.totalRevenue / 1000)}K / $${Math.round(calculatedMetrics.revenueTarget / 1000)}K`,
        status: calculatedMetrics.revenuePercentage >= 100 ? "On Track" : "Behind",
        trend: calculatedMetrics.revenuePercentage >= 100 ? "up" : "down",
      },
      {
        label: "Margin Health",
        value: `${calculatedMetrics.avgMargin}%`,
        comparison: "vs 40% target",
        change: `+${calculatedMetrics.avgMargin - 40}%`,
        trend: "up",
      },
      {
        label: "Avg ROI",
        value: `${calculatedMetrics.avgROI.toFixed(1)}x`,
        comparison: "Across all",
        change: `+${(calculatedMetrics.avgROI - 2.0).toFixed(1)}x`,
        trend: calculatedMetrics.avgROI >= 2.0 ? "up" : "down",
      },
    ],
    concept3: [
      {
        label: "Budget Status",
        value: `${Math.round((calculatedMetrics.totalSpent / calculatedMetrics.totalBudget) * 100)}%`,
        total: `$${Math.round(calculatedMetrics.totalSpent / 1000)}K / $${Math.round(calculatedMetrics.totalBudget / 1000)}K spent`,
        status: calculatedMetrics.totalSpent / calculatedMetrics.totalBudget > 0.7 ? "Fast" : "On Track",
        trend: calculatedMetrics.totalSpent / calculatedMetrics.totalBudget > 0.7 ? "down" : "up",
      },
      {
        label: "Runway",
        value: "14mo",
        comparison: `$${Math.round((calculatedMetrics.totalBudget - calculatedMetrics.totalSpent) / 1000)}K remaining`,
        change: "-2mo",
        trend: "down",
      },
      {
        label: "Portfolio ROI",
        value: `${calculatedMetrics.avgROI.toFixed(1)}x`,
        comparison: "Blended avg",
        change: `+${(calculatedMetrics.avgROI - 2.0).toFixed(1)}x`,
        trend: calculatedMetrics.avgROI >= 2.0 ? "up" : "down",
      },
    ],
  }

  const data = metrics[variant]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
      {data.map((metric, index) => (
        <div
          key={index}
          className="bg-gradient-to-br from-[#1E2A44]/70 to-[#0D0D0D]/90 border border-[#D4AF37]/30 rounded-xl p-4 lg:p-6 shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-250"
        >
          <div className="text-xs font-medium text-[#C0C0C0] uppercase tracking-wider mb-3">{metric.label}</div>
          <div className="flex items-baseline justify-between">
            <div>
              <div className="text-3xl lg:text-4xl font-bold text-[#F5F5F5] tracking-tight">{metric.value}</div>
              {metric.total && <div className="text-sm text-[#C0C0C0] mt-1">{metric.total}</div>}
            </div>
            {metric.trend && (
              <div
                className={`flex items-center gap-1 px-2 py-1 rounded ${
                  metric.trend === "up" ? "bg-[#10B981]/20 text-[#10B981]" : "bg-[#DC2626]/20 text-[#DC2626]"
                }`}
              >
                {metric.trend === "up" ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              </div>
            )}
          </div>
          <div className="mt-3 flex items-center gap-2 text-sm">
            {metric.comparison && <span className="text-[#C0C0C0]">{metric.comparison}</span>}
            {metric.change && (
              <span className={metric.trend === "up" ? "text-[#10B981]" : "text-[#DC2626]"}>{metric.change}</span>
            )}
            {metric.status && <span className="text-[#C0C0C0]">{metric.status}</span>}
          </div>
        </div>
      ))}
    </div>
  )
}
