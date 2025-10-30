"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import type { Variable, Metric } from "./supabase-helpers"
import { getVariables, getMetrics } from "./supabase-helpers"

export type SubInitiative = {
  id: string
  parentId: string
  category: "Marketing" | "Sales" | "Protecting Revenue"
  goalVariable: "Leads Qualified" | "Deals Closed" | "Margin"
  targetValue: number
  budgetAllocated: number
  status: "Planning" | "Active" | "Paused" | "Closed"
  createdAt: string
}

export type Goal = {
  id: string
  name: string
  variable: string
  target: number
  format: string
  createdFrom: "calculation" | "simulation"
  createdAt: string
}

export type Project = {
  id: string
  initiativeId: string
  goalId: string
  name: string
  budgetAllocated: number
  expectedROI: number
  startDate: string
  targetDate: string
  status: "Planning" | "Active" | "Paused" | "Completed"
  createdAt: string
  assignedTo?: string[]
}

export type Initiative = {
  id: string
  name: string
  budget: number
  goal: {
    variable: string
    target: number
  }
  expectedROI: number
  startDate: string
  targetDate: string
  status: "Planning" | "Active" | "Paused" | "Closed"
  createdAt: string
  subInitiatives?: SubInitiative[]
  goals?: Goal[]
  projects?: Project[]
  owner?: { name: string; avatar: string }
  currentProgress?: {
    spent: number
    roi: number
    goalProgress: string
    daysElapsed: number
  }
}

export type TeamMember = {
  id: string
  name: string
  role: string
  avatar: string
}

export const TEAM_MEMBERS: TeamMember[] = [
  { id: "sarah-chen", name: "Sarah Chen", role: "Marketing Lead", avatar: "SC" },
  { id: "marcus-rodriguez", name: "Marcus Rodriguez", role: "Sales Director", avatar: "MR" },
  { id: "emily-watson", name: "Emily Watson", role: "Product Manager", avatar: "EW" },
]

type InitiativesContextType = {
  initiatives: Initiative[]
  addInitiative: (initiative: Initiative) => Promise<void>
  updateInitiative: (id: string, initiative: Partial<Initiative>) => Promise<void>
  deleteInitiative: (id: string) => Promise<void>
  addSubInitiative: (parentId: string, subInitiative: SubInitiative) => void
  updateSubInitiative: (parentId: string, subId: string, updates: Partial<SubInitiative>) => void
  deleteSubInitiative: (parentId: string, subId: string) => void
  addGoal: (initiativeId: string, goal: Goal) => Promise<void>
  deleteGoal: (initiativeId: string, goalId: string) => Promise<void>
  addProject: (initiativeId: string, project: Project) => Promise<void>
  updateProject: (initiativeId: string, projectId: string, updates: Partial<Project>) => Promise<void>
  deleteProject: (initiativeId: string, projectId: string) => Promise<void>
  selectedInitiativeId: string | null
  setSelectedInitiativeId: (id: string | null) => void
  teamMembers: TeamMember[]
  variables: Variable[]
  metrics: Metric[]
  refreshVariables: () => Promise<void>
  refreshMetrics: () => Promise<void>
  isLoading: boolean
  error: string | null
  refreshInitiatives: () => Promise<void>
}

const InitiativesContext = createContext<InitiativesContextType | undefined>(undefined)

