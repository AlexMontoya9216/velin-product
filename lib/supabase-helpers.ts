import { createClient as createBrowserClient } from "@/lib/supabase/client"

export type Initiative = {
  id: string
  name: string
  budget: number
  goal_variable: string
  goal_target: number
  expected_roi: number
  start_date: string
  target_date: string
  status: string
  created_at?: string
  updated_at?: string
}

export type Project = {
  id: string
  initiative_id: string
  goal_id?: string
  name: string
  budget_allocated: number
  expected_roi: number
  start_date: string
  target_date: string
  status: string
  assigned_to: string[]
  created_at?: string
  updated_at?: string
}

export type Goal = {
  id: string
  initiative_id: string
  name: string
  target_value: number
  format: string
  source: string
  created_at?: string
}

export type CanvasResult = {
  id: string
  initiative_id: string
  name: string
  value: number
  format: string
  operation: string
  created_at?: string
}

export type TeamMember = {
  id: string
  name: string
  role: string
  avatar: string
}

export type Connector = {
  id: string
  name: string
  category: string
  description: string
  icon: string
  status: string
  api_key?: string
  variables: string[]
  last_sync?: string
  created_at?: string
  updated_at?: string
}

export type Variable = {
  id: string
  initiative_id?: string
  name: string
  value: number
  format: string
  unit?: string
  definition?: string
  category?: string
  is_global: boolean
  created_at?: string
  updated_at?: string
}

export type Metric = {
  id: string
  initiative_id?: string
  name: string
  value: number
  format: string
  category?: string
  calculation_formula?: string
  created_at?: string
  updated_at?: string
}

export type MetricSnapshot = {
  id: string
  initiative_id?: string
  metric_name: string
  metric_value: number
  snapshot_date: string
  created_at?: string
}

// Client-side helpers
export async function getInitiatives() {
  const supabase = createBrowserClient()
  const { data, error } = await supabase.from("initiatives").select("*").order("created_at", { ascending: false })

  if (error) throw error
  return data as Initiative[]
}

export async function getProjects(initiativeId?: string) {
  const supabase = createBrowserClient()
  let query = supabase.from("projects").select("*")

  if (initiativeId) {
    query = query.eq("initiative_id", initiativeId)
  }

  const { data, error } = await query.order("created_at", { ascending: false })

  if (error) throw error
  return data as Project[]
}

export async function getGoals(initiativeId: string) {
  const supabase = createBrowserClient()
  const { data, error } = await supabase
    .from("goals")
    .select("*")
    .eq("initiative_id", initiativeId)
    .order("created_at", { ascending: false })

  if (error) throw error
  return data as Goal[]
}

export async function getTeamMembers() {
  const supabase = createBrowserClient()
  const { data, error } = await supabase.from("team_members").select("*").order("name")

  if (error) throw error
  return data as TeamMember[]
}

export async function createInitiative(initiative: Omit<Initiative, "id" | "created_at" | "updated_at">) {
  const supabase = createBrowserClient()
  const { data, error } = await supabase.from("initiatives").insert(initiative).select().single()

  if (error) throw error
  return data as Initiative
}

export async function updateInitiative(id: string, updates: Partial<Initiative>) {
  const supabase = createBrowserClient()
  const { data, error } = await supabase
    .from("initiatives")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single()

  if (error) throw error
  return data as Initiative
}

export async function deleteInitiative(id: string) {
  const supabase = createBrowserClient()
  const { error } = await supabase.from("initiatives").delete().eq("id", id)

  if (error) throw error
}

export async function createProject(project: Omit<Project, "id" | "created_at" | "updated_at">) {
  const supabase = createBrowserClient()
  const { data, error } = await supabase.from("projects").insert(project).select().single()

  if (error) throw error
  return data as Project
}

export async function updateProject(id: string, updates: Partial<Project>) {
  const supabase = createBrowserClient()
  const { data, error } = await supabase
    .from("projects")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single()

  if (error) throw error
  return data as Project
}

export async function deleteProject(id: string) {
  const supabase = createBrowserClient()
  const { error } = await supabase.from("projects").delete().eq("id", id)

  if (error) throw error
}

