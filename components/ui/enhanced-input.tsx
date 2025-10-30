// Enhanced input component with validation feedback

"use client"

import { useState, useEffect } from 'react'
import { AlertCircle, CheckCircle, Eye, EyeOff } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'

interface EnhancedInputProps {
  id: string
  type?: string
  label?: string
  placeholder?: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void
  onValidate?: (value: string) => void
  error?: string
  success?: string
  hint?: string
  required?: boolean
  disabled?: boolean
  showValidation?: boolean
  isValidating?: boolean
  validationDelay?: number
}

export function EnhancedInput({
  id,
  type = 'text',
  label,
  placeholder,
  value,
  onChange,
  onBlur,
  onValidate,
  error,
  success,
  hint,
  required = false,
  disabled = false,
  showValidation = true,
  isValidating = false,
  validationDelay = 300,
}: EnhancedInputProps) {
  const [showPassword, setShowPassword] = useState(false)
  const [validationTimer, setValidationTimer] = useState<NodeJS.Timeout | null>(null)
  const [isTouched, setIsTouched] = useState(false)

  const isPassword = type === 'password'
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type
  const hasError = error && isTouched
  const hasSuccess = success && isTouched && !error
  const showHint = hint && !hasError && !hasSuccess

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value
    
    // Call original onChange
    onChange(e)

    // Handle validation with debouncing
    if (onValidate && showValidation) {
      if (validationTimer) {
        clearTimeout(validationTimer)
      }
      
      const timer = setTimeout(() => {
        onValidate(inputValue)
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
        <Label htmlFor={id} className="text-sm font-medium text-[#F5F5F5]">
          {label}
          {required && <span className="text-[#D4AF37] ml-1">*</span>}
        </Label>
      )}
      
      <div className="relative">
        <Input
          id={id}
          type={inputType}
          placeholder={placeholder}
          value={value}
          onChange={handleChange}
          onBlur={handleBlur}
          disabled={disabled}
          className={`
            bg-[#0D0D0D] text-[#F5F5F5] placeholder:text-[#8B8B8B]
            focus:outline-none focus:ring-2 focus:ring-offset-0
            ${hasError ? 'border-red-500 focus:ring-red-500/20' : ''}
            ${hasSuccess ? 'border-green-500 focus:ring-green-500/20' : ''}
            ${!hasError && !hasSuccess ? 'border-[#2A2A2A] focus:border-[#D4AF37] focus:ring-[#D4AF37]/20' : ''}
            ${isPassword ? 'pr-12' : ''}
          `}
          aria-invalid={hasError ? 'true' : 'false'}
          aria-describedby={
            hasError ? `${id}-error` : 
            hasSuccess ? `${id}-success` : 
            showHint ? `${id}-hint` : undefined
          }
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
          id={`${id}-error`}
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
          id={`${id}-success`}
          className="flex items-center gap-1 text-sm text-green-400"
        >
          <CheckCircle className="h-3 w-3 flex-shrink-0" />
          {success}
        </div>
      )}
      
      {/* Hint message */}
      {showHint && (
        <div 
          id={`${id}-hint`}
          className="text-sm text-[#8B8B8B]"
        >
          {hint}
        </div>
      )}
    </div>
  )
}

// Enhanced checkbox component
interface EnhancedCheckboxProps {
  id: string
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  error?: string
  disabled?: boolean
}

export function EnhancedCheckbox({ 
  id, 
  label, 
  checked, 
  onChange, 
  error, 
  disabled = false 
}: EnhancedCheckboxProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Checkbox
          id={id}
          checked={checked}
          onCheckedChange={(checkedValue) => onChange(checkedValue as boolean)}
          disabled={disabled}
          className={error ? "border-red-500" : ""}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        <Label 
          htmlFor={id}
          className={`text-sm cursor-pointer font-normal transition-colors ${
            disabled ? "text-[#8B8B8B] cursor-not-allowed" : "text-[#C0C0C0] hover:text-[#F5F5F5]"
          }`}
        >
          {label}
        </Label>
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