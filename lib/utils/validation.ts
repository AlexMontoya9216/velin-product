// Client-side validation utilities for authentication forms

import { 
  ValidationErrors, 
  AUTH_VALIDATION, 
  AUTH_ERROR_MESSAGES,
  validateEmail,
  validatePassword,
  validateLoginForm 
} from '@/lib/types/auth'

export interface ValidationRule<T = any> {
  validate: (value: T) => boolean
  message: string
}

export interface FieldValidation {
  rules: ValidationRule[]
  required?: boolean
}

export class FormValidator {
  private fields: Map<string, FieldValidation> = new Map()
  private errors: ValidationErrors = {}

  addField(name: string, validation: FieldValidation): FormValidator {
    this.fields.set(name, validation)
    return this
  }

  validate(data: Record<string, any>): ValidationErrors {
    this.errors = {}

    for (const [fieldName, validation] of this.fields) {
      const value = data[fieldName]
      const fieldErrors = this.validateField(fieldName, value, validation)
      
      if (fieldErrors.length > 0) {
        this.errors[fieldName] = fieldErrors[0] // Take first error
      }
    }

    return this.errors
  }

  private validateField(name: string, value: any, validation: FieldValidation): string[] {
    const errors: string[] = []

    // Check required
    if (validation.required && (!value || value.toString().trim() === '')) {
      errors.push(`${name} is required`)
      return errors // Don't run other validations if required fails
    }

    // Run validation rules
    for (const rule of validation.rules) {
      if (!rule.validate(value)) {
        errors.push(rule.message)
      }
    }

    return errors
  }

  isValid(): boolean {
    return Object.keys(this.errors).length === 0
  }

  getErrors(): ValidationErrors {
    return this.errors
  }

  getFieldError(fieldName: string): string | undefined {
    return this.errors[fieldName]
  }

  clearErrors(): void {
    this.errors = {}
  }

  clearFieldError(fieldName: string): void {
    delete this.errors[fieldName]
  }
}

// Pre-built validation rules
export const ValidationRules = {
  email: {
    format: {
      validate: (value: string) => !value || AUTH_VALIDATION.EMAIL_REGEX.test(value),
      message: AUTH_ERROR_MESSAGES.EMAIL_INVALID
    },
    maxLength: {
      validate: (value: string) => !value || value.length <= AUTH_VALIDATION.MAX_EMAIL_LENGTH,
      message: AUTH_ERROR_MESSAGES.EMAIL_TOO_LONG
    }
  },
  password: {
    minLength: {
      validate: (value: string) => !value || value.length >= AUTH_VALIDATION.MIN_PASSWORD_LENGTH,
      message: AUTH_ERROR_MESSAGES.PASSWORD_TOO_SHORT
    },
    maxLength: {
      validate: (value: string) => !value || value.length <= AUTH_VALIDATION.MAX_PASSWORD_LENGTH,
      message: AUTH_ERROR_MESSAGES.PASSWORD_TOO_LONG
    }
  },
  general: {
    required: {
      validate: (value: any) => value !== null && value !== undefined && value.toString().trim() !== '',
      message: 'This field is required'
    },
    minLength: (min: number) => ({
      validate: (value: string) => !value || value.length >= min,
      message: `Must be at least ${min} characters`
    }),
    maxLength: (max: number) => ({
      validate: (value: string) => !value || value.length <= max,
      message: `Must be no more than ${max} characters`
    }),
    pattern: (regex: RegExp, message: string) => ({
      validate: (value: string) => !value || regex.test(value),
      message
    })
  }
}

// Pre-configured validators
export function createLoginValidator(): FormValidator {
  return new FormValidator()
    .addField('email', {
      required: true,
      rules: [
        ValidationRules.email.format,
        ValidationRules.email.maxLength
      ]
    })
    .addField('password', {
      required: true,
      rules: [
        ValidationRules.password.minLength,
        ValidationRules.password.maxLength
      ]
    })
}

// Real-time validation hook
export function useFormValidation<T extends Record<string, any>>(
  validator: FormValidator,
  initialData: T
) {
  const [data, setData] = useState<T>(initialData)
  const [errors, setErrors] = useState<ValidationErrors>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})

  const validateField = useCallback((name: string, value: any) => {
    const fieldData = { ...data, [name]: value }
    const fieldErrors = validator.validate(fieldData)
    
    setErrors(prev => ({
      ...prev,
      [name]: fieldErrors[name]
    }))
    
    return !fieldErrors[name]
  }, [data, validator])

  const validateForm = useCallback(() => {
    const formErrors = validator.validate(data)
    setErrors(formErrors)
    return Object.keys(formErrors).length === 0
  }, [data, validator])

  const updateField = useCallback((name: string, value: any) => {
    setData(prev => ({ ...prev, [name]: value }))
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[name]
        return newErrors
      })
    }
  }, [errors])

  const touchField = useCallback((name: string) => {
    setTouched(prev => ({ ...prev, [name]: true }))
  }, [])

  const resetForm = useCallback(() => {
    setData(initialData)
    setErrors({})
    setTouched({})
  }, [initialData])

  return {
    data,
    errors,
    touched,
    updateField,
    touchField,
    validateField,
    validateForm,
    resetForm,
    isValid: Object.keys(errors).length === 0,
    isDirty: Object.keys(touched).length > 0
  }
}

// Debounced validation for real-time feedback
export function useDebouncedValidation(
  callback: (value: any) => void,
  delay: number = 300
) {
  const timeoutRef = useRef<NodeJS.Timeout>()

  return useCallback((value: any) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    
    timeoutRef.current = setTimeout(() => {
      callback(value)
    }, delay)
  }, [callback, delay])
}

// Utility functions for common validation scenarios
export function validateEmailField(email: string): string | null {
  const errors = validateEmail(email)
  return errors.email || null
}

export function validatePasswordField(password: string): string | null {
  const errors = validatePassword(password)
  return errors.password || null
}

export function validateLoginFormData(email: string, password: string): ValidationErrors {
  return validateLoginForm(email, password)
}

// Async validation support
export interface AsyncValidationRule<T = any> {
  validate: (value: T) => Promise<boolean>
  message: string
}

export class AsyncFormValidator extends FormValidator {
  private asyncFields: Map<string, AsyncValidationRule[]> = new Map()

  addAsyncField(name: string, rules: AsyncValidationRule[]): AsyncFormValidator {
    this.asyncFields.set(name, rules)
    return this
  }

  async validateAsync(data: Record<string, any>): Promise<ValidationErrors> {
    // First run synchronous validation
    const syncErrors = this.validate(data)

    // Then run async validation for fields without sync errors
    const asyncErrors: ValidationErrors = {}
    
    for (const [fieldName, rules] of this.asyncFields) {
      if (syncErrors[fieldName]) continue // Skip if sync validation failed
      
      const value = data[fieldName]
      for (const rule of rules) {
        try {
          const isValid = await rule.validate(value)
          if (!isValid) {
            asyncErrors[fieldName] = rule.message
            break // Take first async error
          }
        } catch (error) {
          asyncErrors[fieldName] = 'Validation error occurred'
          break
        }
      }
    }

    return { ...syncErrors, ...asyncErrors }
  }
}

import { useState, useCallback, useRef } from 'react'