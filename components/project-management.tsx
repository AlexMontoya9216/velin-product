// Project management component for initiatives

"use client"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { EnhancedInput, EnhancedCheckbox } from "@/components/ui/enhanced-input"
import { Label } from "@/components/ui/label"
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Users, 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  X,
  AlertCircle,
  CheckCircle
} from "lucide-react"
import { 
  Project, 
  TeamMember, 
  Initiative,
  PROJECT_STATUS_OPTIONS 
} from "@/lib/types/initiative"
import { useInitiatives, TEAM_MEMBERS } from "@/lib/contexts/initiatives-context"

interface ProjectManagementProps {
  initiative: Initiative
  className?: string
}

export function ProjectManagement({ initiative, className = "" }: ProjectManagementProps) {
  const { addProject, updateProject, deleteProject } = useInitiatives()
  
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)

  const projects = initiative.projects || []

  // Handle project form submission
  const handleProjectSubmit = async (projectData: Omit<Project, 'id' | 'createdAt'>) => {
    setIsSubmitting(true)
    
    try {
      let result
      if (editingProject) {
        result = await updateProject(initiative.id, editingProject.id, projectData)
      } else {
        result = await addProject(initiative.id, projectData)
      }
      
      if (result.success) {
        setShowCreateForm(false)
        setEditingProject(null)
      }
      
      return result
    } finally {
      setIsSubmitting(false)
    }
  }

  // Handle project deletion
  const handleDeleteProject = async (project: Project) => {
    if (confirm(`Are you sure you want to delete "${project.name}"?`)) {
      await deleteProject(initiative.id, project.id)
    }
  }

  // Handle team assignment
  const handleAssignTeam = (project: Project) => {
    setSelectedProject(project)
    setShowAssignModal(true)
  }

  return (
    <div className={className}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-lg font-semibold text-[#F5F5F5]">
          Projects ({projects.length})
        </h4>
        <Button
          onClick={() => setShowCreateForm(true)}
          className="bg-[#D4AF37] hover:bg-[#C19B2B] text-[#0D0D0D] font-medium"
          size="sm"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Project
        </Button>
      </div>

      {/* Projects List */}
      {projects.length === 0 ? (
        <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg p-8 text-center">
          <div className="text-[#8B8B8B] mb-4">No projects yet</div>
          <Button
            onClick={() => setShowCreateForm(true)}
            className="bg-[#D4AF37] hover:bg-[#C19B2B] text-[#0D0D0D] font-medium"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create First Project
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onEdit={() => {
                setEditingProject(project)
                setShowCreateForm(true)
              }}
              onDelete={() => handleDeleteProject(project)}
              onAssignTeam={() => handleAssignTeam(project)}
            />
          ))}
        </div>
      )}

      {/* Project Form Modal */}
      {showCreateForm && (
        <ProjectForm
          isOpen={showCreateForm}
          onClose={() => {
            setShowCreateForm(false)
            setEditingProject(null)
          }}
          onSubmit={handleProjectSubmit}
          editingProject={editingProject}
          isSubmitting={isSubmitting}
          initiative={initiative}
        />
      )}

      {/* Team Assignment Modal */}
      {showAssignModal && selectedProject && (
        <TeamAssignmentModal
          project={selectedProject}
          onClose={() => {
            setShowAssignModal(false)
            setSelectedProject(null)
          }}
          onSave={async (assignedTo) => {
            const result = await updateProject(initiative.id, selectedProject.id, { assignedTo })
            if (result.success) {
              setShowAssignModal(false)
              setSelectedProject(null)
            }
            return result
          }}
        />
      )}
    </div>
  )
}

// Individual Project Card
interface ProjectCardProps {
  project: Project
  onEdit: () => void
  onDelete: () => void
  onAssignTeam: () => void
}

