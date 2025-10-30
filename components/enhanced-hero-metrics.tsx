// Enhanced Hero Metrics component with real-time updates

"use client"

import { TrendingUp, TrendingDown, DollarSign, Target, Calendar, AlertTriangle } from "lucide-react"
import { useMemo } from "react"
import { useInitiatives } from "@/lib/contexts/initiatives-context"
import { RealtimeStatus } from "@/lib/hooks/use-realtime"
import { calculateHeroMetrics, calculateTrend } from "@/lib/types/workspace"
import type { Initiative } from "@/lib/types/initiative"

interface EnhancedHeroMetricsProps {
  variant?: 'concept1' | 'concept2' | 'concept3'
  className?: string
}

export function EnhancedHeroMetrics({ variant = 'concept2', className = '' }: EnhancedHeroMetricsProps) {
  const { initiatives, isLoading, error, isRealtimeConnected } = useInitiatives()

  const calculatedMetrics = useMemo(() => {
    return calculateHeroMetrics(initiatives)
  }, [initiatives])

  const metrics = useMemo(() => {
    const {
      totalRevenue,
      revenueTarget,
      revenuePercentage,
      avgMargin,
      avgROI,
      totalBudget,
      totalSpent,
    } = calculatedMetrics

    const budgetUtilization = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0
    const remainingBudget = totalBudget - totalSpent

    switch (variant) {
      case 'concept1':
        return [
          {
            id: 'revenue-progress',
            label: 'Revenue Progress',
            value: `${Math.round(totalRevenue / 1000)}K`,
            total: `${Math.round(revenueTarget / 1000)}K`,
            percentage: Math.round(revenuePercentage),
            status: revenuePercentage >= 100 ? 'On track' : 'Behind pace',
            trend: revenuePercentage >= 100 ? 'up' : 'down',
            icon: DollarSign,
            color: revenuePercentage >= 100 ? 'text-green-400' : 'text-amber-400',
          },
          {
            id: 'gross-margin',
            label: 'Gross Margin',
            value: `${avgMargin}%`,
            comparison: 'vs 40% target',
            change: `+${avgMargin - 40}%`,
            trend: 'up',
            icon: TrendingUp,
            color: 'text-green-400',
          },
          {
            id: 'budget-runway',
            label: 'Budget Runway',
            value: '14mo',
            comparison: `${Math.round(remainingBudget / 1000)}K left`,
            change: '-2mo',
            trend: 'down',
            icon: Calendar,
            color: 'text-amber-400',
          },
        ]

      case 'concept3':
        return [
          {
            id: 'budget-status',
            label: 'Budget Status',
            value: `${Math.round(budgetUtilization)}%`,
            total: `${Math.round(totalSpent / 1000)}K / ${Math.round(totalBudget / 1000)}K spent`,
            status: budgetUtilization > 70 ? 'Fast' : 'On Track',
            trend: budgetUtilization > 70 ? 'down' : 'up',
            icon: DollarSign,
            color: budgetUtilization > 70 ? 'text-red-400' : 'text-green-400',
          },
          {
            id: 'runway',
            label: 'Runway',
            value: '14mo',
            comparison: `${Math.round(remainingBudget / 1000)}K remaining`,
            change: '-2mo',
            trend: 'down',
            icon: Calendar,
            color: 'text-amber-400',
          },
          {
            id: 'portfolio-roi',
            label: 'Portfolio ROI',
            value: `${avgROI.toFixed(1)}x`,
            comparison: 'Blended avg',
            change: `+${(avgROI - 2.0).toFixed(1)}x`,
            trend: avgROI >= 2.0 ? 'up' : 'down',
            icon: TrendingUp,
            color: avgROI >= 2.0 ? 'text-green-400' : 'text-red-400',
          },
        ]

      default: // concept2
        return [
          {
            id: 'monthly-revenue',
            label: 'Monthly Revenue',
            value: `${Math.round(revenuePercentage)}%`,
            total: `${Math.round(totalRevenue / 1000)}K / ${Math.round(revenueTarget / 1000)}K`,
            status: revenuePercentage >= 100 ? 'On Track' : 'Behind',
            trend: revenuePercentage >= 100 ? 'up' : 'down',
            icon: DollarSign,
            color: revenuePercentage >= 100 ? 'text-green-400' : 'text-amber-400',
          },
          {
            id: 'margin-health',
            label: 'Margin Health',
            value: `${avgMargin}%`,
            comparison: 'vs 40% target',
            change: `+${avgMargin - 40}%`,
            trend: 'up',
            icon: Target,
            color: 'text-green-400',
          },
          {
            id: 'avg-roi',
            label: 'Avg ROI',
            value: `${avgROI.toFixed(1)}x`,
            comparison: 'Across all',
            change: `+${(avgROI - 2.0).toFixed(1)}x`,
            trend: avgROI >= 2.0 ? 'up' : 'down',
            icon: TrendingUp,
            color: avgROI >= 2.0 ? 'text-green-400' : 'text-red-400',
          },
        ]
    }
  }, [variant, calculatedMetrics])

  if (isLoading) {
    return (
      <div className={`grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6 ${className}`}>
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-gradient-to-br from-[#1E2A44]/70 to-[#0D0D0D]/90 border border-[#D4AF37]/30 rounded-xl p-4 lg:p-6 animate-pulse">
            <div className="h-4 bg-[#2A2A2A] rounded mb-3"></div>
            <div className="h-8 bg-[#2A2A2A] rounded mb-2"></div>
            <div className="h-3 bg-[#2A2A2A] rounded w-2/3"></div>
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className={`bg-red-500/10 border border-red-500/30 rounded-lg p-4 ${className}`}>
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
          <p className="text-red-400">Failed to load metrics: {error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className={className}>
      {/* Real-time status indicator */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-[#8B8B8B] uppercase tracking-wider">Key Metrics</h3>
        <RealtimeStatus isConnected={isRealtimeConnected} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
        {metrics.map((metric) => {
          const Icon = metric.icon
          const TrendIcon = metric.trend === 'up' ? TrendingUp : TrendingDown

          return (
            <div
              key={metric.id}
              className="bg-gradient-to-br from-[#1E2A44]/70 to-[#0D0D0D]/90 border border-[#D4AF37]/30 rounded-xl p-4 lg:p-6 shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-250"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="text-xs font-medium text-[#C0C0C0] uppercase tracking-wider">
                  {metric.label}
                </div>
                <Icon className="w-4 h-4 text-[#D4AF37]" />
              </div>

              {/* Main Value */}
              <div className="flex items-baseline justify-between mb-3">
                <div>
                  <div className="text-3xl lg:text-4xl font-bold text-[#F5F5F5] tracking-tight">
                    {metric.value}
                  </div>
                  {metric.total && (
                    <div className="text-sm text-[#C0C0C0] mt-1">{metric.total}</div>
                  )}
                </div>
                {metric.trend && (
                  <div
                    className={`flex items-center gap-1 px-2 py-1 rounded ${
                      metric.trend === 'up' 
                        ? 'bg-green-500/20 text-green-400' 
                        : 'bg-red-500/20 text-red-400'
                    }`}
                  >
                    <TrendIcon className="w-4 h-4" />
                  </div>
                )}
              </div>

              {/* Progress Bar for percentage metrics */}
              {metric.percentage !== undefined && (
                <div className="mb-3">
                  <div className="h-2 bg-[#2A2A2A] rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ${
                        metric.percentage >= 100 ? 'bg-green-500' : 
                        metric.percentage >= 75 ? 'bg-[#D4AF37]' : 
                        'bg-amber-500'
                      }`}
                      style={{ width: `${Math.min(100, metric.percentage)}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Footer */}
              <div className="flex items-center gap-2 text-sm">
                {metric.comparison && (
                  <span className="text-[#C0C0C0]">{metric.comparison}</span>
                )}
                {metric.change && (
                  <span className={metric.color || (metric.trend === 'up' ? 'text-green-400' : 'text-red-400')}>
                    {metric.change}
                  </span>
                )}
                {metric.status && (
                  <span className="text-[#C0C0C0]">{metric.status}</span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Summary Stats */}
      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4 text-center">
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg p-3">
          <div className="text-lg font-bold text-[#D4AF37]">{initiatives.length}</div>
          <div className="text-xs text-[#8B8B8B] uppercase tracking-wider">Active Initiatives</div>
        </div>
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg p-3">
          <div className="text-lg font-bold text-[#D4AF37]">
            {initiatives.reduce((sum, init) => sum + (init.projects?.length || 0), 0)}
          </div>
          <div className="text-xs text-[#8B8B8B] uppercase tracking-wider">Total Projects</div>
        </div>
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg p-3">
          <div className="text-lg font-bold text-[#D4AF37]">
            ${Math.round(calculatedMetrics.totalBudget / 1000)}K
          </div>
          <div className="text-xs text-[#8B8B8B] uppercase tracking-wider">Total Budget</div>
        </div>
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg p-3">
          <div className="text-lg font-bold text-[#D4AF37]">
            ${Math.round(calculatedMetrics.totalSpent / 1000)}K
          </div>
          <div className="text-xs text-[#8B8B8B] uppercase tracking-wider">Budget Spent</div>
        </div>
      </div>
    </div>
  )
}