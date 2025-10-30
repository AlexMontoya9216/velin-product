// Initiative form component with validation

"use client"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { EnhancedInput, EnhancedCheckbox } from "@/components/ui/enhanced-input"
import { Label } from "@/components/ui/label"
import { AlertCircle, Calendar, DollarSign, TrendingUp, Target, X } from "lucide-react"
import { 
  InitiativeFormData, 
  InitiativeFormErrors,
  validateInitiativeForm,
  CANVAS_VARIABLES,
  Initiative
} from "@/lib/types/initiative"

interface InitiativeFormProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (formData: InitiativeFormData) => Promise<{ success: boolean; error?: string }>
  editingInitiative?: Initiative | null
  isSubmitting?: boolean
}

export function InitiativeForm({ 
  isOpen, 
  onClose, 
  onSubmit, 
  editingInitiative = null,
  isSubmitting = false 
}: InitiativeFormProps) {
  // Form state
  const [formData, setFormData] = useState<InitiativeFormData>(() => {
    if (editingInitiative) {
      return {
        name: editingInitiative.name,
        budget: editingInitiative.budget.toString(),
        goalVariable: editingInitiative.goal.variable,
        goalTarget: editingInitiative.goal.target.toString(),
        expectedROI: editingInitiative.expectedROI.toString(),
        startDate: editingInitiative.startDate,
        targetDate: editingInitiative.targetDate,
      }
    }
    return {
      name: "",
      budget: "",
      goalVariable: "Revenue",
      goalTarget: "",
      expectedROI: "",
      startDate: "",
      targetDate: "",
    }
  })

  const [errors, setErrors] = useState<InitiativeFormErrors>({})
  const [isValidating, setIsValidating] = useState<Record<string, boolean>>({})

  // Reset form when modal opens/closes or editing changes
  useState(() => {
    if (editingInitiative) {
      setFormData({
        name: editingInitiative.name,
        budget: editingInitiative.budget.toString(),
        goalVariable: editingInitiative.goal.variable,
        goalTarget: editingInitiative.goal.target.toString(),
        expectedROI: editingInitiative.expectedROI.toString(),
        startDate: editingInitiative.startDate,
        targetDate: editingInitiative.targetDate,
      })
    } else {
      setFormData({
        name: "",
        budget: "",
        goalVariable: "Revenue",
        goalTarget: "",
        expectedROI: "",
        startDate: "",
        targetDate: "",
      })
    }
    setErrors({})
  })

  // Field validation handlers
  const validateField = useCallback((fieldName: keyof InitiativeFormData, value: string) => {
    setIsValidating(prev => ({ ...prev, [fieldName]: true }))
    
    const tempFormData = { ...formData, [fieldName]: value }
    const validationErrors = validateInitiativeForm(tempFormData)
    
    setErrors(prev => ({
      ...prev,
      [fieldName]: validationErrors[fieldName]
    }))
    
    setIsValidating(prev => ({ ...prev, [fieldName]: false }))
  }, [formData])

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate entire form
    const validationErrors = validateInitiativeForm(formData)
    setErrors(validationErrors)
    
    if (Object.keys(validationErrors).length > 0) {
      return
    }

    // Submit form
    const result = await onSubmit(formData)
    
    if (result.success) {
      handleClose()
    } else {
      setErrors({ general: result.error })
    }
  }

  // Handle form close
  const handleClose = () => {
    setFormData({
      name: "",
      budget: "",
      goalVariable: "Revenue",
      goalTarget: "",
      expectedROI: "",
      startDate: "",
      targetDate: "",
    })
    setErrors({})
    onClose()
  }

  // Update field value
  const updateField = (fieldName: keyof InitiativeFormData, value: string) => {
    setFormData(prev => ({ ...prev, [fieldName]: value }))
    
    // Clear error when user starts typing
    if (errors[fieldName]) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[fieldName]
        return newErrors
      })
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg p-4 lg:p-6 max-w-xl lg:max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-4 lg:mb-6">
          <h2 className="text-xl lg:text-2xl font-bold text-[#F5F5F5]">
            {editingInitiative ? "Edit Initiative" : "Create New Initiative"}
          </h2>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-[#2A2A2A] rounded-lg transition-colors"
            disabled={isSubmitting}
          >
            <X className="w-5 h-5 text-[#C0C0C0]" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 lg:space-y-6">
          {/* General Error */}
          {errors.general && (
            <div className="p-3 rounded-md bg-red-500/10 border border-red-500/30">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                <p className="text-sm text-red-400">{errors.general}</p>
              </div>
            </div>
          )}

          {/* Initiative Name */}
          <EnhancedInput
            id="name"
            label="Initiative Name"
            placeholder="e.g., Q1 Growth Initiative"
            value={formData.name}
            onChange={(e) => updateField('name', e.target.value)}
            onValidate={(value) => validateField('name', value)}
            error={errors.name}
            isValidating={isValidating.name}
            required
            disabled={isSubmitting}
          />

          {/* Budget */}
          <div className="relative">
            <EnhancedInput
              id="budget"
              type="number"
              label="Budget (USD)"
              placeholder="50000"
              value={formData.budget}
              onChange={(e) => updateField('budget', e.target.value)}
              onValidate={(value) => validateField('budget', value)}
              error={errors.budget}
              isValidating={isValidating.budget}
              required
              disabled={isSubmitting}
            />
            <DollarSign className="absolute left-3 top-[38px] w-4 h-4 text-[#C0C0C0] pointer-events-none" />
          </div>

          {/* Goal Variable and Target */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="goalVariable" className="text-sm font-medium text-[#F5F5F5] mb-2 block">
                Goal Variable <span className="text-[#D4AF37]">*</span>
              </Label>
              <select
                id="goalVariable"
                value={formData.goalVariable}
                onChange={(e) => updateField('goalVariable', e.target.value)}
                disabled={isSubmitting}
                className="w-full bg-[#0D0D0D] border border-[#2A2A2A] rounded-lg px-3 py-2 text-[#F5F5F5] focus:outline-none focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20 h-11"
              >
                {CANVAS_VARIABLES.map((variable) => (
                  <option key={variable} value={variable}>
                    {variable}
                  </option>
                ))}
              </select>
            </div>
            
            <EnhancedInput
              id="goalTarget"
              type="number"
              label="Target Value"
              placeholder="100000"
              value={formData.goalTarget}
              onChange={(e) => updateField('goalTarget', e.target.value)}
              onValidate={(value) => validateField('goalTarget', value)}
              error={errors.goalTarget}
              isValidating={isValidating.goalTarget}
              required
              disabled={isSubmitting}
            />
          </div>

          {/* Expected ROI */}
          <div className="relative">
            <EnhancedInput
              id="expectedROI"
              type="number"
              label="Expected ROI (%)"
              placeholder="150"
              value={formData.expectedROI}
              onChange={(e) => updateField('expectedROI', e.target.value)}
              onValidate={(value) => validateField('expectedROI', value)}
              error={errors.expectedROI}
              isValidating={isValidating.expectedROI}
              required
              disabled={isSubmitting}
            />
            <TrendingUp className="absolute left-3 top-[38px] w-4 h-4 text-[#C0C0C0] pointer-events-none" />
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div className="relative">
              <EnhancedInput
                id="startDate"
                type="date"
                label="Start Date"
                value={formData.startDate}
                onChange={(e) => updateField('startDate', e.target.value)}
                onValidate={(value) => validateField('startDate', value)}
                error={errors.startDate}
                isValidating={isValidating.startDate}
                required
                disabled={isSubmitting}
              />
              <Calendar className="absolute left-3 top-[38px] w-4 h-4 text-[#C0C0C0] pointer-events-none" />
            </div>
            
            <div className="relative">
              <EnhancedInput
                id="targetDate"
                type="date"
                label="Target Date"
                value={formData.targetDate}
                onChange={(e) => updateField('targetDate', e.target.value)}
                onValidate={(value) => validateField('targetDate', value)}
                error={errors.targetDate}
                isValidating={isValidating.targetDate}
                required
                disabled={isSubmitting}
              />
              <Calendar className="absolute left-3 top-[38px] w-4 h-4 text-[#C0C0C0] pointer-events-none" />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button 
              type="submit" 
              className="flex-1 bg-[#D4AF37] hover:bg-[#C19B2B] text-[#0D0D0D] font-medium"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin h-4 w-4 border-2 border-[#0D0D0D] border-t-transparent rounded-full mr-2" />
                  {editingInitiative ? "Updating..." : "Creating..."}
                </>
              ) : (
                <>
                  <Target className="w-4 h-4 mr-2" />
                  {editingInitiative ? "Update Initiative" : "Create Initiative"}
                </>
              )}
            </Button>
            <Button
              type="button"
              onClick={handleClose}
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