function ProjectCard({ project, onEdit, onDelete, onAssignTeam }: ProjectCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-500/20 text-green-400'
      case 'Completed': return 'bg-blue-500/20 text-blue-400'
      case 'Paused': return 'bg-amber-500/20 text-amber-400'
      default: return 'bg-gray-500/20 text-gray-400'
    }
  }

  const assignedMembers = TEAM_MEMBERS.filter(member => 
    project.assignedTo?.includes(member.id)
  )

  return (
    <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg p-4 hover:border-[#D4AF37]/30 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h5 className="text-[#F5F5F5] font-medium mb-1">{project.name}</h5>
          <span className={`inline-block px-2 py-1 text-xs rounded ${getStatusColor(project.status)}`}>
            {project.status}
          </span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onEdit}
            className="p-1 hover:bg-[#2A2A2A] rounded transition-colors"
            title="Edit project"
          >
            <Pencil className="w-4 h-4 text-[#C0C0C0]" />
          </button>
          <button
            onClick={onDelete}
            className="p-1 hover:bg-[#2A2A2A] rounded transition-colors"
            title="Delete project"
          >
            <Trash2 className="w-4 h-4 text-[#C0C0C0] hover:text-red-400" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm mb-3">
        <div>
          <div className="text-[#8B8B8B] mb-1">Budget</div>
          <div className="text-[#D4AF37] font-medium">
            ${project.budgetAllocated.toLocaleString()}
          </div>
        </div>
        <div>
          <div className="text-[#8B8B8B] mb-1">Expected ROI</div>
          <div className="text-[#10B981] font-medium">{project.expectedROI}%</div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#8B8B8B]" />
          <span className="text-sm text-[#C0C0C0]">
            {new Date(project.startDate).toLocaleDateString()} - {new Date(project.targetDate).toLocaleDateString()}
          </span>
        </div>
        
        <button
          onClick={onAssignTeam}
          className="flex items-center gap-2 px-2 py-1 hover:bg-[#2A2A2A] rounded transition-colors"
        >
          <div className="flex -space-x-1">
            {assignedMembers.length > 0 ? (
              assignedMembers.slice(0, 3).map((member) => (
                <div
                  key={member.id}
                  className="w-6 h-6 rounded-full bg-[#D4AF37] border border-[#1A1A1A] flex items-center justify-center text-xs font-bold text-[#0D0D0D]"
                  title={member.name}
                >
                  {member.avatar}
                </div>
              ))
            ) : (
              <div className="w-6 h-6 rounded-full bg-[#2A2A2A] border border-[#1A1A1A] flex items-center justify-center">
                <Users className="w-3 h-3 text-[#8B8B8B]" />
              </div>
            )}
            {assignedMembers.length > 3 && (
              <div className="w-6 h-6 rounded-full bg-[#2A2A2A] border border-[#1A1A1A] flex items-center justify-center text-xs text-[#C0C0C0]">
                +{assignedMembers.length - 3}
              </div>
            )}
          </div>
          <Users className="w-3 h-3 text-[#D4AF37]" />
        </button>
      </div>
    </div>
  )
}

// Project Form Component
interface ProjectFormProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (project: Omit<Project, 'id' | 'createdAt'>) => Promise<{ success: boolean; error?: string }>
  editingProject?: Project | null
  isSubmitting: boolean
  initiative: Initiative
}