export async function createGoal(goal: Omit<Goal, "id" | "created_at">) {
  const supabase = createBrowserClient()
  const { data, error } = await supabase.from("goals").insert(goal).select().single()

  if (error) throw error
  return data as Goal
}

export async function deleteGoal(id: string) {
  const supabase = createBrowserClient()
  const { error } = await supabase.from("goals").delete().eq("id", id)

  if (error) throw error
}

export async function getVariables(initiativeId?: string, globalOnly?: boolean) {
  const supabase = createBrowserClient()
  let query = supabase.from("variables").select("*")

  if (globalOnly) {
    query = query.eq("is_global", true)
  } else if (initiativeId) {
    query = query.or(`initiative_id.eq.${initiativeId},is_global.eq.true`)
  }

  const { data, error } = await query.order("name")

  if (error) throw error
  return data as Variable[]
}

export async function createVariable(variable: Omit<Variable, "id" | "created_at" | "updated_at">) {
  const supabase = createBrowserClient()
  const { data, error } = await supabase.from("variables").insert(variable).select().single()

  if (error) throw error
  return data as Variable
}

export async function updateVariable(id: string, updates: Partial<Variable>) {
  const supabase = createBrowserClient()
  const { data, error } = await supabase
    .from("variables")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single()

  if (error) throw error
  return data as Variable
}

export async function deleteVariable(id: string) {
  const supabase = createBrowserClient()
  const { error } = await supabase.from("variables").delete().eq("id", id)

  if (error) throw error
}

export async function getMetrics(initiativeId?: string, category?: string) {
  const supabase = createBrowserClient()
  let query = supabase.from("metrics").select("*")

  if (initiativeId) {
    query = query.eq("initiative_id", initiativeId)
  }

  if (category) {
    query = query.eq("category", category)
  }

  const { data, error } = await query.order("created_at", { ascending: false })

  if (error) throw error
  return data as Metric[]
}

export async function createMetric(metric: Omit<Metric, "id" | "created_at" | "updated_at">) {
  const supabase = createBrowserClient()
  const { data, error } = await supabase.from("metrics").insert(metric).select().single()

  if (error) throw error
  return data as Metric
}

export async function updateMetric(id: string, updates: Partial<Metric>) {
  const supabase = createBrowserClient()
  const { data, error } = await supabase
    .from("metrics")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single()

  if (error) throw error
  return data as Metric
}

export async function getMetricSnapshots(
  initiativeId: string,
  metricName: string,
  startDate?: string,
  endDate?: string,
) {
  const supabase = createBrowserClient()
  let query = supabase
    .from("metric_snapshots")
    .select("*")
    .eq("initiative_id", initiativeId)
    .eq("metric_name", metricName)

  if (startDate) {
    query = query.gte("snapshot_date", startDate)
  }

  if (endDate) {
    query = query.lte("snapshot_date", endDate)
  }

  const { data, error } = await query.order("snapshot_date", { ascending: true })

  if (error) throw error
  return data as MetricSnapshot[]
}

export async function createMetricSnapshot(snapshot: Omit<MetricSnapshot, "id" | "created_at">) {
  const supabase = createBrowserClient()
  const { data, error } = await supabase.from("metric_snapshots").insert(snapshot).select().single()

  if (error) throw error
  return data as MetricSnapshot
}

export async function calculateTrend(initiativeId: string, metricName: string, days = 30) {
  const endDate = new Date().toISOString().split("T")[0]
  const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().split("T")[0]

  const snapshots = await getMetricSnapshots(initiativeId, metricName, startDate, endDate)

  if (snapshots.length < 2) {
    return { trend: "stable", change: 0, snapshots }
  }

  const firstValue = snapshots[0].metric_value
  const lastValue = snapshots[snapshots.length - 1].metric_value
  const change = ((lastValue - firstValue) / firstValue) * 100

  let trend: "up" | "down" | "stable" = "stable"
  if (change > 5) trend = "up"
  else if (change < -5) trend = "down"

  return { trend, change, snapshots }
}
