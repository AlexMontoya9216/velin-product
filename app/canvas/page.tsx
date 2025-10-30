import { Sidebar } from "@/components/sidebar"
import { CanvasView } from "@/components/canvas-view"

export default function CanvasPage() {
  return (
    <div className="flex min-h-screen bg-[#0D0D0D]">
      <Sidebar />
      <main className="flex-1 ml-60 p-6 lg:p-8 xl:p-10">
        <CanvasView />
      </main>
    </div>
  )
}