function ProjectForm({ isOpen, onClose, onSubmit, editingProject, isSubmitting, initiative }: ProjectFormProps) {
  const [formData, setFormData] = useState(() => {
    if (editingProject) {
      return {
        name: editingProject.name,
        budgetAllocated: editingProject.budgetAllocated.toString(),
        expectedROI: editingProject.expectedROI.toString(),
        startDate: editingProject.startDate,
        targetDate: editingProject.targetDate,
        status: editingProject.status,
        goalId: editingProject.goalId,
      }
    }
    return {
      name: "",
      budgetAllocated: "",
      expectedROI: "",
      startDate: "",
      targetDate: "",
      status: "Planning" as const,
      goalId: "",
    }
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Basic validation
    const newErrors: Record<string, string> = {}
    if (!formData.name.trim()) newErrors.name = "Project name is required"
    if (!formData.budgetAllocated || parseFloat(formData.budgetAllocated) <= 0) {
      newErrors.budgetAllocated = "Budget must be greater than 0"
    }
    if (!formData.expectedROI || parseFloat(formData.expectedROI) < 0) {
      newErrors.expectedROI = "Expected ROI must be 0 or greater"
    }
    if (!formData.startDate) newErrors.startDate = "Start date is required"
    if (!formData.targetDate) newErrors.targetDate = "Target date is required"
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    const projectData: Omit<Project, 'id' | 'createdAt'> = {
      initiativeId: initiative.id,
      name: formData.name,
      budgetAllocated: parseFloat(formData.budgetAllocated),
      expectedROI: parseFloat(formData.expectedROI),
      startDate: formData.startDate,
      targetDate: formData.targetDate,
      status: formData.status,
      goalId: formData.goalId,
      assignedTo: editingProject?.assignedTo || [],
    }

    const result = await onSubmit(projectData)
    if (result.success) {
      onClose()
    } else {
      setErrors({ general: result.error || "Failed to save project" })
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-[#F5F5F5]">
            {editingProject ? "Edit Project" : "Create New Project"}
          </h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#2A2A2A] rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-[#C0C0C0]" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {errors.general && (
            <div className="p-3 rounded-md bg-red-500/10 border border-red-500/30">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400" />
                <p className="text-sm text-red-400">{errors.general}</p>
              </div>
            </div>
          )}

          <EnhancedInput
            id="name"
            label="Project Name"
            placeholder="e.g., Marketing Campaign Q1"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            error={errors.name}
            required
            disabled={isSubmitting}
          />

          <div className="grid grid-cols-2 gap-4">
            <EnhancedInput
              id="budgetAllocated"
              type="number"
              label="Budget Allocated"
              placeholder="25000"
              value={formData.budgetAllocated}
              onChange={(e) => setFormData({ ...formData, budgetAllocated: e.target.value })}
              error={errors.budgetAllocated}
              required
              disabled={isSubmitting}
            />

            <EnhancedInput
              id="expectedROI"
              type="number"
              label="Expected ROI (%)"
              placeholder="120"
              value={formData.expectedROI}
              onChange={(e) => setFormData({ ...formData, expectedROI: e.target.value })}
              error={errors.expectedROI}
              required
              disabled={isSubmitting}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <EnhancedInput
              id="startDate"
              type="date"
              label="Start Date"
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              error={errors.startDate}
              required
              disabled={isSubmitting}
            />

            <EnhancedInput
              id="targetDate"
              type="date"
              label="Target Date"
              value={formData.targetDate}
              onChange={(e) => setFormData({ ...formData, targetDate: e.target.value })}
              error={errors.targetDate}
              required
              disabled={isSubmitting}
            />
          </div>

          <div>
            <Label htmlFor="status" className="text-sm font-medium text-[#F5F5F5] mb-2 block">
              Status
            </Label>
            <select
              id="status"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
              disabled={isSubmitting}
              className="w-full bg-[#0D0D0D] border border-[#2A2A2A] rounded-lg px-3 py-2 text-[#F5F5F5] focus:outline-none focus:border-[#D4AF37] h-11"
            >
              {PROJECT_STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              className="flex-1 bg-[#D4AF37] hover:bg-[#C19B2B] text-[#0D0D0D] font-medium"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Saving..." : editingProject ? "Update Project" : "Create Project"}
            </Button>
            <Button
              type="button"
              onClick={onClose}
              className="flex-1 bg-[#2A2A2A] hover:bg-[#3A3A3A] text-[#F5F5F5]"
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

// Team Assignment Modal
interface TeamAssignmentModalProps {
  project: Project
  onClose: () => void
  onSave: (assignedTo: string[]) => Promise<{ success: boolean; error?: string }>
}

function TeamAssignmentModal({ project, onClose, onSave }: TeamAssignmentModalProps) {
  const [assignedTo, setAssignedTo] = useState<string[]>(project.assignedTo || [])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleToggleMember = (memberId: string) => {
    setAssignedTo(prev => 
      prev.includes(memberId) 
        ? prev.filter(id => id !== memberId)
        : [...prev, memberId]
    )
  }

  const handleSave = async () => {
    setIsSubmitting(true)
    const result = await onSave(assignedTo)
    if (result.success) {
      onClose()
    }
    setIsSubmitting(false)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg p-6 max-w-md w-full">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-[#F5F5F5]">Assign Team Members</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#2A2A2A] rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-[#C0C0C0]" />
          </button>
        </div>

        <p className="text-sm text-[#C0C0C0] mb-6">Project: {project.name}</p>

        <div className="space-y-2 mb-6">
          {TEAM_MEMBERS.map((member) => (
            <button
              key={member.id}
              type="button"
              onClick={() => handleToggleMember(member.id)}
              className={`w-full flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                assignedTo.includes(member.id)
                  ? "bg-[#D4AF37]/20 border-[#D4AF37] text-[#F5F5F5]"
                  : "bg-[#0D0D0D] border-[#2A2A2A] text-[#C0C0C0] hover:border-[#D4AF37]/50"
              }`}
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${
                  assignedTo.includes(member.id) ? "bg-[#D4AF37] text-[#0D0D0D]" : "bg-[#2A2A2A] text-[#C0C0C0]"
                }`}
              >
                {member.avatar}
              </div>
              <div className="flex-1 text-left">
                <div className="font-medium">{member.name}</div>
                <div className="text-xs opacity-70">{member.role}</div>
              </div>
              {assignedTo.includes(member.id) && (
                <CheckCircle className="w-5 h-5 text-[#D4AF37]" />
              )}
            </button>
          ))}
        </div>

        <div className="flex gap-3">
          <Button
            onClick={handleSave}
            className="flex-1 bg-[#D4AF37] hover:bg-[#C19B2B] text-[#0D0D0D] font-medium"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Saving..." : "Save Assignment"}
          </Button>
          <Button
            onClick={onClose}
            className="flex-1 bg-[#2A2A2A] hover:bg-[#3A3A3A] text-[#F5F5F5]"
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        </div>
      </div>
    </div>
  )
}