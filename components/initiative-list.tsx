// Initiative list component with cards and management

"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { InitiativeForm } from "@/components/initiative-form"
import { ProjectManagement } from "@/components/project-management"
import { Plus, Target, Pencil, Trash2, AlertCircle, Calendar, DollarSign, TrendingUp } from "lucide-react"
import Link from "next/link"
import { 
  Initiative, 
  InitiativeFormData,
  calculateBudgetAllocation,
  calculateProgress,
  MAX_INITIATIVES
} from "@/lib/types/initiative"
import { useInitiatives } from "@/lib/contexts/initiatives-context"

interface InitiativeListProps {
  className?: string
}

export function InitiativeList({ className }: InitiativeListProps) {
  const { 
    initiatives, 
    addInitiative, 
    updateInitiative, 
    deleteInitiative, 
    setSelectedInitiativeId,
    canAddInitiative,
    isLoading,
    error 
  } = useInitiatives()

  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingInitiative, setEditingInitiative] = useState<Initiative | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Handle form submission
  const handleFormSubmit = async (formData: InitiativeFormData) => {
    setIsSubmitting(true)
    
    try {
      let result
      if (editingInitiative) {
        result = await updateInitiative(editingInitiative.id, formData)
      } else {
        result = await addInitiative(formData)
      }
      
      if (result.success) {
        setShowCreateForm(false)
        setEditingInitiative(null)
      }
      
      return result
    } finally {
      setIsSubmitting(false)
    }
  }

  // Handle edit initiative
  const handleEditInitiative = (initiative: Initiative) => {
    setEditingInitiative(initiative)
    setShowCreateForm(true)
  }

  // Handle delete initiative
  const handleDeleteInitiative = async (initiative: Initiative) => {
    if (confirm(`Are you sure you want to delete "${initiative.name}"? This action cannot be undone.`)) {
      await deleteInitiative(initiative.id)
    }
  }

  // Handle close form
  const handleCloseForm = () => {
    setShowCreateForm(false)
    setEditingInitiative(null)
  }

  // Handle open canvas
  const handleOpenCanvas = (initiativeId: string) => {
    setSelectedInitiativeId(initiativeId)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin h-8 w-8 border-2 border-[#D4AF37] border-t-transparent rounded-full" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
        <div className="flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
          <p className="text-red-400">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className={className}>
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-[#F5F5F5] mb-2">Initiatives</h1>
          <p className="text-sm lg:text-base text-[#C0C0C0]">
            Manage your strategic initiatives and track progress
            <span className="ml-2 text-[#D4AF37]">
              ({initiatives.length}/{MAX_INITIATIVES})
            </span>
          </p>
        </div>
        <Button
          onClick={() => setShowCreateForm(true)}
          disabled={!canAddInitiative()}
          className="bg-[#D4AF37] hover:bg-[#C19B2B] text-[#0D0D0D] font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus className="w-4 h-4 mr-2" />
          <span className="hidden lg:inline">Create Initiative</span>
          <span className="lg:hidden">Create</span>
        </Button>
      </div>

      {/* Max initiatives warning */}
      {!canAddInitiative() && (
        <div className="mb-6 bg-[#D4AF37]/10 border border-[#D4AF37]/30 rounded-lg p-4">
          <p className="text-[#D4AF37] text-sm">
            Maximum of {MAX_INITIATIVES} initiatives reached. Delete an existing initiative to create a new one.
          </p>
        </div>
      )}

      {/* Initiative List */}
      {initiatives.length === 0 ? (
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg p-12 text-center">
          <Target className="w-16 h-16 text-[#D4AF37] mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-[#F5F5F5] mb-2">No Initiatives Yet</h2>
          <p className="text-[#C0C0C0] max-w-md mx-auto mb-6">
            Create your first initiative to start tracking strategic goals and managing budgets.
          </p>
          <Button
            onClick={() => setShowCreateForm(true)}
            className="bg-[#D4AF37] hover:bg-[#C19B2B] text-[#0D0D0D] font-medium"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Your First Initiative
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 lg:gap-6">
          {initiatives.map((initiative) => (
            <InitiativeCard
              key={initiative.id}
              initiative={initiative}
              onEdit={() => handleEditInitiative(initiative)}
              onDelete={() => handleDeleteInitiative(initiative)}
              onOpenCanvas={() => handleOpenCanvas(initiative.id)}
            />
          ))}
        </div>
      )}

      {/* Initiative Form Modal */}
      <InitiativeForm
        isOpen={showCreateForm}
        onClose={handleCloseForm}
        onSubmit={handleFormSubmit}
        editingInitiative={editingInitiative}
        isSubmitting={isSubmitting}
      />
    </div>
  )
}

// Individual Initiative Card Component
interface InitiativeCardProps {
  initiative: Initiative
  onEdit: () => void
  onDelete: () => void
  onOpenCanvas: () => void
}

function InitiativeCard({ initiative, onEdit, onDelete, onOpenCanvas }: InitiativeCardProps) {
  const budgetInfo = calculateBudgetAllocation(initiative)
  const progressInfo = calculateProgress(initiative)

  return (
    <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg p-4 lg:p-6 hover:border-[#D4AF37]/30 transition-colors">
      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start justify-between mb-4 gap-4">
        <div>
          <h3 className="text-lg lg:text-xl font-semibold text-[#F5F5F5] mb-1">{initiative.name}</h3>
          <span className="inline-block px-3 py-1 bg-[#D4AF37]/10 text-[#D4AF37] text-sm rounded-full">
            {initiative.status}
          </span>
        </div>
        <div className="flex items-start gap-4 w-full lg:w-auto">
          <div className="text-left lg:text-right flex-1 lg:flex-none">
            <div className="text-sm text-[#C0C0C0] mb-1">Budget</div>
            <div className="text-xl lg:text-2xl font-bold text-[#D4AF37]">
              ${initiative.budget.toLocaleString()}
            </div>
            <div className="text-xs text-[#8B8B8B] mt-1">
              ${budgetInfo.remaining.toLocaleString()} remaining
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={onEdit}
              className="p-2 hover:bg-[#2A2A2A] rounded-lg transition-colors"
              title="Edit initiative"
            >
              <Pencil className="w-4 h-4 text-[#C0C0C0] hover:text-[#D4AF37]" />
            </button>
            <button
              onClick={onDelete}
              className="p-2 hover:bg-[#2A2A2A] rounded-lg transition-colors"
              title="Delete initiative"
            >
              <Trash2 className="w-4 h-4 text-[#C0C0C0] hover:text-red-500" />
            </button>
          </div>
        </div>
      </div>

      {/* Budget Progress */}
      {budgetInfo.totalAllocated > 0 && (
        <div className="mb-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-[#C0C0C0]">Budget Allocation</span>
            <span
              className={
                budgetInfo.isOverBudget
                  ? "text-red-400"
                  : budgetInfo.percentageAllocated > 90
                    ? "text-amber-400"
                    : "text-[#D4AF37]"
              }
            >
              {budgetInfo.percentageAllocated.toFixed(0)}%
            </span>
          </div>
          <div className="h-2 bg-[#2A2A2A] rounded-full overflow-hidden">
            <div
              className={`h-full transition-all ${
                budgetInfo.isOverBudget
                  ? "bg-red-500"
                  : budgetInfo.percentageAllocated > 90
                    ? "bg-amber-500"
                    : "bg-[#D4AF37]"
              }`}
              style={{ width: `${Math.min(100, budgetInfo.percentageAllocated)}%` }}
            />
          </div>
          {budgetInfo.isOverBudget && (
            <p className="mt-2 text-sm text-red-400 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              Budget exceeded by ${(budgetInfo.totalAllocated - initiative.budget).toLocaleString()}
            </p>
          )}
        </div>
      )}

      {/* Time Progress */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="text-[#C0C0C0]">Time Progress</span>
          <span className={progressInfo.isOverdue ? "text-red-400" : "text-[#D4AF37]"}>
            {progressInfo.remainingDays} days remaining
          </span>
        </div>
        <div className="h-2 bg-[#2A2A2A] rounded-full overflow-hidden">
          <div
            className={`h-full transition-all ${progressInfo.isOverdue ? "bg-red-500" : "bg-[#D4AF37]"}`}
            style={{ width: `${Math.min(100, progressInfo.percentageComplete)}%` }}
          />
        </div>
      </div>

      {/* Initiative Details */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-[#2A2A2A]">
        <div>
          <div className="text-sm text-[#C0C0C0] mb-1">Goal</div>
          <div className="text-[#F5F5F5] font-medium">{initiative.goal.variable}</div>
          <div className="text-sm text-[#D4AF37]">Target: {initiative.goal.target.toLocaleString()}</div>
        </div>
        <div>
          <div className="text-sm text-[#C0C0C0] mb-1">Expected ROI</div>
          <div className="text-[#F5F5F5] font-medium">{initiative.expectedROI}%</div>
        </div>
        <div>
          <div className="text-sm text-[#C0C0C0] mb-1">Start Date</div>
          <div className="text-[#F5F5F5] font-medium">
            {new Date(initiative.startDate).toLocaleDateString()}
          </div>
        </div>
        <div>
          <div className="text-sm text-[#C0C0C0] mb-1">Target Date</div>
          <div className="text-[#F5F5F5] font-medium">
            {new Date(initiative.targetDate).toLocaleDateString()}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-4 pt-4 border-t border-[#2A2A2A]">
        <Link href="/canvas" onClick={onOpenCanvas}>
          <Button className="bg-[#1E2A44] hover:bg-[#2A3A54] text-[#D4AF37] border border-[#D4AF37]/30">
            <Target className="w-4 h-4 mr-2" />
            Open in Canvas
          </Button>
        </Link>
      </div>

      {/* Projects Section */}
      <div className="mt-6 pt-6 border-t border-[#2A2A2A]">
        <ProjectManagement initiative={initiative} />
      </div>
    </div>
  )
}