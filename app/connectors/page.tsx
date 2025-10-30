"use client"

import type React from "react"

import { Sidebar } from "@/components/sidebar"
import { useState } from "react"
import { Plus, Check, X, Settings, RefreshCw, AlertCircle, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"

interface Connector {
  id: string
  name: string
  description: string
  category: "CRM" | "Analytics" | "Marketing" | "Finance" | "Other"
  icon: string
  status: "connected" | "disconnected" | "error"
  lastSync?: string
  variables?: string[]
}

const availableConnectors: Connector[] = [
  {
    id: "salesforce",
    name: "Salesforce",
    description: "Sync deals, leads, and revenue data from Salesforce CRM",
    category: "CRM",
    icon: "☁️",
    status: "disconnected",
    variables: ["Revenue", "Deals Closed", "Leads Qualified", "Win Rate"],
  },
  {
    id: "hubspot",
    name: "HubSpot",
    description: "Connect your HubSpot CRM for marketing and sales data",
    category: "CRM",
    icon: "🟠",
    status: "disconnected",
    variables: ["Leads Qualified", "Deals Closed", "MRR", "CAC"],
  },
  {
    id: "google-analytics",
    name: "Google Analytics",
    description: "Track website traffic and conversion metrics",
    category: "Analytics",
    icon: "📊",
    status: "disconnected",
    variables: ["Win Rate", "Leads Qualified"],
  },
  {
    id: "stripe",
    name: "Stripe",
    description: "Pull revenue, MRR, and customer data from Stripe",
    category: "Finance",
    icon: "💳",
    status: "disconnected",
    variables: ["Revenue", "MRR", "ARR", "Average Deal Amount"],
  },
  {
    id: "google-ads",
    name: "Google Ads",
    description: "Import ad spend and conversion data",
    category: "Marketing",
    icon: "🎯",
    status: "disconnected",
    variables: ["Budget Spent", "CAC", "Leads Qualified"],
  },
  {
    id: "facebook-ads",
    name: "Facebook Ads",
    description: "Connect Facebook Ads for campaign performance",
    category: "Marketing",
    icon: "📘",
    status: "disconnected",
    variables: ["Budget Spent", "CAC", "Leads Qualified"],
  },
  {
    id: "quickbooks",
    name: "QuickBooks",
    description: "Sync financial data and expenses",
    category: "Finance",
    icon: "💰",
    status: "disconnected",
    variables: ["Revenue", "Budget Spent", "Margin"],
  },
  {
    id: "pipedrive",
    name: "Pipedrive",
    description: "Connect Pipedrive CRM for sales pipeline data",
    category: "CRM",
    icon: "🔵",
    status: "disconnected",
    variables: ["Deals Closed", "Win Rate", "Revenue"],
  },
]

export default function ConnectorsPage() {
  const [connectors, setConnectors] = useState<Connector[]>(availableConnectors)
  const [selectedConnector, setSelectedConnector] = useState<Connector | null>(null)
  const [showConfigModal, setShowConfigModal] = useState(false)
  const [configForm, setConfigForm] = useState({
    apiKey: "",
    apiSecret: "",
    accountId: "",
  })
  const [selectedCategory, setSelectedCategory] = useState<string>("All")

  const categories = ["All", "CRM", "Analytics", "Marketing", "Finance", "Other"]

  const filteredConnectors =
    selectedCategory === "All" ? connectors : connectors.filter((c) => c.category === selectedCategory)

  const connectedCount = connectors.filter((c) => c.status === "connected").length

  const handleConnect = (connector: Connector) => {
    setSelectedConnector(connector)
    setShowConfigModal(true)
  }

  const handleDisconnect = (connectorId: string) => {
    if (confirm("Are you sure you want to disconnect this connector?")) {
      setConnectors(
        connectors.map((c) =>
          c.id === connectorId ? { ...c, status: "disconnected" as const, lastSync: undefined } : c,
        ),
      )
    }
  }

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedConnector) return

    // Simulate connection
    setConnectors(
      connectors.map((c) =>
        c.id === selectedConnector.id ? { ...c, status: "connected" as const, lastSync: new Date().toISOString() } : c,
      ),
    )

    setShowConfigModal(false)
    setSelectedConnector(null)
    setConfigForm({
      apiKey: "",
      apiSecret: "",
      accountId: "",
    })
  }

  const handleSync = (connectorId: string) => {
    setConnectors(
      connectors.map((c) =>
        c.id === connectorId && c.status === "connected" ? { ...c, lastSync: new Date().toISOString() } : c,
      ),
    )
  }

  return (
    <div className="min-h-screen bg-[#0D0D0D]">
      <Sidebar />
      <main className="ml-60 p-6 lg:p-8">
        <div className="max-w-[1600px] mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl lg:text-3xl font-bold text-[#F5F5F5] mb-2">Connectors</h1>
            <p className="text-sm lg:text-base text-[#C0C0C0]">
              Connect external data sources to automatically sync variables in your Canvas
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
            <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg p-4 lg:p-6">
              <div className="text-sm text-[#C0C0C0] mb-1">Connected</div>
              <div className="text-2xl lg:text-3xl font-bold text-[#10B981]">{connectedCount}</div>
            </div>
            <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg p-4 lg:p-6">
              <div className="text-sm text-[#C0C0C0] mb-1">Available</div>
              <div className="text-2xl lg:text-3xl font-bold text-[#D4AF37]">{connectors.length}</div>
            </div>
            <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg p-4 lg:p-6">
              <div className="text-sm text-[#C0C0C0] mb-1">Last Sync</div>
              <div className="text-base lg:text-lg font-bold text-[#F5F5F5]">
                {connectedCount > 0 ? "Just now" : "No syncs yet"}
              </div>
            </div>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2 mb-6">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-3 lg:px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedCategory === category
                    ? "bg-[#D4AF37] text-[#0D0D0D]"
                    : "bg-[#1A1A1A] text-[#C0C0C0] hover:bg-[#2A2A2A]"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Connectors Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
            {filteredConnectors.map((connector) => (
              <div
                key={connector.id}
                className={`bg-[#1A1A1A] border rounded-lg p-4 lg:p-6 transition-all ${
                  connector.status === "connected"
                    ? "border-[#10B981]/50"
                    : connector.status === "error"
                      ? "border-red-500/50"
                      : "border-[#2A2A2A] hover:border-[#D4AF37]/30"
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="text-3xl lg:text-4xl">{connector.icon}</div>
                    <div>
                      <h3 className="text-base lg:text-lg font-semibold text-[#F5F5F5]">{connector.name}</h3>
                      <span className="text-xs text-[#C0C0C0] bg-[#2A2A2A] px-2 py-0.5 rounded">
                        {connector.category}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {connector.status === "connected" ? (
                      <div className="flex items-center gap-1 text-[#10B981] text-xs font-medium">
                        <Check className="w-4 h-4" />
                        <span className="hidden lg:inline">Connected</span>
                      </div>
                    ) : connector.status === "error" ? (
                      <div className="flex items-center gap-1 text-red-400 text-xs font-medium">
                        <AlertCircle className="w-4 h-4" />
                        <span className="hidden lg:inline">Error</span>
                      </div>
                    ) : (
                      <div className="text-xs text-[#8B8B8B] hidden lg:block">Not connected</div>
                    )}
                  </div>
                </div>

                <p className="text-sm text-[#C0C0C0] mb-4">{connector.description}</p>

                {connector.variables && connector.variables.length > 0 && (
                  <div className="mb-4">
                    <div className="text-xs text-[#8B8B8B] mb-2">Syncs to:</div>
                    <div className="flex flex-wrap gap-2">
                      {connector.variables.map((variable) => (
                        <span
                          key={variable}
                          className="text-xs bg-[#D4AF37]/10 text-[#D4AF37] px-2 py-1 rounded border border-[#D4AF37]/30"
                        >
                          {variable}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {connector.status === "connected" && connector.lastSync && (
                  <div className="text-xs text-[#8B8B8B] mb-4">
                    Last synced: {new Date(connector.lastSync).toLocaleString()}
                  </div>
                )}

                <div className="flex gap-2">
                  {connector.status === "connected" ? (
                    <>
                      <button
                        onClick={() => handleSync(connector.id)}
                        className="flex-1 bg-[#1E2A44] hover:bg-[#2A3A54] text-[#D4AF37] border border-[#D4AF37]/30 px-3 lg:px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                      >
                        <RefreshCw className="w-4 h-4" />
                        <span className="hidden lg:inline">Sync Now</span>
                      </button>
                      <button
                        onClick={() => handleConnect(connector)}
                        className="bg-[#2A2A2A] hover:bg-[#3A3A3A] text-[#F5F5F5] px-3 lg:px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                      >
                        <Settings className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDisconnect(connector.id)}
                        className="bg-[#2A2A2A] hover:bg-red-500/20 text-[#DC2626] px-3 lg:px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => handleConnect(connector)}
                      className="flex-1 bg-[#D4AF37] hover:bg-[#C19B2B] text-[#0D0D0D] px-3 lg:px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Connect
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Info Box */}
          <div className="mt-8 bg-[#1E2A44]/30 border border-[#D4AF37]/30 rounded-lg p-4 lg:p-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#D4AF37] flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-[#F5F5F5] mb-2">How Connectors Work</h3>
                <p className="text-sm text-[#C0C0C0] mb-3">
                  Connectors automatically sync data from external platforms to your Canvas variables. Once connected,
                  your variables will update in real-time based on the latest data from your connected sources.
                </p>
                <ul className="text-sm text-[#C0C0C0] space-y-1 list-disc list-inside">
                  <li>Data syncs every 15 minutes automatically</li>
                  <li>Manual sync available anytime</li>
                  <li>Multiple connectors can update the same variable</li>
                  <li>Historical data is preserved for analysis</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Configuration Modal */}
      {showConfigModal && selectedConnector && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg p-4 lg:p-6 max-w-md lg:max-w-lg w-full">
            <div className="flex items-center gap-3 mb-4 lg:mb-6">
              <div className="text-2xl lg:text-3xl">{selectedConnector.icon}</div>
              <div>
                <h2 className="text-lg lg:text-xl font-bold text-[#F5F5F5]">Configure {selectedConnector.name}</h2>
                <p className="text-sm text-[#C0C0C0]">{selectedConnector.description}</p>
              </div>
            </div>

            <form onSubmit={handleSaveConfig} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#C0C0C0] mb-2">
                  API Key
                  <span className="text-[#D4AF37] ml-1">*</span>
                </label>
                <input
                  type="password"
                  required
                  value={configForm.apiKey}
                  onChange={(e) => setConfigForm({ ...configForm, apiKey: e.target.value })}
                  className="w-full bg-[#0D0D0D] border border-[#2A2A2A] rounded-lg px-4 py-2.5 text-[#F5F5F5] focus:outline-none focus:border-[#D4AF37]"
                  placeholder="Enter your API key"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#C0C0C0] mb-2">API Secret (Optional)</label>
                <input
                  type="password"
                  value={configForm.apiSecret}
                  onChange={(e) => setConfigForm({ ...configForm, apiSecret: e.target.value })}
                  className="w-full bg-[#0D0D0D] border border-[#2A2A2A] rounded-lg px-4 py-2.5 text-[#F5F5F5] focus:outline-none focus:border-[#D4AF37]"
                  placeholder="Enter your API secret"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#C0C0C0] mb-2">Account ID (Optional)</label>
                <input
                  type="text"
                  value={configForm.accountId}
                  onChange={(e) => setConfigForm({ ...configForm, accountId: e.target.value })}
                  className="w-full bg-[#0D0D0D] border border-[#2A2A2A] rounded-lg px-4 py-2.5 text-[#F5F5F5] focus:outline-none focus:border-[#D4AF37]"
                  placeholder="Enter your account ID"
                />
              </div>

              <div className="bg-[#1E2A44]/30 border border-[#D4AF37]/30 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <ExternalLink className="w-4 h-4 text-[#D4AF37] flex-shrink-0 mt-0.5" />
                  <div className="text-xs text-[#C0C0C0]">
                    Need help finding your API credentials?{" "}
                    <a href="#" className="text-[#D4AF37] hover:underline">
                      View {selectedConnector.name} documentation
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="submit" className="flex-1 bg-[#D4AF37] hover:bg-[#C19B2B] text-[#0D0D0D] font-medium">
                  {selectedConnector.status === "connected" ? "Update Connection" : "Connect"}
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    setShowConfigModal(false)
                    setSelectedConnector(null)
                    setConfigForm({ apiKey: "", apiSecret: "", accountId: "" })
                  }}
                  className="flex-1 bg-[#2A2A2A] hover:bg-[#3A3A3A] text-[#F5F5F5]"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
