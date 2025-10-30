// Base webhook handler framework for data connector backend

import { 
  WebhookHandler, 
  WebhookPayload, 
  ProcessingResult, 
  ProcessingError, 
  SyncActivity,
  DataSyncLog,
  ConnectorConfig,
  Variable,
  SyncType,
  SyncStatus
} from '@/lib/types/data-connector'
import { createClient } from '@/lib/supabase/server'

export abstract class BaseWebhookHandler implements WebhookHandler {
  protected connectorType: string
  protected supabase: ReturnType<typeof createClient>

  constructor(connectorType: string) {
    this.connectorType = connectorType
    this.supabase = createClient()
  }

  // Abstract methods that must be implemented by specific handlers
  abstract validateRequest(request: Request): Promise<boolean>
  abstract parsePayload(request: Request): Promise<WebhookPayload>
  abstract transformData(payload: WebhookPayload): Promise<Variable[]>

  // Common processing logic
  async processPayload(payload: WebhookPayload): Promise<ProcessingResult> {
    const startTime = Date.now()
    const result: ProcessingResult = {
      success: false,
      variables_created: 0,
      variables_updated: 0,
      metrics_calculated: 0,
      errors: [],
      execution_time_ms: 0,
    }

    try {
      // Transform external data to variables
      const variables = await this.transformData(payload)
      
      if (variables.length === 0) {
        result.success = true
        result.execution_time_ms = Date.now() - startTime
        return result
      }

      // Process each variable
      for (const variable of variables) {
        try {
          const processed = await this.processVariable(variable)
          if (processed.created) {
            result.variables_created++
          } else {
            result.variables_updated++
          }
        } catch (error) {
          result.errors.push({
            type: 'database',
            message: error instanceof Error ? error.message : 'Unknown database error',
            variable_name: variable.name,
            details: error,
          })
        }
      }

      // Trigger metric calculations for affected variables
      const variableNames = variables.map(v => v.name)
      const metricsCalculated = await this.triggerMetricCalculations(variableNames)
      result.metrics_calculated = metricsCalculated

      result.success = result.errors.length === 0
      result.execution_time_ms = Date.now() - startTime

    } catch (error) {
      result.errors.push({
        type: 'transformation',
        message: error instanceof Error ? error.message : 'Unknown transformation error',
        details: error,
      })
      result.execution_time_ms = Date.now() - startTime
    }

    return result
  }

