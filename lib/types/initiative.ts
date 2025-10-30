// Initiative Management system types and interfaces

export type InitiativeStatus = 'Planning' | 'Active' | 'Paused' | 'Closed'
export type ProjectStatus = 'Planning' | 'Active' | 'Paused' | 'Completed'
export type GoalSource = 'calculation' | 'simulation' | 'manual'

// Core Initiative interface
export interface Initiative {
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
  status: InitiativeStatus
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

// Sub-initiative interface
export interface SubInitiative {
  id: string
  parentId: string
  category: 'Marketing' | 'Sales' | 'Protecting Revenue'
  goalVariable: 'Leads Qualified' | 'Deals Closed' | 'Margin'
  targetValue: number
  budgetAllocated: number
  status: InitiativeStatus
  createdAt: string
}

// Goal interface
export interface Goal {
  id: string
  name: string
  variable: string
  target: number
  format: string
  createdFrom: GoalSource
  createdAt: string
}

// Project interface
export interface Project {
  id: string
  initiativeId: string
  goalId: string
  name: string
  budgetAllocated: number
  expectedROI: number
  startDate: string
  targetDate: string
  status: ProjectStatus
  createdAt: string
  assignedTo?: string[]
}

// Team member interface
export interface TeamMember {
  id: string
  name: string
  role: string
  avatar: string
}

// Form data interfaces
export interface InitiativeFormData {
  name: string
  budget: string
  goalVariable: string
  goalTarget: string
  expectedROI: string
  startDate: string
  targetDate: string
}

export interface InitiativeFormErrors {
  name?: string
  budget?: string
  goalVariable?: string
  goalTarget?: string
  expectedROI?: string
  startDate?: string
  targetDate?: string
  general?: string
}

// Progress calculation interfaces
export interface ProgressInfo {
  totalDays: number
  elapsedDays: number
  remainingDays: number
  percentageComplete: number
  isOverdue: boolean
}

export interface BudgetInfo {
  totalAllocated: number
  remaining: number
  percentageAllocated: number
  isOverBudget: boolean
}

// Display interfaces for UI components
export interface InitiativeCardData {
  id: number
  initiativeId: string
  title: string
  owner: { name: string; avatar: string }
  status: 'critical' | 'warning' | 'success' | 'exceeding'
  risk: 'low' | 'medium' | 'high'
  growth: 'high' | 'medium' | 'low'
  budget: { spent: number; total: number }
  day: { current: number; total: number }
  roi: { current: number; target: number; trend: 'up' | 'down' }
  goal: { target: string; current: string; status: string }
  insight: string
  subInitiatives: Array<{ name: string; budget: number; roi?: number; metric?: string }>
}

// Constants
export const CANVAS_VARIABLES = [
  'Revenue',
  'CAC',
  'Win Rate',
  'Leads Qualified',
  'Deals Closed',
  'Margin',
  'LTV',
  'Payback Period',
  'Budget Spent',
  'Discounts',
] as const

export const MAX_INITIATIVES = 3

export const INITIATIVE_STATUS_OPTIONS: InitiativeStatus[] = [
  'Planning',
  'Active',
  'Paused',
  'Closed'
]

export const PROJECT_STATUS_OPTIONS: ProjectStatus[] = [
  'Planning',
  'Active',
  'Paused',
  'Completed'
]

// Validation rules
export const INITIATIVE_VALIDATION = {
  NAME_MIN_LENGTH: 1,
  NAME_MAX_LENGTH: 100,
  BUDGET_MIN: 0.01,
  BUDGET_MAX: 10000000,
  TARGET_MIN: 0.01,
  TARGET_MAX: 100000000,
  ROI_MIN: 0,
  ROI_MAX: 10000,
} as const

export const INITIATIVE_ERROR_MESSAGES = {
  NAME_REQUIRED: 'Initiative name is required',
  NAME_TOO_LONG: 'Initiative name is too long',
  BUDGET_REQUIRED: 'Budget is required',
  BUDGET_INVALID: 'Budget must be a valid number',
  BUDGET_TOO_LOW: 'Budget must be greater than 0',
  BUDGET_TOO_HIGH: 'Budget amount is too high',
  TARGET_REQUIRED: 'Target value is required',
  TARGET_INVALID: 'Target value must be a valid number',
  TARGET_TOO_LOW: 'Target value must be greater than 0',
  TARGET_TOO_HIGH: 'Target value is too high',
  ROI_REQUIRED: 'Expected ROI is required',
  ROI_INVALID: 'Expected ROI must be a valid number',
  ROI_TOO_LOW: 'Expected ROI must be 0 or greater',
  ROI_TOO_HIGH: 'Expected ROI is too high',
  START_DATE_REQUIRED: 'Start date is required',
  TARGET_DATE_REQUIRED: 'Target date is required',
  DATE_INVALID: 'Date is invalid',
  TARGET_DATE_BEFORE_START: 'Target date must be after start date',
  MAX_INITIATIVES_REACHED: `Maximum of ${MAX_INITIATIVES} initiatives reached`,
} as const

// Validation functions
export function validateInitiativeName(name: string): string | null {
  if (!name || name.trim().length === 0) {
    return INITIATIVE_ERROR_MESSAGES.NAME_REQUIRED
  }
  if (name.length > INITIATIVE_VALIDATION.NAME_MAX_LENGTH) {
    return INITIATIVE_ERROR_MESSAGES.NAME_TOO_LONG
  }
  return null
}

export function validateBudget(budget: string): string | null {
  if (!budget || budget.trim().length === 0) {
    return INITIATIVE_ERROR_MESSAGES.BUDGET_REQUIRED
  }
  
  const budgetNum = parseFloat(budget)
  if (isNaN(budgetNum)) {
    return INITIATIVE_ERROR_MESSAGES.BUDGET_INVALID
  }
  if (budgetNum < INITIATIVE_VALIDATION.BUDGET_MIN) {
    return INITIATIVE_ERROR_MESSAGES.BUDGET_TOO_LOW
  }
  if (budgetNum > INITIATIVE_VALIDATION.BUDGET_MAX) {
    return INITIATIVE_ERROR_MESSAGES.BUDGET_TOO_HIGH
  }
  return null
}

export function validateTarget(target: string): string | null {
  if (!target || target.trim().length === 0) {
    return INITIATIVE_ERROR_MESSAGES.TARGET_REQUIRED
  }
  
  const targetNum = parseFloat(target)
  if (isNaN(targetNum)) {
    return INITIATIVE_ERROR_MESSAGES.TARGET_INVALID
  }
  if (targetNum < INITIATIVE_VALIDATION.TARGET_MIN) {
    return INITIATIVE_ERROR_MESSAGES.TARGET_TOO_LOW
  }
  if (targetNum > INITIATIVE_VALIDATION.TARGET_MAX) {
    return INITIATIVE_ERROR_MESSAGES.TARGET_TOO_HIGH
  }
  return null
}

export function validateROI(roi: string): string | null {
  if (!roi || roi.trim().length === 0) {
    return INITIATIVE_ERROR_MESSAGES.ROI_REQUIRED
  }
  
  const roiNum = parseFloat(roi)
  if (isNaN(roiNum)) {
    return INITIATIVE_ERROR_MESSAGES.ROI_INVALID
  }
  if (roiNum < INITIATIVE_VALIDATION.ROI_MIN) {
    return INITIATIVE_ERROR_MESSAGES.ROI_TOO_LOW
  }
  if (roiNum > INITIATIVE_VALIDATION.ROI_MAX) {
    return INITIATIVE_ERROR_MESSAGES.ROI_TOO_HIGH
  }
  return null
}

export function validateDates(startDate: string, targetDate: string): { startDate?: string; targetDate?: string } {
  const errors: { startDate?: string; targetDate?: string } = {}
  
  if (!startDate || startDate.trim().length === 0) {
    errors.startDate = INITIATIVE_ERROR_MESSAGES.START_DATE_REQUIRED
  }
  
  if (!targetDate || targetDate.trim().length === 0) {
    errors.targetDate = INITIATIVE_ERROR_MESSAGES.TARGET_DATE_REQUIRED
  }
  
  if (startDate && targetDate) {
    const start = new Date(startDate)
    const target = new Date(targetDate)
    
    if (isNaN(start.getTime())) {
      errors.startDate = INITIATIVE_ERROR_MESSAGES.DATE_INVALID
    }
    
    if (isNaN(target.getTime())) {
      errors.targetDate = INITIATIVE_ERROR_MESSAGES.DATE_INVALID
    }
    
    if (!errors.startDate && !errors.targetDate && target <= start) {
      errors.targetDate = INITIATIVE_ERROR_MESSAGES.TARGET_DATE_BEFORE_START
    }
  }
  
  return errors
}

export function validateInitiativeForm(formData: InitiativeFormData): InitiativeFormErrors {
  const errors: InitiativeFormErrors = {}
  
  const nameError = validateInitiativeName(formData.name)
  if (nameError) errors.name = nameError
  
  const budgetError = validateBudget(formData.budget)
  if (budgetError) errors.budget = budgetError
  
  const targetError = validateTarget(formData.goalTarget)
  if (targetError) errors.goalTarget = targetError
  
  const roiError = validateROI(formData.expectedROI)
  if (roiError) errors.expectedROI = roiError
  
  const dateErrors = validateDates(formData.startDate, formData.targetDate)
  if (dateErrors.startDate) errors.startDate = dateErrors.startDate
  if (dateErrors.targetDate) errors.targetDate = dateErrors.targetDate
  
  return errors
}

// Utility functions
export function calculateBudgetAllocation(initiative: Initiative): BudgetInfo {
  const totalAllocated = (initiative.projects || []).reduce(
    (sum, project) => sum + project.budgetAllocated,
    0
  )
  const remaining = initiative.budget - totalAllocated
  const percentageAllocated = (totalAllocated / initiative.budget) * 100

  return {
    totalAllocated,
    remaining,
    percentageAllocated,
    isOverBudget: totalAllocated > initiative.budget,
  }
}

export function calculateProgress(initiative: Initiative): ProgressInfo {
  const startDate = new Date(initiative.startDate)
  const targetDate = new Date(initiative.targetDate)
  const now = new Date()

  const totalDays = Math.ceil((targetDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
  const elapsedDays = Math.ceil((now.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
  const remainingDays = Math.max(0, totalDays - elapsedDays)
  const percentageComplete = Math.min(100, Math.max(0, (elapsedDays / totalDays) * 100))

  return {
    totalDays,
    elapsedDays,
    remainingDays,
    percentageComplete,
    isOverdue: now > targetDate,
  }
}

export function transformInitiativeToCardData(initiative: Initiative): InitiativeCardData {
  const budgetInfo = calculateBudgetAllocation(initiative)
  const progressInfo = calculateProgress(initiative)
  
  // Calculate status based on progress
  const budgetUsed = initiative.currentProgress?.spent || 0
  const budgetPercent = (budgetUsed / initiative.budget) * 100
  const roiCurrent = initiative.currentProgress?.roi || 0
  const roiTarget = initiative.expectedROI / 100

  let status: 'critical' | 'warning' | 'success' | 'exceeding' = 'success'
  if (roiCurrent < roiTarget * 0.5) status = 'critical'
  else if (roiCurrent < roiTarget * 0.8) status = 'warning'
  else if (roiCurrent > roiTarget * 1.2) status = 'exceeding'

  let risk: 'low' | 'medium' | 'high' = 'low'
  if (budgetPercent > 80 && roiCurrent < roiTarget * 0.7) risk = 'high'
  else if (budgetPercent > 60 || roiCurrent < roiTarget * 0.85) risk = 'medium'

  let growth: 'high' | 'medium' | 'low' = 'medium'
  if (roiCurrent > roiTarget * 1.2) growth = 'high'
  else if (roiCurrent < roiTarget * 0.8) growth = 'low'

  return {
    id: parseInt(initiative.id) || Date.now(),
    initiativeId: initiative.id,
    title: initiative.name,
    owner: initiative.owner || { name: 'Unassigned', avatar: '?' },
    status,
    risk,
    growth,
    budget: {
      spent: initiative.currentProgress?.spent || 0,
      total: initiative.budget,
    },
    day: {
      current: initiative.currentProgress?.daysElapsed || 0,
      total: progressInfo.totalDays,
    },
    roi: {
      current: roiCurrent,
      target: roiTarget,
      trend: (roiCurrent >= roiTarget ? 'up' : 'down') as 'up' | 'down',
    },
    goal: {
      target: `${initiative.goal.variable}: ${initiative.goal.target.toLocaleString()}`,
      current: initiative.currentProgress?.goalProgress || 'In Progress',
      status: status,
    },
    insight: `Tracking ${initiative.goal.variable} with ${initiative.expectedROI}% expected ROI`,
    subInitiatives: [],
  }
}