// Enhanced Initiatives Context with validation and error handling

"use client"

import React, { createContext, useContext, useState, useEffect, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { useWorkspaceRealtime } from "@/lib/hooks/use-realtime"
import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js'
import { 
  Initiative, 
  Project, 
  Goal, 
  TeamMember, 
  InitiativeFormData,
  validateInitiativeForm,
  calculateBudgetAllocation,
  calculateProgress,
  MAX_INITIATIVES,
  INITIATIVE_ERROR_MESSAGES
} from "@/lib/types/initiative"

interface InitiativesContextType {
  // State
  initiatives: Initiative[]
  selectedInitiativeId: string | null
  teamMembers: TeamMember[]
  isLoading: boolean
  error: string | null

  // Initiative operations
  addInitiative: (formData: InitiativeFormData) => Promise<{ success: boolean; error?: string }>
  updateInitiative: (id: string, formData: InitiativeFormData) => Promise<{ success: boolean; error?: string }>
  deleteInitiative: (id: string) => Promise<{ success: boolean; error?: string }>
  setSelectedInitiativeId: (id: string | null) => void

  // Project operations
  addProject: (initiativeId: string, project: Omit<Project, 'id' | 'createdAt'>) => Promise<{ success: boolean; error?: string }>
  updateProject: (initiativeId: string, projectId: string, updates: Partial<Project>) => Promise<{ success: boolean; error?: string }>
  deleteProject: (initiativeId: string, projectId: string) => Promise<{ success: boolean; error?: string }>

  // Goal operations
  addGoal: (initiativeId: string, goal: Omit<Goal, 'id' | 'createdAt'>) => Promise<{ success: boolean; error?: string }>
  deleteGoal: (initiativeId: string, goalId: string) => Promise<{ success: boolean; error?: string }>

  // Utility functions
  canAddInitiative: () => boolean
  getInitiativeById: (id: string) => Initiative | undefined
  refreshInitiatives: () => Promise<void>

  // Real-time status
  isRealtimeConnected: boolean
}

const InitiativesContext = createContext<InitiativesContextType | undefined>(undefined)

export function InitiativesProvider({ children }: { children: React.ReactNode }) {
  const [initiatives, setInitiatives] = useState<Initiative[]>([])
  const [selectedInitiativeId, setSelectedInitiativeId] = useState<string | null>(null)
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const supabase = createClient()

  // Real-time update handlers
  const handleInitiativeChange = useCallback((payload: RealtimePostgresChangesPayload<any>) => {
    console.log('Initiative change:', payload)
    // Refresh initiatives when changes occur
    refreshInitiatives()
  }, [])

  const handleProjectChange = useCallback((payload: RealtimePostgresChangesPayload<any>) => {
    console.log('Project change:', payload)
    // Refresh initiatives to update project data
    refreshInitiatives()
  }, [])

  // Set up real-time subscriptions
  const { isConnected } = useWorkspaceRealtime({
    onInitiativeChange: handleInitiativeChange,
    onProjectChange: handleProjectChange,
  })

  // Fetch initiatives from database
  const refreshInitiatives = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)

      // Fetch initiatives
      const { data: initiativesData, error: initiativesError } = await supabase
        .from("initiatives")
        .select("*")
        .order("created_at", { ascending: false })

      if (initiativesError) throw initiativesError

      // Fetch projects
      const { data: projectsData, error: projectsError } = await supabase
        .from("projects")
        .select("*")
        .order("created_at", { ascending: false })

      if (projectsError) throw projectsError

      // Fetch goals
      const { data: goalsData, error: goalsError } = await supabase
        .from("goals")
        .select("*")
        .order("created_at", { ascending: false })

      if (goalsError) throw goalsError

      // Transform and combine data
      const transformedInitiatives: Initiative[] = (initiativesData || []).map((init) => ({
        id: init.id,
        name: init.name,
        budget: Number(init.budget),
        goal: {
          variable: init.goal_variable,
          target: Number(init.goal_target),
        },
        expectedROI: Number(init.expected_roi),
        startDate: init.start_date,
        targetDate: init.target_date,
        status: init.status,
        createdAt: init.created_at,
        projects: (projectsData || [])
          .filter((p) => p.initiative_id === init.id)
          .map((p) => ({
            id: p.id,
            initiativeId: p.initiative_id,
            goalId: p.goal_id || "",
            name: p.name,
            budgetAllocated: Number(p.budget_allocated),
            expectedROI: Number(p.expected_roi),
            startDate: p.start_date,
            targetDate: p.target_date,
            status: p.status,
            createdAt: p.created_at,
            assignedTo: p.assigned_to || [],
          })),
        goals: (goalsData || [])
          .filter((g) => g.initiative_id === init.id)
          .map((g) => ({
            id: g.id,
            name: g.name,
            variable: g.name.split(" ")[0],
            target: Number(g.target_value),
            format: g.format,
            createdFrom: g.source as "calculation" | "simulation",
            createdAt: g.created_at,
          })),
      }))

      setInitiatives(transformedInitiatives)
    } catch (err) {
      console.error("Error fetching initiatives:", err)
      setError(err instanceof Error ? err.message : "Failed to load initiatives")
    } finally {
      setIsLoading(false)
    }
  }, [supabase])

  // Fetch team members
  const fetchTeamMembers = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("team_members")
        .select("*")
        .order("name")

      if (error) throw error
      setTeamMembers(data || [])
    } catch (err) {
      console.error("Error fetching team members:", err)
    }
  }, [supabase])

  // Initialize data
  useEffect(() => {
    refreshInitiatives()
    fetchTeamMembers()
  }, [refreshInitiatives, fetchTeamMembers])

  // Add initiative
  const addInitiative = useCallback(async (formData: InitiativeFormData) => {
    try {
      // Validate form data
      const validationErrors = validateInitiativeForm(formData)
      if (Object.keys(validationErrors).length > 0) {
        const firstError = Object.values(validationErrors)[0]
        return { success: false, error: firstError }
      }

      // Check maximum limit
      if (initiatives.length >= MAX_INITIATIVES) {
        return { success: false, error: INITIATIVE_ERROR_MESSAGES.MAX_INITIATIVES_REACHED }
      }

      const { data, error } = await supabase
        .from("initiatives")
        .insert({
          name: formData.name,
          budget: parseFloat(formData.budget),
          goal_variable: formData.goalVariable,
          goal_target: parseFloat(formData.goalTarget),
          expected_roi: parseFloat(formData.expectedROI),
          start_date: formData.startDate,
          target_date: formData.targetDate,
          status: "Planning",
        })
        .select()
        .single()

      if (error) throw error

      await refreshInitiatives()
      return { success: true }
    } catch (err) {
      console.error("Error adding initiative:", err)
      return { 
        success: false, 
        error: err instanceof Error ? err.message : "Failed to add initiative" 
      }
    }
  }, [initiatives.length, supabase, refreshInitiatives])

  // Update initiative
  const updateInitiative = useCallback(async (id: string, formData: InitiativeFormData) => {
    try {
      // Validate form data
      const validationErrors = validateInitiativeForm(formData)
      if (Object.keys(validationErrors).length > 0) {
        const firstError = Object.values(validationErrors)[0]
        return { success: false, error: firstError }
      }

      const { error } = await supabase
        .from("initiatives")
        .update({
          name: formData.name,
          budget: parseFloat(formData.budget),
          goal_variable: formData.goalVariable,
          goal_target: parseFloat(formData.goalTarget),
          expected_roi: parseFloat(formData.expectedROI),
          start_date: formData.startDate,
          target_date: formData.targetDate,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)

      if (error) throw error

      await refreshInitiatives()
      return { success: true }
    } catch (err) {
      console.error("Error updating initiative:", err)
      return { 
        success: false, 
        error: err instanceof Error ? err.message : "Failed to update initiative" 
      }
    }
  }, [supabase, refreshInitiatives])

  // Delete initiative
  const deleteInitiative = useCallback(async (id: string) => {
    try {
      const { error } = await supabase
        .from("initiatives")
        .delete()
        .eq("id", id)

      if (error) throw error

      // Clear selection if deleted initiative was selected
      if (selectedInitiativeId === id) {
        setSelectedInitiativeId(null)
      }

      await refreshInitiatives()
      return { success: true }
    } catch (err) {
      console.error("Error deleting initiative:", err)
      return { 
        success: false, 
        error: err instanceof Error ? err.message : "Failed to delete initiative" 
      }
    }
  }, [supabase, selectedInitiativeId, refreshInitiatives])

  // Add project
  const addProject = useCallback(async (initiativeId: string, project: Omit<Project, 'id' | 'createdAt'>) => {
    try {
      const { error } = await supabase
        .from("projects")
        .insert({
          initiative_id: initiativeId,
          goal_id: project.goalId || null,
          name: project.name,
          budget_allocated: project.budgetAllocated,
          expected_roi: project.expectedROI,
          start_date: project.startDate,
          target_date: project.targetDate,
          status: project.status,
          assigned_to: project.assignedTo || [],
        })

      if (error) throw error

      await refreshInitiatives()
      return { success: true }
    } catch (err) {
      console.error("Error adding project:", err)
      return { 
        success: false, 
        error: err instanceof Error ? err.message : "Failed to add project" 
      }
    }
  }, [supabase, refreshInitiatives])

  // Update project
  const updateProject = useCallback(async (initiativeId: string, projectId: string, updates: Partial<Project>) => {
    try {
      const updateData: Record<string, any> = {}

      if (updates.name) updateData.name = updates.name
      if (updates.budgetAllocated !== undefined) updateData.budget_allocated = updates.budgetAllocated
      if (updates.expectedROI !== undefined) updateData.expected_roi = updates.expectedROI
      if (updates.startDate) updateData.start_date = updates.startDate
      if (updates.targetDate) updateData.target_date = updates.targetDate
      if (updates.status) updateData.status = updates.status
      if (updates.assignedTo) updateData.assigned_to = updates.assignedTo

      updateData.updated_at = new Date().toISOString()

      const { error } = await supabase
        .from("projects")
        .update(updateData)
        .eq("id", projectId)

      if (error) throw error

      await refreshInitiatives()
      return { success: true }
    } catch (err) {
      console.error("Error updating project:", err)
      return { 
        success: false, 
        error: err instanceof Error ? err.message : "Failed to update project" 
      }
    }
  }, [supabase, refreshInitiatives])

  // Delete project
  const deleteProject = useCallback(async (initiativeId: string, projectId: string) => {
    try {
      const { error } = await supabase
        .from("projects")
        .delete()
        .eq("id", projectId)

      if (error) throw error

      await refreshInitiatives()
      return { success: true }
    } catch (err) {
      console.error("Error deleting project:", err)
      return { 
        success: false, 
        error: err instanceof Error ? err.message : "Failed to delete project" 
      }
    }
  }, [supabase, refreshInitiatives])

  // Add goal
  const addGoal = useCallback(async (initiativeId: string, goal: Omit<Goal, 'id' | 'createdAt'>) => {
    try {
      const { error } = await supabase
        .from("goals")
        .insert({
          initiative_id: initiativeId,
          name: goal.name,
          target_value: goal.target,
          format: goal.format,
          source: goal.createdFrom,
        })

      if (error) throw error

      await refreshInitiatives()
      return { success: true }
    } catch (err) {
      console.error("Error adding goal:", err)
      return { 
        success: false, 
        error: err instanceof Error ? err.message : "Failed to add goal" 
      }
    }
  }, [supabase, refreshInitiatives])

  // Delete goal
  const deleteGoal = useCallback(async (initiativeId: string, goalId: string) => {
    try {
      const { error } = await supabase
        .from("goals")
        .delete()
        .eq("id", goalId)

      if (error) throw error

      await refreshInitiatives()
      return { success: true }
    } catch (err) {
      console.error("Error deleting goal:", err)
      return { 
        success: false, 
        error: err instanceof Error ? err.message : "Failed to delete goal" 
      }
    }
  }, [supabase, refreshInitiatives])

  // Utility functions
  const canAddInitiative = useCallback(() => {
    return initiatives.length < MAX_INITIATIVES
  }, [initiatives.length])

  const getInitiativeById = useCallback((id: string) => {
    return initiatives.find(init => init.id === id)
  }, [initiatives])

  const contextValue: InitiativesContextType = {
    // State
    initiatives,
    selectedInitiativeId,
    teamMembers,
    isLoading,
    error,

    // Initiative operations
    addInitiative,
    updateInitiative,
    deleteInitiative,
    setSelectedInitiativeId,

    // Project operations
    addProject,
    updateProject,
    deleteProject,

    // Goal operations
    addGoal,
    deleteGoal,

    // Utility functions
    canAddInitiative,
    getInitiativeById,
    refreshInitiatives,

    // Real-time status
    isRealtimeConnected: isConnected,
  }

  return (
    <InitiativesContext.Provider value={contextValue}>
      {children}
    </InitiativesContext.Provider>
  )
}

export function useInitiatives() {
  const context = useContext(InitiativesContext)
  if (!context) {
    throw new Error("useInitiatives must be used within InitiativesProvider")
  }
  return context
}

// Default team members (can be moved to database later)
export const TEAM_MEMBERS: TeamMember[] = [
  { id: "sarah-chen", name: "Sarah Chen", role: "Marketing Lead", avatar: "SC" },
  { id: "marcus-rodriguez", name: "Marcus Rodriguez", role: "Sales Director", avatar: "MR" },
  { id: "emily-watson", name: "Emily Watson", role: "Product Manager", avatar: "EW" },
]