export function InitiativesProvider({ children }: { children: React.ReactNode }) {
  const [initiatives, setInitiatives] = useState<Initiative[]>([])
  const [selectedInitiativeId, setSelectedInitiativeId] = useState<string | null>(null)
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
  const [variables, setVariables] = useState<Variable[]>([])
  const [metrics, setMetrics] = useState<Metric[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refreshInitiatives = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const supabase = createClient()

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

      // Transform Supabase data to Initiative format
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
        status: init.status as Initiative["status"],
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
            status: p.status as Project["status"],
            createdAt: p.created_at,
            assignedTo: p.assigned_to || [],
          })),
        goals: (goalsData || [])
          .filter((g) => g.initiative_id === init.id)
          .map((g) => ({
            id: g.id,
            name: g.name,
            variable: g.name.split(" ")[0], // Extract variable from name
            target: Number(g.target_value),
            format: g.format,
            createdFrom: g.source as "calculation" | "simulation",
            createdAt: g.created_at,
          })),
      }))

      setInitiatives(transformedInitiatives)
    } catch (err) {
      console.error("[v0] Error fetching initiatives:", err)
      setError(err instanceof Error ? err.message : "Failed to load initiatives")
    } finally {
      setIsLoading(false)
    }
  }

  const fetchTeamMembers = async () => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase.from("team_members").select("*").order("name")

      if (error) throw error
      setTeamMembers(data || [])
    } catch (err) {
      console.error("[v0] Error fetching team members:", err)
    }
  }

  const refreshVariables = async () => {
    try {
      const data = await getVariables(selectedInitiativeId || undefined)
      setVariables(data)
    } catch (err) {
      console.error("[v0] Error fetching variables:", err)
    }
  }

  const refreshMetrics = async () => {
    try {
      const data = await getMetrics(selectedInitiativeId || undefined)
      setMetrics(data)
    } catch (err) {
      console.error("[v0] Error fetching metrics:", err)
    }
  }

  useEffect(() => {
    refreshInitiatives()
    fetchTeamMembers()
    refreshVariables()
    refreshMetrics()
  }, [])

  useEffect(() => {
    if (selectedInitiativeId) {
      refreshVariables()
      refreshMetrics()
    }
  }, [selectedInitiativeId])

  const addInitiative = async (initiative: Initiative) => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from("initiatives")
        .insert({
          name: initiative.name,
          budget: initiative.budget,
          goal_variable: initiative.goal.variable,
          goal_target: initiative.goal.target,
          expected_roi: initiative.expectedROI,
          start_date: initiative.startDate,
          target_date: initiative.targetDate,
          status: initiative.status,
        })
        .select()
        .single()

      if (error) throw error
      await refreshInitiatives()
    } catch (err) {
      console.error("[v0] Error adding initiative:", err)
      setError(err instanceof Error ? err.message : "Failed to add initiative")
      throw err
    }
  }

  const updateInitiative = async (id: string, updates: Partial<Initiative>) => {
    try {
      const supabase = createClient()
      const updateData: Record<string, unknown> = {}

      if (updates.name) updateData.name = updates.name
      if (updates.budget !== undefined) updateData.budget = updates.budget
      if (updates.goal) {
        updateData.goal_variable = updates.goal.variable
        updateData.goal_target = updates.goal.target
      }
      if (updates.expectedROI !== undefined) updateData.expected_roi = updates.expectedROI
      if (updates.startDate) updateData.start_date = updates.startDate
      if (updates.targetDate) updateData.target_date = updates.targetDate
      if (updates.status) updateData.status = updates.status

      const { error } = await supabase.from("initiatives").update(updateData).eq("id", id)

      if (error) throw error
      await refreshInitiatives()
    } catch (err) {
      console.error("[v0] Error updating initiative:", err)
      setError(err instanceof Error ? err.message : "Failed to update initiative")
      throw err
    }
  }

  const deleteInitiative = async (id: string) => {
    try {
      const supabase = createClient()
      const { error } = await supabase.from("initiatives").delete().eq("id", id)

      if (error) throw error
      await refreshInitiatives()
    } catch (err) {
      console.error("[v0] Error deleting initiative:", err)
      setError(err instanceof Error ? err.message : "Failed to delete initiative")
      throw err
    }
  }

  const addSubInitiative = (parentId: string, subInitiative: SubInitiative) => {
    setInitiatives((prev) =>
      prev.map((init) =>
        init.id === parentId ? { ...init, subInitiatives: [...(init.subInitiatives || []), subInitiative] } : init,
      ),
    )
  }

  const updateSubInitiative = (parentId: string, subId: string, updates: Partial<SubInitiative>) => {
    setInitiatives((prev) =>
      prev.map((init) =>
        init.id === parentId
          ? {
              ...init,
              subInitiatives: init.subInitiatives?.map((sub) => (sub.id === subId ? { ...sub, ...updates } : sub)),
            }
          : init,
      ),
    )
  }

  const deleteSubInitiative = (parentId: string, subId: string) => {
    setInitiatives((prev) =>
      prev.map((init) =>
        init.id === parentId
          ? { ...init, subInitiatives: init.subInitiatives?.filter((sub) => sub.id !== subId) }
          : init,
      ),
    )
  }

  const addGoal = async (initiativeId: string, goal: Goal) => {
    try {
      const supabase = createClient()
      const { error } = await supabase.from("goals").insert({
        initiative_id: initiativeId,
        name: goal.name,
        target_value: goal.target,
        format: goal.format,
        source: goal.createdFrom,
      })

      if (error) throw error
      await refreshInitiatives()
    } catch (err) {
      console.error("[v0] Error adding goal:", err)
      setError(err instanceof Error ? err.message : "Failed to add goal")
      throw err
    }
  }

  const deleteGoal = async (initiativeId: string, goalId: string) => {
    try {
      const supabase = createClient()
      const { error } = await supabase.from("goals").delete().eq("id", goalId)

      if (error) throw error
      await refreshInitiatives()
    } catch (err) {
      console.error("[v0] Error deleting goal:", err)
      setError(err instanceof Error ? err.message : "Failed to delete goal")
      throw err
    }
  }

  const addProject = async (initiativeId: string, project: Project) => {
    try {
      const supabase = createClient()
      const { error } = await supabase.from("projects").insert({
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
    } catch (err) {
      console.error("[v0] Error adding project:", err)
      setError(err instanceof Error ? err.message : "Failed to add project")
      throw err
    }
  }

  const updateProject = async (initiativeId: string, projectId: string, updates: Partial<Project>) => {
    try {
      const supabase = createClient()
      const updateData: Record<string, unknown> = {}

      if (updates.name) updateData.name = updates.name
      if (updates.budgetAllocated !== undefined) updateData.budget_allocated = updates.budgetAllocated
      if (updates.expectedROI !== undefined) updateData.expected_roi = updates.expectedROI
      if (updates.startDate) updateData.start_date = updates.startDate
      if (updates.targetDate) updateData.target_date = updates.targetDate
      if (updates.status) updateData.status = updates.status
      if (updates.assignedTo) updateData.assigned_to = updates.assignedTo

      const { error } = await supabase.from("projects").update(updateData).eq("id", projectId)

      if (error) throw error
      await refreshInitiatives()
    } catch (err) {
      console.error("[v0] Error updating project:", err)
      setError(err instanceof Error ? err.message : "Failed to update project")
      throw err
    }
  }

  const deleteProject = async (initiativeId: string, projectId: string) => {
    try {
      const supabase = createClient()
      const { error } = await supabase.from("projects").delete().eq("id", projectId)

      if (error) throw error
      await refreshInitiatives()
    } catch (err) {
      console.error("[v0] Error deleting project:", err)
      setError(err instanceof Error ? err.message : "Failed to delete project")
      throw err
    }
  }

  return (
    <InitiativesContext.Provider
      value={{
        initiatives,
        addInitiative,
        updateInitiative,
        deleteInitiative,
        addSubInitiative,
        updateSubInitiative,
        deleteSubInitiative,
        addGoal,
        deleteGoal,
        addProject,
        updateProject,
        deleteProject,
        selectedInitiativeId,
        setSelectedInitiativeId,
        teamMembers,
        variables,
        metrics,
        refreshVariables,
        refreshMetrics,
        isLoading,
        error,
        refreshInitiatives,
      }}
    >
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
