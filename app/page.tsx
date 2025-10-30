import { Sidebar } from "@/components/sidebar"
import { EnhancedHeroMetrics } from "@/components/enhanced-hero-metrics"
import { EnhancedWorkspaceControls } from "@/components/enhanced-workspace-controls"
import { InitiativeList } from "@/components/initiative-list"
import { InitiativesProvider } from "@/lib/contexts/initiatives-context"

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen bg-[#0D0D0D]">
      <Sidebar />
      <main className="flex-1 ml-60 p-6 lg:p-8 xl:p-10">
        <InitiativesProvider>
          <div className="max-w-[1600px] mx-auto space-y-8">
            {/* Enhanced Hero Metrics */}
            <EnhancedHeroMetrics variant="concept2" />
            
            {/* Initiative Management */}
            <InitiativeList />
          </div>
        </InitiativesProvider>
      </main>
    </div>
  )
}
