// Supabase Edge Function for Salesforce webhook handling

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

// Import types (in a real implementation, these would be properly imported)
interface WebhookPayload {
  source: string
  timestamp: string
  data: any
  signature?: string
}

interface SalesforceWebhookPayload extends WebhookPayload {
  source: 'salesforce'
  data: {
    sobjectType: string
    recordId: string
    fields: Record<string, any>
    eventType: 'created' | 'updated' | 'deleted'
  }
}

interface Variable {
  id?: string
  name: string
  value: number
  format: 'currency' | 'percentage' | 'number' | 'integer'
  unit?: string
  definition?: string
  category?: 'revenue' | 'marketing' | 'sales' | 'finance' | 'operations'
  is_global: boolean
  source_connector?: string
  source_record_id?: string
}

interface ProcessingResult {
  success: boolean
  variables_created: number
  variables_updated: number
  metrics_calculated: number
  errors: any[]
  execution_time_ms: number
}

// Simplified Salesforce handler for Edge Function
class SalesforceWebhookHandler {
  private supabase: any

  constructor() {
    this.supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )
  }

  async validateRequest(request: Request): Promise<boolean> {
    try {
      if (request.method !== 'POST') return false
      
      const contentType = request.headers.get('content-type')
      if (!contentType?.includes('application/json')) return false

      // Get API key from headers for simple validation
      const apiKey = request.headers.get('x-api-key')
      const expectedKey = Deno.env.get('SALESFORCE_WEBHOOK_KEY')
      
      return apiKey === expectedKey
    } catch (error) {
      console.error('Error validating request:', error)
      return false
    }
  }

  async parsePayload(request: Request): Promise<SalesforceWebhookPayload> {
    const body = await request.json()
    
    return {
      source: 'salesforce',
      timestamp: new Date().toISOString(),
      data: {
        sobjectType: body.sobjectType || body.objectType || 'Unknown',
        recordId: body.recordId || body.id || 'unknown',
        fields: body.fields || body.data || body,
        eventType: body.eventType || 'updated',
      },
    }
  }

  async transformData(payload: SalesforceWebhookPayload): Promise<Variable[]> {
    const variables: Variable[] = []
    const { sobjectType, fields, recordId } = payload.data

    switch (sobjectType.toLowerCase()) {
      case 'opportunity':
        if (fields.Amount !== undefined && fields.Amount !== null) {
          variables.push({
            name: 'Revenue',
            value: parseFloat(fields.Amount) || 0,
            format: 'currency',
            unit: 'USD',
            definition: 'Revenue from closed opportunities',
            category: 'revenue',
            is_global: true,
            source_connector: 'salesforce',
            source_record_id: recordId,
          })
        }

        if (fields.StageName === 'Closed Won' || fields.IsWon === true) {
          variables.push({
            name: 'Deals Closed',
            value: 1,
            format: 'integer',
            unit: 'count',
            definition: 'Number of closed won opportunities',
            category: 'sales',
            is_global: true,
            source_connector: 'salesforce',
            source_record_id: recordId,
          })
        }
        break

      case 'lead':
        if (fields.Status === 'Qualified' || fields.IsConverted === true) {
          variables.push({
            name: 'Leads Qualified',
            value: 1,
            format: 'integer',
            unit: 'count',
            definition: 'Number of qualified leads',
            category: 'marketing',
            is_global: true,
            source_connector: 'salesforce',
            source_record_id: recordId,
          })
        }
        break
    }

    return variables
  }

  async processVariable(variable: Variable): Promise<{ created: boolean }> {
    const { data: existing } = await this.supabase
      .from('variables')
      .select('id')
      .eq('name', variable.name)
      .eq('source_connector', 'salesforce')
      .maybeSingle()

    if (existing) {
      await this.supabase
        .from('variables')
        .update({
          value: variable.value,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id)
      return { created: false }
    } else {
      await this.supabase
        .from('variables')
        .insert(variable)
      return { created: true }
    }
  }

  async processPayload(payload: SalesforceWebhookPayload): Promise<ProcessingResult> {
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
      const variables = await this.transformData(payload)
      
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
            message: error instanceof Error ? error.message : 'Unknown error',
            variable_name: variable.name,
          })
        }
      }

      result.success = result.errors.length === 0
      result.execution_time_ms = Date.now() - startTime

    } catch (error) {
      result.errors.push({
        type: 'transformation',
        message: error instanceof Error ? error.message : 'Unknown error',
      })
      result.execution_time_ms = Date.now() - startTime
    }

    return result
  }

  async logActivity(result: ProcessingResult): Promise<void> {
    try {
      const { data: connector } = await this.supabase
        .from('connector_configs')
        .select('id')
        .eq('connector_type', 'salesforce')
        .single()

      if (connector) {
        await this.supabase.from('data_sync_logs').insert({
          connector_id: connector.id,
          sync_type: 'webhook',
          status: result.success ? 'success' : 'error',
          records_processed: result.variables_created + result.variables_updated,
          records_failed: result.errors.length,
          error_details: result.errors.length > 0 ? { errors: result.errors } : null,
          execution_time_ms: result.execution_time_ms,
          completed_at: new Date().toISOString(),
        })
      }
    } catch (error) {
      console.error('Error logging activity:', error)
    }
  }
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-api-key',
      },
    })
  }

  try {
    const handler = new SalesforceWebhookHandler()

    // Validate request
    const isValid = await handler.validateRequest(req)
    if (!isValid) {
      return new Response(
        JSON.stringify({ success: false, message: 'Invalid request' }),
        { 
          status: 401,
          headers: { 'Content-Type': 'application/json' }
        }
      )
    }

    // Parse and process payload
    const payload = await handler.parsePayload(req)
    const result = await handler.processPayload(payload)

    // Log activity
    await handler.logActivity(result)

    // Return response
    return new Response(
      JSON.stringify({
        success: result.success,
        message: result.success ? 'Webhook processed successfully' : 'Webhook processing failed',
        data: {
          variables_created: result.variables_created,
          variables_updated: result.variables_updated,
          metrics_calculated: result.metrics_calculated,
          execution_time_ms: result.execution_time_ms,
        },
        errors: result.errors,
      }),
      {
        status: result.success ? 200 : 400,
        headers: { 
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        }
      }
    )

  } catch (error) {
    console.error('Webhook processing error:', error)
    
    return new Response(
      JSON.stringify({
        success: false,
        message: 'Internal server error',
        error: error instanceof Error ? error.message : 'Unknown error'
      }),
      {
        status: 500,
        headers: { 
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        }
      }
    )
  }
})