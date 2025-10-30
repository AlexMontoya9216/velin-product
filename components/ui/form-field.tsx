// Enhanced form field component with validation feedback

"use client"

import React, { forwardRef, useState, useCallback, useEffect } from 'react'
import { AlertCircle, CheckCircle, Eye, EyeOff } from 'lucide-react'

// Utility function for class names
function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ')
}

export interface FormFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  success?: string
  hint?: string
  showValidation?: boolean
  isValidating?: boolean
  onValidate?: (value: string) => void
  validationDelay?: number
}

export const FormField = forwardRef<HTMLInputElement, FormFieldProps>(
  ({ 
    className, 
    type = 'text',
    label,
    error,
    success,
    hint,
    showValidation = true,
    isValidating = false,
    onValidate,
    validationDelay = 300,
    onChange,
    onBlur,
    ...props 
  }, ref) => {
    const [showPassword, setShowPassword] = useState(false)
    const [validationTimer, setValidationTimer] = useState<NodeJS.Timeout | null>(null)
    const [isTouched, setIsTouched] = useState(false)

    const isPassword = type === 'password'
    const inputType = isPassword ? (showPassword ? 'text' : 'password') : type
    const hasError = error && isTouched
    const hasSuccess = success && isTouched && !error
    const showHint = hint && !hasError && !hasSuccess

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value
      
      // Call original onChange
      onChange?.(e)

      // Handle validation with debouncing
      if (onValidate && showValidation) {
        if (validationTimer) {
          clearTimeout(validationTimer)
        }
        
        const timer = setTimeout(() => {
          onValidate(value)
        }, validationDelay)
        
        setValidationTimer(timer)
      }
    }

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsTouched(true)
      onBlur?.(e)
      
      // Immediate validation on blur
      if (onValidate && showValidation) {
        onValidate(e.target.value)
      }
    }

    const togglePasswordVisibility = () => {
      setShowPassword(!showPassword)
    }

    // Clean up timer on unmount
    useEffect(() => {
      return () => {
        if (validationTimer) {
          clearTimeout(validationTimer)
        }
      }
    }, [validationTimer])

    return (
      <div className="space-y-2">
        {label && (
          <label 
            htmlFor={props.id}
            className="block text-sm font-medium text-[#F5F5F5]"
          >
            {label}
            {props.required && <span className="text-[#D4AF37] ml-1">*</span>}
          </label>
        )}
        
        <div className="relative">
          <input
            type={inputType}
            className={cn(
              "flex h-11 w-full rounded-lg border px-3 py-2 text-sm transition-colors",
              "bg-[#0D0D0D] text-[#F5F5F5] placeholder:text-[#8B8B8B]",
              "focus:outline-none focus:ring-2 focus:ring-offset-0",
              "disabled:cursor-not-allowed disabled:opacity-50",
              // Default border
              "border-[#2A2A2A]",
              // Error state
              hasError && "border-red-500 focus:ring-red-500/20",
              // Success state
              hasSuccess && "border-green-500 focus:ring-green-500/20",
              // Focus state (when no error/success)
              !hasError && !hasSuccess && "focus:border-[#D4AF37] focus:ring-[#D4AF37]/20",
              // Password field padding
              isPassword && "pr-12",
              className
            )}
            ref={ref}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={hasError ? 'true' : 'false'}
            aria-describedby={
              hasError ? `${props.id}-error` : 
              hasSuccess ? `${props.id}-success` : 
              showHint ? `${props.id}-hint` : undefined
            }
            {...props}
          />
          
          {/* Password visibility toggle */}
          {isPassword && (
            <button
              type="button"
              onClick={togglePasswordVisibility}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#C0C0C0] hover:text-[#D4AF37] transition-colors"
              aria-label={showPassword ? "Hide password" : "Show password"}
              tabIndex={-1}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          )}
          
          {/* Validation status icon */}
          {showValidation && !isPassword && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              {isValidating && (
                <div className="animate-spin h-4 w-4 border-2 border-[#D4AF37] border-t-transparent rounded-full" />
              )}
              {hasError && !isValidating && (
                <AlertCircle className="h-4 w-4 text-red-500" />
              )}
              {hasSuccess && !isValidating && (
                <CheckCircle className="h-4 w-4 text-green-500" />
              )}
            </div>
          )}
        </div>
        
        {/* Error message */}
        {hasError && (
          <div 
            id={`${props.id}-error`}
            className="flex items-center gap-1 text-sm text-red-400"
            role="alert"
          >
            <AlertCircle className="h-3 w-3 flex-shrink-0" />
            {error}
          </div>
        )}
        
        {/* Success message */}
        {hasSuccess && (
          <div 
            id={`${props.id}-success`}
            className="flex items-center gap-1 text-sm text-green-400"
          >
            <CheckCircle className="h-3 w-3 flex-shrink-0" />
            {success}
          </div>
        )}
        
        {/* Hint message */}
        {showHint && (
          <div 
            id={`${props.id}-hint`}
            className="text-sm text-[#8B8B8B]"
          >
            {hint}
          </div>
        )}
      </div>
    )
  }
)

