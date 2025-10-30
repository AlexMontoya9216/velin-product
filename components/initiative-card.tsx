"use client"

import { TrendingUp, TrendingDown } from "lucide-react"
import { useState } from "react"

interface Initiative {
  id: number
  title: string
  owner: { name: string; avatar: string }
  status: "critical" | "warning" | "success" | "exceeding"
  budget: { spent: number; total: number }
  day: { current: number; total: number }
  roi: { current: number; target: number; trend: "up" | "down" }
  goal: { target: string; current: string; status: string }
  insight: string
  subInitiatives: Array<{ name: string; budget: number; roi?: number; metric?: string }>
}

interface InitiativeCardProps {
  initiative: Initiative
  compact?: boolean
}

export function InitiativeCard({ initiative, compact = false }: InitiativeCardProps) {
  const [isSubscribed, setIsSubscribed] = useState(false)

  const statusColors = {
    critical: { border: "border-l-red-500", text: "text-red-400" },
    warning: { border: "border-l-amber-500", text: "text-amber-400" },
    success: { border: "border-l-emerald-500", text: "text-emerald-400" },
    exceeding: { border: "border-l-emerald-500", text: "text-emerald-400" },
  }

  const colors = statusColors[initiative.status]
  const budgetPercentage = (initiative.budget.spent / initiative.budget.total) * 100

  return (
    <div
      className={`bg-[#1A1A1A] border ${colors.border} border-l-4 rounded-lg p-6 hover:bg-[#1E1E1E] transition-colors`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-[#F5F5F5] mb-2">{initiative.title}</h3>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-[#2A2A2A] flex items-center justify-center text-xs text-[#D4AF37]">
              {initiative.owner.avatar}
            </div>
            <span className="text-sm text-[#8B8B8B]">{initiative.owner.name}</span>
          </div>
        </div>
        <button
          onClick={() => setIsSubscribed(!isSubscribed)}
          className={`px-3 py-1 rounded text-xs transition-colors ${
            isSubscribed ? "bg-[#D4AF37] text-[#0A0A0A]" : "bg-[#2A2A2A] text-[#8B8B8B] hover:text-[#F5F5F5]"
          }`}
        >
          {isSubscribed ? "Subscribed" : "Subscribe"}
        </button>
      </div>

      {/* Budget Progress */}
      <div className="space-y-3 mb-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-[#8B8B8B]">Budget</span>
          <span className="text-[#F5F5F5]">
            ${initiative.budget.spent.toLocaleString()} / ${initiative.budget.total.toLocaleString()}
          </span>
        </div>
        <div className="h-1.5 bg-[#2A2A2A] rounded-full overflow-hidden">
          <div
            className={`h-full ${colors.text.replace("text-", "bg-")} transition-all`}
            style={{ width: `${budgetPercentage}%` }}
          />
        </div>
      </div>

      {/* Metrics */}
      <div className="flex items-center gap-4 text-sm text-[#8B8B8B] mb-4">
        <span>
          ROI: <span className="text-[#F5F5F5]">{initiative.roi.current}x</span>
        </span>
        <span>•</span>
        <span>
          Target: <span className="text-[#F5F5F5]">{initiative.roi.target}x</span>
        </span>
        <span>•</span>
        <span className="flex items-center gap-1">
          {initiative.roi.trend === "up" ? (
            <TrendingUp className="w-3 h-3 text-emerald-400" />
          ) : (
            <TrendingDown className="w-3 h-3 text-red-400" />
          )}
        </span>
      </div>

      {/* Goal */}
      <div className="border-t border-[#2A2A2A] pt-4">
        <div className="text-sm">
          <div className="text-[#8B8B8B] mb-1">Goal</div>
          <div className="text-[#F5F5F5]">{initiative.goal.target}</div>
          <div className={`text-sm mt-1 ${colors.text}`}>{initiative.goal.current}</div>
        </div>
      </div>
    </div>
  )
}
