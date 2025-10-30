"use client"

import { Sidebar } from "@/components/sidebar"
import { InitiativeList } from "@/components/initiative-list"
import { InitiativesProvider } from "@/lib/contexts/initiatives-context"

export default function InitiativesPage() {
  return (
    <div className="min-h-screen bg-[#0D0D0D]">
      <Sidebar />
      <main className="ml-60 p-6 lg:p-8">
        <div className="max-w-[1600px] mx-auto">
          <InitiativesProvider>
            <InitiativeList />
          </InitiativesProvider>
        </div>
      </main>
    </div>
  )
}