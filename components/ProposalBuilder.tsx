"use client"

import { useState } from "react"
import { ArrowLeft, Eye, Share2 } from "lucide-react"

interface ProposalBuilderProps {
  onBack: () => void
}

export default function ProposalBuilder({ onBack }: ProposalBuilderProps) {
  const [selectedScenario, setSelectedScenario] = useState<string | null>(null)

  const scenarios = [
    {
      id: "conservative",
      name: "Conservative",
      icon: "🟢",
      investment: 30000,
      winProbability: 35,
      expectedRevenue: 63000,
      profit: 33000,
      roi: 2.1,
      payback: 4,
      risk: "LOW",
      riskColor: "text-[#10B981]",
      borderColor: "border-[#10B981]",
    },
    {
      id: "balanced",
      name: "Balanced",
      icon: "🟡",
      investment: 50000,
      winProbability: 30,
      expectedRevenue: 105000,
      profit: 55000,
      roi: 2.1,
      payback: 6,
      risk: "MEDIUM",
      riskColor: "text-[#F59E0B]",
      borderColor: "border-[#F59E0B]",
    },
    {
      id: "aggressive",
      name: "Aggressive",
      icon: "🔴",
      investment: 100000,
      winProbability: 25,
      expectedRevenue: 210000,
      profit: 110000,
      roi: 2.1,
      payback: 10,
      risk: "HIGH",
      riskColor: "text-[#DC2626]",
      borderColor: "border-[#DC2626]",
    },
  ]

  return (
    <div className="space-y-6">
      {/* Top Bar - matching CanvasView style */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#D4AF37]">Investment Scenarios Builder</h1>
          <p className="text-sm text-[#C0C0C0] mt-1">
            Compare three investment approaches tailored to your prospect's profile
          </p>
        </div>
        <button
          onClick={onBack}
          className="flex items-center gap-2 bg-[#0D0D0D] text-[#F5F5F5] px-4 py-2 rounded-lg font-medium text-sm hover:bg-[#1E2A44] transition-colors border border-[#D4AF37]/30"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Canvas
        </button>
      </div>

      <div className="flex gap-6">
        {/* Left Sidebar - Current Metrics - matching CanvasView sidebar style */}
        <aside className="w-[260px] bg-gradient-to-b from-[#1E2A44] to-[#0D0D0D] border border-[#D4AF37]/30 rounded-lg overflow-hidden flex-shrink-0">
          <div className="p-4 space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto custom-scrollbar">
            <h3 className="text-xs font-bold text-[#C0C0C0] uppercase tracking-wider mb-3">Current Metrics</h3>
            <div className="bg-[#0D0D0D]/50 border-l-[3px] border-[#D4AF37] rounded-md p-3">
              <div className="text-[10px] uppercase text-[#C0C0C0] mb-1">Win Rate</div>
              <div className="text-2xl font-bold text-[#D4AF37]">28%</div>
            </div>
            <div className="bg-[#0D0D0D]/50 border-l-[3px] border-[#D4AF37] rounded-md p-3">
              <div className="text-[10px] uppercase text-[#C0C0C0] mb-1">Avg Deal Size</div>
              <div className="text-2xl font-bold text-[#D4AF37]">$350K</div>
            </div>
            <div className="bg-[#0D0D0D]/50 border-l-[3px] border-[#D4AF37] rounded-md p-3">
              <div className="text-[10px] uppercase text-[#C0C0C0] mb-1">Sales Cycle</div>
              <div className="text-2xl font-bold text-[#D4AF37]">4.2 mo</div>
            </div>
            <div className="bg-[#0D0D0D]/50 border-l-[3px] border-[#D4AF37] rounded-md p-3">
              <div className="text-[10px] uppercase text-[#C0C0C0] mb-2">Prospect Context</div>
              <div className="space-y-1 text-xs text-[#F5F5F5]">
                <div>• FinTech</div>
                <div>• 500-1000 employees</div>
                <div>• $50-150K budget</div>
              </div>
            </div>
          </div>
        </aside>

        {/* Right Canvas Area - matching CanvasView structure */}
        <div className="flex-1 flex flex-col min-h-[calc(100vh-200px)]">
          <div className="flex-1 overflow-y-auto space-y-6 bg-[#0D0D0D]/50 border border-[#D4AF37]/30 rounded-lg p-6">
            {/* Scenario Cards Grid */}
            <div className="grid grid-cols-3 gap-4">
              {scenarios.map((scenario) => (
                <div
                  key={scenario.id}
                  className={`bg-gradient-to-br from-[#1E2A44] to-[#0D0D0D] border-2 ${
                    selectedScenario === scenario.id ? scenario.borderColor : "border-[#D4AF37]/30"
                  } rounded-lg p-5 hover:-translate-y-1 hover:shadow-xl transition-all duration-250 cursor-pointer`}
                  onClick={() => setSelectedScenario(scenario.id)}
                >
                  {/* Header */}
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-2xl">{scenario.icon}</span>
                    <h3 className="text-lg font-bold text-[#F5F5F5]">{scenario.name}</h3>
                  </div>

                  {/* Metrics */}
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-[#C0C0C0]">Investment</span>
                      <span className="text-sm font-bold text-[#F5F5F5]">${scenario.investment.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-[#C0C0C0]">Win Probability</span>
                      <span className="text-sm font-bold text-[#F5F5F5]">{scenario.winProbability}%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-[#C0C0C0]">Expected Revenue</span>
                      <span className="text-sm font-bold text-[#F5F5F5]">
                        ${scenario.expectedRevenue.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-[#C0C0C0]">ROI Multiple</span>
                      <span className="text-sm font-bold text-[#F5F5F5]">{scenario.roi}x</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-[#C0C0C0]">Payback Period</span>
                      <span className="text-sm font-bold text-[#F5F5F5]">{scenario.payback} months</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-[#C0C0C0]">Risk Level</span>
                      <span className={`text-sm font-bold ${scenario.riskColor}`}>{scenario.risk}</span>
                    </div>
                  </div>

                  {/* Expected Profit Highlight */}
                  <div className="bg-[#D4AF37]/20 border border-[#D4AF37] rounded-lg p-3 mb-3">
                    <div className="text-[10px] uppercase text-[#D4AF37] mb-1 text-center">Expected Profit</div>
                    <div className="text-2xl font-bold text-[#D4AF37] text-center">
                      ${scenario.profit.toLocaleString()}
                    </div>
                  </div>

                  {/* Select Button */}
                  <button
                    className={`w-full py-2 rounded-lg font-medium text-sm transition-all ${
                      selectedScenario === scenario.id
                        ? "bg-[#D4AF37] text-[#0D0D0D]"
                        : "bg-[#0D0D0D] text-[#F5F5F5] hover:bg-[#D4AF37]/20 border border-[#D4AF37]/30"
                    }`}
                  >
                    {selectedScenario === scenario.id ? "Selected ✓" : "Select This Scenario"}
                  </button>
                </div>
              ))}
            </div>

            {/* Comparison Table */}
            <div className="bg-gradient-to-br from-[#1E2A44] to-[#0D0D0D] border border-[#D4AF37]/30 rounded-lg overflow-hidden">
              <div className="p-5">
                <h3 className="text-lg font-bold text-[#D4AF37] mb-4">Side-by-Side Comparison</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-[#D4AF37]/30">
                        <th className="text-left text-xs font-bold text-[#C0C0C0] uppercase tracking-wider py-3 px-4">
                          Metric
                        </th>
                        {scenarios.map((scenario) => (
                          <th
                            key={scenario.id}
                            className="text-center text-xs font-bold text-[#C0C0C0] uppercase tracking-wider py-3 px-4"
                          >
                            {scenario.name}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-[#D4AF37]/10">
                        <td className="text-sm text-[#F5F5F5] py-3 px-4">Investment</td>
                        {scenarios.map((scenario) => (
                          <td key={scenario.id} className="text-sm text-center text-[#F5F5F5] py-3 px-4">
                            ${scenario.investment.toLocaleString()}
                          </td>
                        ))}
                      </tr>
                      <tr className="border-b border-[#D4AF37]/10 bg-[#D4AF37]/5">
                        <td className="text-sm text-[#F5F5F5] py-3 px-4">Expected Profit</td>
                        {scenarios.map((scenario) => (
                          <td key={scenario.id} className="text-sm text-center font-bold text-[#D4AF37] py-3 px-4">
                            ${scenario.profit.toLocaleString()}
                          </td>
                        ))}
                      </tr>
                      <tr className="border-b border-[#D4AF37]/10">
                        <td className="text-sm text-[#F5F5F5] py-3 px-4">ROI Multiple</td>
                        {scenarios.map((scenario) => (
                          <td key={scenario.id} className="text-sm text-center text-[#F5F5F5] py-3 px-4">
                            {scenario.roi}x
                          </td>
                        ))}
                      </tr>
                      <tr className="border-b border-[#D4AF37]/10">
                        <td className="text-sm text-[#F5F5F5] py-3 px-4">Win Probability</td>
                        {scenarios.map((scenario) => (
                          <td key={scenario.id} className="text-sm text-center text-[#F5F5F5] py-3 px-4">
                            {scenario.winProbability}%
                          </td>
                        ))}
                      </tr>
                      <tr className="border-b border-[#D4AF37]/10">
                        <td className="text-sm text-[#F5F5F5] py-3 px-4">Payback Period</td>
                        {scenarios.map((scenario) => (
                          <td key={scenario.id} className="text-sm text-center text-[#F5F5F5] py-3 px-4">
                            {scenario.payback} months
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="text-sm text-[#F5F5F5] py-3 px-4">Risk Level</td>
                        {scenarios.map((scenario) => (
                          <td key={scenario.id} className="text-sm text-center py-3 px-4">
                            <span className={`font-bold ${scenario.riskColor}`}>{scenario.risk}</span>
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Recommendation Box */}
            <div className="bg-gradient-to-br from-[#1E2A44] to-[#0D0D0D] border-2 border-[#D4AF37] rounded-lg p-5">
              <div className="flex items-start gap-4">
                <div className="text-3xl">💡</div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-[#D4AF37] mb-2">Recommended: Balanced Approach</h3>
                  <p className="text-sm text-[#F5F5F5] leading-relaxed">
                    Based on your prospect's profile (FinTech, 500-1000 employees, $50-150K budget), the{" "}
                    <span className="font-bold text-[#D4AF37]">Balanced scenario</span> offers the optimal mix of
                    investment, risk, and return. It aligns with their budget constraints while maintaining a healthy
                    30% win probability and delivering strong ROI.
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-center gap-4">
              <button className="flex items-center gap-2 bg-[#3B82F6] text-[#F5F5F5] px-6 py-3 rounded-lg font-medium text-sm hover:bg-[#3B82F6]/90 transition-colors">
                <Eye className="w-5 h-5" />
                Preview Proposal
              </button>
              <button className="flex items-center gap-2 bg-[#D4AF37] text-[#0D0D0D] px-6 py-3 rounded-lg font-medium text-sm hover:bg-[#D4AF37]/90 transition-colors">
                <Share2 className="w-5 h-5" />
                Share with Prospect
              </button>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #0d0d0d;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #d4af37;
          border-radius: 3px;
        }
      `}</style>
    </div>
  )
}
