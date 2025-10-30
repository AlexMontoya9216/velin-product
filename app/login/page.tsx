"use client"

import type React from "react"
import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { EnhancedInput, EnhancedCheckbox } from "@/components/ui/enhanced-input"
import { createClient } from "@/lib/supabase/client"
import { useGlobalLoading } from "@/components/global-loading-provider"
import { 
  validateEmailField, 
  validatePasswordField, 
  mapAuthError 
} from "@/lib/types/auth"

export default function LoginPage() {
  const router = useRouter()
  const { setLoading } = useGlobalLoading()
  
  // Form state
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [authError, setAuthError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isValidating, setIsValidating] = useState<{ email?: boolean; password?: boolean }>({})

  // Field validation handlers
  const handleEmailValidation = useCallback((value: string) => {
    setIsValidating(prev => ({ ...prev, email: true }))
    const error = validateEmailField(value)
    setErrors(prev => ({ ...prev, email: error || undefined }))
    setIsValidating(prev => ({ ...prev, email: false }))
  }, [])

  const handlePasswordValidation = useCallback((value: string) => {
    setIsValidating(prev => ({ ...prev, password: true }))
    const error = validatePasswordField(value)
    setErrors(prev => ({ ...prev, password: error || undefined }))
    setIsValidating(prev => ({ ...prev, password: false }))
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate form
    const emailError = validateEmailField(email)
    const passwordError = validatePasswordField(password)
    
    if (emailError || passwordError) {
      setErrors({ email: emailError || undefined, password: passwordError || undefined })
      return
    }

    setIsSubmitting(true)
    setLoading(true)
    setAuthError(null)

    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
        options: {
          emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || `${window.location.origin}/`,
        },
      })

      if (error) throw error

      // Small delay to ensure loader is visible
      await new Promise((resolve) => setTimeout(resolve, 300))
      router.push("/")
      router.refresh()
    } catch (error: unknown) {
      setAuthError(mapAuthError(error))
      setIsSubmitting(false)
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0D0D0D] px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[#D4AF37] mb-2">Velin</h1>
          <p className="text-[#C0C0C0]">Sign in to your workspace</p>
        </div>

        <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg p-8 shadow-lg">
          <form onSubmit={handleSubmit} className="space-y-6">
            <EnhancedInput
              id="email"
              type="email"
              label="Email address"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onValidate={handleEmailValidation}
              error={errors.email}
              isValidating={isValidating.email}
              required
              disabled={isSubmitting}
            />

            <EnhancedInput
              id="password"
              type="password"
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onValidate={handlePasswordValidation}
              error={errors.password}
              isValidating={isValidating.password}
              required
              disabled={isSubmitting}
            />

            {authError && (
              <div className="p-3 rounded-md bg-red-500/10 border border-red-500/30">
                <p className="text-sm text-red-400">{authError}</p>
              </div>
            )}

            <EnhancedCheckbox
              id="remember"
              label="Remember me"
              checked={rememberMe}
              onChange={setRememberMe}
              disabled={isSubmitting}
            />

            <Button
              type="submit"
              className="w-full bg-[#D4AF37] hover:bg-[#C19B2B] text-[#0D0D0D] font-medium"
              size="lg"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Signing in..." : "Sign in"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
