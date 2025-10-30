function Sparkline({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(...data)
  const min = Math.min(...data)
  const range = max - min || 1

  const points = data
    .map((value, index) => {
      const x = (index / (data.length - 1)) * 100
      const y = 100 - ((value - min) / range) * 100
      return `${x},${y}`
    })
    .join(" ")

  return (
    <svg width="100%" height="40" className="mt-4" preserveAspectRatio="none">
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

interface ProductCardProps {
  product: {
    name: string
    badge: { text: string; color: string } | null
    revenue: number
    margin: number
    quantity: number
    avgDeal: number
    trend: { direction: "up" | "down" | "flat"; data: number[] }
  }
}

export function ProductCard({ product }: ProductCardProps) {
  const marginColor =
    product.margin >= 40 ? "text-[#10B981]" : product.margin >= 30 ? "text-[#F97316]" : "text-[#DC2626]"

  const trendColor =
    product.trend.direction === "up" ? "#10B981" : product.trend.direction === "down" ? "#DC2626" : "#C0C0C0"

  return (
    <div className="bg-gradient-to-br from-[#1E2A44]/70 to-[#0D0D0D]/90 border border-[#D4AF37]/30 rounded-xl p-6 shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-250">
      <div className="flex items-start justify-between mb-4">
        <h3 className="text-base font-semibold text-[#F5F5F5]">{product.name}</h3>
        {product.badge && (
          <span className={`text-xs px-2 py-1 rounded ${product.badge.color} font-medium`}>{product.badge.text}</span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 mb-2">
        <div>
          <div className="text-xs text-[#C0C0C0] uppercase tracking-wider mb-1">Revenue</div>
          <div className="text-xl font-bold text-[#F5F5F5]">${(product.revenue / 1000).toFixed(0)}K</div>
        </div>
        <div>
          <div className="text-xs text-[#C0C0C0] uppercase tracking-wider mb-1">Margin</div>
          <div className={`text-xl font-bold ${marginColor}`}>{product.margin}%</div>
        </div>
        <div>
          <div className="text-xs text-[#C0C0C0] uppercase tracking-wider mb-1">Quantity</div>
          <div className="text-xl font-bold text-[#F5F5F5]">{product.quantity}</div>
        </div>
        <div>
          <div className="text-xs text-[#C0C0C0] uppercase tracking-wider mb-1">Avg Deal</div>
          <div className="text-xl font-bold text-[#F5F5F5]">${product.avgDeal.toLocaleString()}</div>
        </div>
      </div>

      <Sparkline data={product.trend.data} color={trendColor} />
    </div>
  )
}
