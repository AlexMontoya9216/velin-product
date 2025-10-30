"use client"

import { TrendingUp, TrendingDown, Minus } from "lucide-react"

const products = [
  {
    name: "Enterprise Suite",
    badge: { text: "⭐ STAR", color: "bg-[#D4AF37]/20 text-[#D4AF37]" },
    revenue: 423000,
    margin: 48,
    quantity: 87,
    trend: { direction: "up", value: 23, data: [20, 25, 30, 28, 35, 40, 48] },
    growth: "high",
    risk: "low",
  },
  {
    name: "Professional Plan",
    badge: { text: "🚀 GROWTH", color: "bg-[#10B981]/20 text-[#10B981]" },
    revenue: 287000,
    margin: 42,
    quantity: 134,
    trend: { direction: "up", value: 18, data: [30, 32, 35, 33, 38, 40, 42] },
    growth: "high",
    risk: "low",
  },
  {
    name: "Starter Package",
    badge: null,
    revenue: 97000,
    margin: 32,
    quantity: 245,
    trend: { direction: "flat", value: 2, data: [30, 31, 32, 31, 32, 33, 32] },
    growth: "low",
    risk: "medium",
  },
  {
    name: "Add-on Services",
    badge: null,
    revenue: 32000,
    margin: 35,
    quantity: 89,
    trend: { direction: "up", value: 12, data: [25, 27, 28, 30, 32, 34, 35] },
    growth: "medium",
    risk: "low",
  },
  {
    name: "Legacy Platform",
    badge: { text: "⚠️ RISK", color: "bg-[#DC2626]/20 text-[#DC2626]" },
    revenue: 8000,
    margin: 18,
    quantity: 12,
    trend: { direction: "down", value: 34, data: [35, 32, 28, 25, 22, 20, 18] },
    growth: "low",
    risk: "high",
  },
]

function Sparkline({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(...data)
  const min = Math.min(...data)
  const range = max - min || 1

  const points = data
    .map((value, index) => {
      const x = (index / (data.length - 1)) * 60
      const y = 24 - ((value - min) / range) * 24
      return `${x},${y}`
    })
    .join(" ")

  return (
    <svg width="60" height="24" className="inline-block">
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

interface ProductTableProps {
  searchQuery: string
}

export function ProductTable({ searchQuery }: ProductTableProps) {
  const filteredProducts = products.filter((product) => {
    if (!searchQuery) return true
    const query = searchQuery.toLowerCase()
    return product.name.toLowerCase().includes(query)
  })

  return (
    <div className="bg-gradient-to-br from-[#1E2A44]/70 to-[#0D0D0D]/90 border border-[#D4AF37]/30 rounded-xl overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="border-b border-[#D4AF37]/20">
            <th className="text-left text-xs font-medium text-[#C0C0C0] uppercase tracking-wider p-4">Product</th>
            <th className="text-right text-xs font-medium text-[#C0C0C0] uppercase tracking-wider p-4">Revenue</th>
            <th className="text-right text-xs font-medium text-[#C0C0C0] uppercase tracking-wider p-4">Margin</th>
            <th className="text-right text-xs font-medium text-[#C0C0C0] uppercase tracking-wider p-4">Quantity</th>
            <th className="text-right text-xs font-medium text-[#C0C0C0] uppercase tracking-wider p-4">Trend</th>
          </tr>
        </thead>
        <tbody>
          {filteredProducts.length > 0 ? (
            filteredProducts.map((product, index) => {
              const marginColor =
                product.margin >= 40 ? "text-[#10B981]" : product.margin >= 30 ? "text-[#F97316]" : "text-[#DC2626]"

              const trendColor =
                product.trend.direction === "up"
                  ? "#10B981"
                  : product.trend.direction === "down"
                    ? "#DC2626"
                    : "#C0C0C0"

              const TrendIcon =
                product.trend.direction === "up"
                  ? TrendingUp
                  : product.trend.direction === "down"
                    ? TrendingDown
                    : Minus

              return (
                <tr
                  key={index}
                  className="border-b border-[#D4AF37]/10 last:border-0 hover:bg-[#1E2A44]/30 transition-colors"
                >
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-[#F5F5F5]">{product.name}</span>
                      {product.badge && (
                        <span className={`text-xs px-2 py-0.5 rounded ${product.badge.color} font-medium`}>
                          {product.badge.text}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="p-4 text-right text-sm font-medium text-[#F5F5F5]">
                    ${(product.revenue / 1000).toFixed(0)}K
                  </td>
                  <td className="p-4 text-right">
                    <span className={`text-sm font-medium ${marginColor}`}>{product.margin}%</span>
                  </td>
                  <td className="p-4 text-right text-sm text-[#C0C0C0]">{product.quantity} deals</td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Sparkline data={product.trend.data} color={trendColor} />
                      <div className="flex items-center gap-1">
                        <TrendIcon className="w-3 h-3" style={{ color: trendColor }} />
                        <span className="text-xs font-medium" style={{ color: trendColor }}>
                          {product.trend.direction === "up" ? "+" : product.trend.direction === "down" ? "-" : ""}
                          {product.trend.value}%
                        </span>
                      </div>
                    </div>
                  </td>
                </tr>
              )
            })
          ) : (
            <tr>
              <td colSpan={5} className="p-8 text-center text-[#8B8B8B]">
                No products match your search
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