  // Process individual variable (create or update)
  protected async processVariable(variable: Variable): Promise<{ created: boolean }> {
    const { data: existing } = await this.supabase
      .from('variables')
      .select('id, value, updated_at')
      .eq('name', variable.name)
      .eq('source_connector', variable.source_connector || this.connectorType)
      .maybeSingle()

    if (existing) {
      // Update existing variable
      const { error } = await this.supabase
        .from('variables')
        .update({
          value: variable.value,
          format: variable.format,
          unit: variable.unit,
          definition: variable.definition,
          category: variable.category,
          source_record_id: variable.source_record_id,
          last_updated_by: variable.source_connector || this.connectorType,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id)

      if (error) throw error
      return { created: false }
    } else {
      // Create new variable
      const { error } = await this.supabase
        .from('variables')
        .insert({
          ...variable,
          source_connector: variable.source_connector || this.connectorType,
          last_updated_by: variable.source_connector || this.connectorType,
        })

      if (error) throw error
      return { created: true }
    }
  }

  // Trigger metric calculations for variables that changed
  protected async triggerMetricCalculations(variableNames: string[]): Promise<number> {
    if (variableNames.length === 0) return 0

    try {
      // Find metrics that depend on these variables
      const { data: metrics } = await this.supabase
        .from('metrics')
        .select('id, name, calculation_formula, dependent_variables')
        .overlaps('dependent_variables', variableNames)

      if (!metrics || metrics.length === 0) return 0

      let calculatedCount = 0
      
      for (const metric of metrics) {
        try {
          await this.calculateMetric(metric.id, metric.calculation_formula, metric.dependent_variables)
          calculatedCount++
        } catch (error) {
          console.error(`Failed to calculate metric ${metric.name}:`, error)
        }
      }

      return calculatedCount
    } catch (error) {
      console.error('Error triggering metric calculations:', error)
      return 0
    }
  }

  // Calculate individual metric (placeholder - will be enhanced with formula engine)
  protected async calculateMetric(metricId: string, formula: string, dependentVariables: string[]): Promise<void> {
    // Get current values for dependent variables
    const { data: variables } = await this.supabase
      .from('variables')
      .select('name, value')
      .in('name', dependentVariables)

    if (!variables || variables.length === 0) return

    // Simple calculation logic (will be enhanced with proper formula engine)
    const variableMap = variables.reduce((acc, v) => {
      acc[v.name] = v.value
      return acc
    }, {} as Record<string, number>)

    // For now, just sum the variables (placeholder logic)
    const calculatedValue = Object.values(variableMap).reduce((sum, val) => sum + val, 0)

    // Update metric
    await this.supabase
      .from('metrics')
      .update({
        value: calculatedValue,
        last_calculated_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', metricId)
  }

  // Log webhook activity
  async logActivity(activity: SyncActivity): Promise<void> {
    try {
      // Get connector config
      const { data: connector } = await this.supabase
        .from('connector_configs')
        .select('id')
        .eq('connector_type', this.connectorType)
        .single()

      if (!connector) {
        console.error(`No connector config found for type: ${this.connectorType}`)
        return
      }

      // Create sync log entry
      const logEntry: Partial<DataSyncLog> = {
        connector_id: connector.id,
        sync_type: activity.sync_type,
        status: activity.status,
        records_processed: activity.records_processed,
        records_failed: activity.records_failed,
        error_details: activity.error_details,
        execution_time_ms: activity.execution_time_ms,
        completed_at: new Date().toISOString(),
      }

      await this.supabase.from('data_sync_logs').insert(logEntry)

      // Update connector last sync status
      await this.supabase
        .from('connector_configs')
        .update({
          last_sync_at: new Date().toISOString(),
          last_sync_status: activity.status,
          error_message: activity.status === 'error' ? 
            JSON.stringify(activity.error_details) : null,
        })
        .eq('id', connector.id)

    } catch (error) {
      console.error('Error logging webhook activity:', error)
    }
  }

  // Validate webhook signature (common implementation)
  protected validateSignature(
    payload: string, 
    signature: string, 
    secret: string, 
    algorithm: string = 'sha256'
  ): boolean {
    try {
      const crypto = require('crypto')
      const expectedSignature = crypto
        .createHmac(algorithm, secret)
        .update(payload)
        .digest('hex')
      
      return crypto.timingSafeEqual(
        Buffer.from(signature),
        Buffer.from(expectedSignature)
      )
    } catch (error) {
      console.error('Error validating signature:', error)
      return false
    }
  }

  // Get connector configuration
  protected async getConnectorConfig(): Promise<ConnectorConfig | null> {
    try {
      const { data } = await this.supabase
        .from('connector_configs')
        .select('*')
        .eq('connector_type', this.connectorType)
        .eq('is_active', true)
        .single()

      return data
    } catch (error) {
      console.error(`Error getting connector config for ${this.connectorType}:`, error)
      return null
    }
  }

  // Validate variable data
  protected validateVariable(variable: Partial<Variable>): { isValid: boolean; errors: string[] } {
    const errors: string[] = []

    if (!variable.name || variable.name.trim().length === 0) {
      errors.push('Variable name is required')
    }

    if (variable.value === undefined || variable.value === null || isNaN(variable.value)) {
      errors.push('Variable value must be a valid number')
    }

    if (!variable.format || !['currency', 'percentage', 'number', 'integer'].includes(variable.format)) {
      errors.push('Variable format must be one of: currency, percentage, number, integer')
    }

    if (variable.category && !['revenue', 'marketing', 'sales', 'finance', 'operations'].includes(variable.category)) {
      errors.push('Variable category must be one of: revenue, marketing, sales, finance, operations')
    }

    return {
      isValid: errors.length === 0,
      errors,
    }
  }

  // Handle errors and create processing error objects
  protected createProcessingError(
    type: ProcessingError['type'],
    message: string,
    details?: any,
    variableName?: string,
    metricName?: string
  ): ProcessingError {
    return {
      type,
      message,
      details,
      variable_name: variableName,
      metric_name: metricName,
    }
  }

  // Rate limiting check (placeholder)
  protected async checkRateLimit(identifier: string): Promise<boolean> {
    // Implement rate limiting logic here
    // For now, always allow
    return true
  }

  // Sanitize and normalize data
  protected sanitizeString(value: any): string {
    if (typeof value !== 'string') {
      value = String(value)
    }
    return value.trim().substring(0, 255) // Limit length and trim
  }

  protected normalizeNumber(value: any): number {
    const num = parseFloat(value)
    return isNaN(num) ? 0 : num
  }

  // Common response helpers
  protected createSuccessResponse(result: ProcessingResult): Response {
    return new Response(JSON.stringify({
      success: true,
      message: 'Webhook processed successfully',
      data: {
        variables_created: result.variables_created,
        variables_updated: result.variables_updated,
        metrics_calculated: result.metrics_calculated,
        execution_time_ms: result.execution_time_ms,
      }
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    })
  }

  protected createErrorResponse(message: string, status: number = 400, errors?: ProcessingError[]): Response {
    return new Response(JSON.stringify({
      success: false,
      message,
      errors: errors?.map(e => ({
        type: e.type,
        message: e.message,
        variable_name: e.variable_name,
        metric_name: e.metric_name,
      }))
    }), {
      status,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}