FormField.displayName = "FormField"

// Enhanced checkbox component with validation
export interface FormCheckboxProps {
  id: string
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  error?: string
  disabled?: boolean
  className?: string
}

export function FormCheckbox({ 
  id, 
  label, 
  checked, 
  onChange, 
  error, 
  disabled = false,
  className 
}: FormCheckboxProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id={id}
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          disabled={disabled}
          className={cn(
            "h-4 w-4 rounded border-2 transition-colors",
            "bg-[#0D0D0D] border-[#2A2A2A]",
            "checked:bg-[#D4AF37] checked:border-[#D4AF37]",
            "focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/20",
            "disabled:cursor-not-allowed disabled:opacity-50",
            error && "border-red-500"
          )}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        <label 
          htmlFor={id}
          className={cn(
            "text-sm cursor-pointer font-normal transition-colors",
            disabled ? "text-[#8B8B8B] cursor-not-allowed" : "text-[#C0C0C0] hover:text-[#F5F5F5]"
          )}
        >
          {label}
        </label>
      </div>
      
      {error && (
        <div 
          id={`${id}-error`}
          className="flex items-center gap-1 text-sm text-red-400"
          role="alert"
        >
          <AlertCircle className="h-3 w-3 flex-shrink-0" />
          {error}
        </div>
      )}
    </div>
  )
}

// Form validation hook for real-time feedback
export function useFormValidation<T extends Record<string, any>>(
  initialData: T,
  validationRules: Record<keyof T, (value: any) => string | null>
) {
  const [data, setData] = useState<T>(initialData)
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({})
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({})
  const [isValidating, setIsValidating] = useState<Partial<Record<keyof T, boolean>>>({})

  const validateField = useCallback(async (name: keyof T, value: any) => {
    setIsValidating((prev) => ({ ...prev, [name]: true }))
    
    try {
      const rule = validationRules[name]
      if (rule) {
        const error = rule(value)
        setErrors((prev) => ({ ...prev, [name]: error || undefined }))
      }
    } finally {
      setIsValidating((prev) => ({ ...prev, [name]: false }))
    }
  }, [validationRules])

  const updateField = useCallback((name: keyof T, value: any) => {
    setData((prev) => ({ ...prev, [name]: value }))
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[name]
        return newErrors
      })
    }
  }, [errors])

  const touchField = useCallback((name: keyof T) => {
    setTouched((prev) => ({ ...prev, [name]: true }))
  }, [])

  const validateForm = useCallback(() => {
    const formErrors: Partial<Record<keyof T, string>> = {}
    
    for (const [name, rule] of Object.entries(validationRules)) {
      const error = rule(data[name as keyof T])
      if (error) {
        formErrors[name as keyof T] = error
      }
    }
    
    setErrors(formErrors)
    setTouched(
      Object.keys(data).reduce((acc, key) => {
        acc[key as keyof T] = true
        return acc
      }, {} as Partial<Record<keyof T, boolean>>)
    )
    
    return Object.keys(formErrors).length === 0
  }, [data, validationRules])

  const resetForm = useCallback(() => {
    setData(initialData)
    setErrors({})
    setTouched({})
    setIsValidating({})
  }, [initialData])

  return {
    data,
    errors,
    touched,
    isValidating,
    updateField,
    touchField,
    validateField,
    validateForm,
    resetForm,
    isValid: Object.keys(errors).length === 0,
    isDirty: Object.keys(touched).length > 0,
  }
}