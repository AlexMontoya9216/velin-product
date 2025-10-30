// Core data connector types and interfaces

export type VariableFormat = 'currency' | 'percentage' | 'number' | 'integer'
export type VariableCategory = 'revenue' | 'marketing' | 'sales' | 'finance' | 'operations'
export type MetricCategory = 'performance' | 'financial' | 'operational' | 'growth'
export type SnapshotType = 'daily' | 'weekly' | 'monthly'
export type SyncStatus = 'success' | 'error' | 'pending'
export type SyncType = 'webhook' | 'scheduled' | 'manual'
export type ConnectorType = 'salesforce' | 'hubspot' | 'stripe' | 'google_analytics' | 'facebook_ads' | 'google_ads' | 'quickbooks' | 'pipedrive'
export type TrendDirection = 'up' | 'down' | 'stable'

export interface Variable {
  id: string
  initiative_id?: string
  name: string
  value: number
  format: VariableFormat
  unit?: string
  definition?: string
  category?: VariableCategory
  is_global: boolean
  source_connector?: string
  source_record_id?: string
  last_updated_by?: string
  created_at?: string
  updated_at?: string
}

export interface Metric {
  id: string
  initiative_id?: string
  name: string
  value: number
  format: VariableFormat
  category?: MetricCategory
  calculation_formula?: string
  dependent_variables?: string[]
  last_calculated_at?: string
  created_at?: string
  updated_at?: string
}

export interface MetricSnapshot {
  id: string
  initiative_id?: string
  metric_name: string
  metric_value: number
  snapshot_date: string
  snapshot_type: SnapshotType
  created_at?: string
}

export interface ConnectorConfig {
  id: string
  connector_type: ConnectorType
  name: string
  api_credentials: Record<string, any>
  webhook_url?: string
  webhook_secret?: string
  supported_variables: string[]
  sync_frequency_minutes: number
  is_active: boolean
  last_sync_at?: string
  last_sync_status: SyncStatus
  error_message?: string
  created_at?: string
  updated_at?: string
}

export interface DataSyncLog {
  id: string
  connector_id: string
  sync_type: SyncType
  status: SyncStatus
  records_processed: number
  records_failed: number
  error_details?: Record<string, any>
  execution_time_ms?: number
  started_at?: string
  completed_at?: string
}

export interface TrendResult {
  trend: TrendDirection
  change_percentage: number
  snapshot_count: number
}

// Webhook payload interfaces
export interface WebhookPayload {
  source: ConnectorType
  timestamp: string
  data: any
  signature?: string
}

export interface SalesforceWebhookPayload extends WebhookPayload {
  source: 'salesforce'
  data: {
    sobjectType: string
    recordId: string
    fields: Record<string, any>
    eventType: 'created' | 'updated' | 'deleted'
  }
}

export interface HubSpotWebhookPayload extends WebhookPayload {
  source: 'hubspot'
  data: {
    objectType: string
    objectId: string
    properties: Record<string, any>
    eventType: 'contact.creation' | 'deal.creation' | 'contact.propertyChange' | 'deal.propertyChange'
  }
}

export interface StripeWebhookPayload extends WebhookPayload {
  source: 'stripe'
  data: {
    id: string
    object: string
    type: string
    data: {
      object: Record<string, any>
      previous_attributes?: Record<string, any>
    }
  }
}

export interface MakeWebhookPayload extends WebhookPayload {
  source: 'make'
  data: {
    workflow_id: string
    execution_id: string
    variables: Variable[]
    metrics?: Metric[]
  }
}

// Data transformation interfaces
export interface DataTransformer {
  transformSalesforceData(payload: SalesforceWebhookPayload): Promise<Variable[]>
  transformHubSpotData(payload: HubSpotWebhookPayload): Promise<Variable[]>
  transformStripeData(payload: StripeWebhookPayload): Promise<Variable[]>
  transformMakeData(payload: MakeWebhookPayload): Promise<Variable[]>
  validateVariable(variable: Partial<Variable>): ValidationResult
}

export interface ValidationResult {
  isValid: boolean
  errors: string[]
  warnings?: string[]
}

export interface ValidationError {
  field: string
  message: string
  code: string
}

// Metric calculation interfaces
export interface FormulaEngine {
  parseFormula(formula: string): ParsedFormula
  validateFormula(formula: string, availableVariables: string[]): ValidationResult
  calculateMetric(formula: string, variables: Record<string, number>): number
  getDependencies(formula: string): string[]
}

export interface ParsedFormula {
  expression: string
  variables: string[]
  functions: string[]
  isValid: boolean
  errors?: string[]
}

export interface CalculationContext {
  initiative_id?: string
  metric_name: string
  formula: string
  variables: Record<string, number>
  timestamp: string
}

// Webhook handler interfaces
export interface WebhookHandler {
  validateRequest(request: Request): Promise<boolean>
  parsePayload(request: Request): Promise<WebhookPayload>
  processPayload(payload: WebhookPayload): Promise<ProcessingResult>
  logActivity(activity: SyncActivity): Promise<void>
}

export interface ProcessingResult {
  success: boolean
  variables_created: number
  variables_updated: number
  metrics_calculated: number
  errors: ProcessingError[]
  execution_time_ms: number
}

export interface ProcessingError {
  type: 'validation' | 'transformation' | 'database' | 'calculation'
  message: string
  details?: any
  variable_name?: string
  metric_name?: string
}

export interface SyncActivity {
  connector_id: string
  sync_type: SyncType
  status: SyncStatus
  records_processed: number
  records_failed: number
  error_details?: Record<string, any>
  execution_time_ms: number
}

// Real-time subscription interfaces
export interface RealtimeSubscription {
  client_id: string
  initiative_id?: string
  variable_names?: string[]
  metric_names?: string[]
  categories?: string[]
}

export interface RealtimeUpdate {
  type: 'variable_update' | 'metric_update' | 'metric_snapshot'
  initiative_id?: string
  data: Variable | Metric | MetricSnapshot
  timestamp: string
}

// Health check and monitoring interfaces
export interface HealthCheckResult {
  status: 'healthy' | 'degraded' | 'unhealthy'
  checks: {
    database: boolean
    connectors: ConnectorHealthStatus[]
    functions: boolean
    realtime: boolean
  }
  timestamp: string
  response_time_ms: number
}

export interface ConnectorHealthStatus {
  connector_type: ConnectorType
  name: string
  is_active: boolean
  last_sync_status: SyncStatus
  last_sync_at?: string
  response_time_ms?: number
  error_message?: string
}

// Configuration and setup interfaces
export interface ConnectorSetup {
  connector_type: ConnectorType
  name: string
  credentials: Record<string, string>
  webhook_config?: {
    url: string
    secret: string
  }
  sync_config: {
    frequency_minutes: number
    supported_variables: string[]
  }
}

export interface SystemConfiguration {
  connectors: ConnectorSetup[]
  metric_formulas: MetricFormula[]
  snapshot_schedules: SnapshotSchedule[]
  alert_thresholds: AlertThreshold[]
}

export interface MetricFormula {
  name: string
  formula: string
  category: MetricCategory
  format: VariableFormat
  dependent_variables: string[]
  description?: string
}

export interface SnapshotSchedule {
  metric_names: string[]
  snapshot_type: SnapshotType
  schedule_cron: string
  retention_days: number
}

export interface AlertThreshold {
  metric_name: string
  threshold_type: 'above' | 'below' | 'change_percentage'
  threshold_value: number
  alert_channels: string[]
}