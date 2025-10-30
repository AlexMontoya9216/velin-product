// Authentication system types and interfaces

export interface LoginFormState {
  email: string
  password: string
  rememberMe: boolean
  showPassword: boolean
  isLoading: boolean
}

export interface ValidationErrors {
  email?: string
  password?: string
  general?: string
}

export interface AuthState {
  user: User | null
  session: Session | null
  isLoading: boolean
  error: string | null
}

export interface User {
  id: string
  email: string
  created_at: string
  updated_at: string
  user_metadata?: Record<string, any>
  app_metadata?: Record<string, any>
}

export interface Session {
  access_token: string
  refresh_token: string
  expires_in: number
  expires_at: number
  token_type: string
  user: User
}

export interface AuthError {
  message: string
  status?: number
  code?: string
}

export interface LoginCredentials {
  email: string
  password: string
  options?: {
    emailRedirectTo?: string
    captchaToken?: string
  }
}

export interface AuthResponse {
  user: User | null
  session: Session | null
  error: AuthError | null
}

export interface AuthContextType {
  user: User | null
  session: Session | null
  isLoading: boolean
  error: string | null
  signIn: (credentials: LoginCredentials) => Promise<AuthResponse>
  signOut: () => Promise<void>
  refreshSession: () => Promise<void>
}

// Validation constants and functions
export const AUTH_VALIDATION = {
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  MIN_PASSWORD_LENGTH: 8,
  MAX_EMAIL_LENGTH: 254,
  MAX_PASSWORD_LENGTH: 128,
} as const

export const AUTH_ERROR_MESSAGES = {
  EMAIL_REQUIRED: 'Email is required',
  EMAIL_INVALID: 'Please enter a valid email address',
  EMAIL_TOO_LONG: 'Email address is too long',
  PASSWORD_REQUIRED: 'Password is required',
  PASSWORD_TOO_SHORT: 'Password must be at least 8 characters',
  PASSWORD_TOO_LONG: 'Password is too long',
  INVALID_CREDENTIALS: 'Invalid email or password',
  NETWORK_ERROR: 'Connection error. Please try again.',
  UNKNOWN_ERROR: 'An unexpected error occurred',
  SESSION_EXPIRED: 'Your session has expired. Please sign in again.',
  ACCOUNT_LOCKED: 'Account temporarily locked. Please try again later.',
  TOO_MANY_ATTEMPTS: 'Too many login attempts. Please try again later.',
} as const

export const AUTH_ROUTES = {
  LOGIN: '/login',
  SIGNUP: '/signup',
  FORGOT_PASSWORD: '/forgot-password',
  DASHBOARD: '/',
  PROTECTED_ROUTES: ['/', '/initiatives', '/canvas', '/connectors'],
  PUBLIC_ROUTES: ['/login', '/signup', '/forgot-password'],
} as const

// Validation functions
export function validateEmail(email: string): ValidationErrors {
  const errors: ValidationErrors = {}
  
  if (!email) {
    errors.email = AUTH_ERROR_MESSAGES.EMAIL_REQUIRED
  } else if (email.length > AUTH_VALIDATION.MAX_EMAIL_LENGTH) {
    errors.email = AUTH_ERROR_MESSAGES.EMAIL_TOO_LONG
  } else if (!AUTH_VALIDATION.EMAIL_REGEX.test(email)) {
    errors.email = AUTH_ERROR_MESSAGES.EMAIL_INVALID
  }
  
  return errors
}

export function validatePassword(password: string): ValidationErrors {
  const errors: ValidationErrors = {}
  
  if (!password) {
    errors.password = AUTH_ERROR_MESSAGES.PASSWORD_REQUIRED
  } else if (password.length < AUTH_VALIDATION.MIN_PASSWORD_LENGTH) {
    errors.password = AUTH_ERROR_MESSAGES.PASSWORD_TOO_SHORT
  } else if (password.length > AUTH_VALIDATION.MAX_PASSWORD_LENGTH) {
    errors.password = AUTH_ERROR_MESSAGES.PASSWORD_TOO_LONG
  }
  
  return errors
}

export function validateLoginForm(email: string, password: string): ValidationErrors {
  return {
    ...validateEmail(email),
    ...validatePassword(password),
  }
}

// Error mapping function
export function mapAuthError(error: any): string {
  if (!error) return AUTH_ERROR_MESSAGES.UNKNOWN_ERROR
  
  const message = error.message?.toLowerCase() || ''
  
  if (message.includes('invalid login credentials') || 
      message.includes('invalid email or password')) {
    return AUTH_ERROR_MESSAGES.INVALID_CREDENTIALS
  }
  
  if (message.includes('network') || 
      message.includes('connection') || 
      message.includes('timeout')) {
    return AUTH_ERROR_MESSAGES.NETWORK_ERROR
  }
  
  if (message.includes('too many requests') || 
      message.includes('rate limit')) {
    return AUTH_ERROR_MESSAGES.TOO_MANY_ATTEMPTS
  }
  
  if (message.includes('session') || 
      message.includes('expired') || 
      message.includes('token')) {
    return AUTH_ERROR_MESSAGES.SESSION_EXPIRED
  }
  
  if (message.includes('locked') || 
      message.includes('disabled')) {
    return AUTH_ERROR_MESSAGES.ACCOUNT_LOCKED
  }
  
  // Return the original error message if it's user-friendly, otherwise use generic message
  if (error.message && error.message.length < 100 && !error.message.includes('stack')) {
    return error.message
  }
  
  return AUTH_ERROR_MESSAGES.UNKNOWN_ERROR
}

// Route protection utilities
export function isProtectedRoute(pathname: string): boolean {
  return AUTH_ROUTES.PROTECTED_ROUTES.some(route => 
    pathname === route || pathname.startsWith(route + '/')
  )
}

export function isPublicRoute(pathname: string): boolean {
  return AUTH_ROUTES.PUBLIC_ROUTES.some(route => 
    pathname === route || pathname.startsWith(route + '/')
  )
}

export function getRedirectPath(pathname: string, isAuthenticated: boolean): string | null {
  if (isAuthenticated && isPublicRoute(pathname)) {
    return AUTH_ROUTES.DASHBOARD
  }
  
  if (!isAuthenticated && isProtectedRoute(pathname)) {
    return AUTH_ROUTES.LOGIN
  }
  
  return null
}