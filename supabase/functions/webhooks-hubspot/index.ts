// Supabase Edge Function for HubSpot webhook handling

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

// Simplified HubSpot handler for Edge Function
class HubSpotWebhookHandler {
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
      const expectedKey = Deno.env.get('HUBSPOT_WEBHOOK_KEY')
      
      return apiKey === expectedKey
    } catch (error) {
      console.error('Error validating request:', error)
      return false
    }
  }

  async parsePayload(request: Request): Promise<any> {
    const body = await request.json()
    const firstEvent = body[0] || body
    
    return {
      source: 'hubspot',
      timestamp: new Date().toISOString(),
      data: {
        objectType: firstEvent.objectType || 'contact',
        objectId: firstEvent.objectId || firstEvent.vid || firstEvent.dealId || 'unknown',
        properties: firstEvent.properties || firstEvent.propertyChanges || {},
        eventType: firstEvent.subscriptionType || 'contact.propertyChange',
      },
    }
  }

  async transformData(payload: any): Promise<any[]> {
    const variables: any[] = []
    const { objectType, properties, objectId } = payload.data

    switch (objectType.toLowerCase()) {
      case 'contact':
        // Lead qualification
        if (properties.lifecyclestage === 'marketingqualifiedlead' || properties.lifecyclestage === 'salesqualifiedlead') {
          variables.push({
            name: 'Leads Qualified',
            value: 1,
            format: 'integer',
            unit: 'count',
            definition: 'Number of qualified leads from HubSpot',
            category: 'marketing',
            is_global: true,
            source_connector: 'hubspot',
            source_record_id: objectId,
          })
        }

        // Lead source attribution
        if (properties.hs_analytics_source) {
          variables.push({
            name: `Leads from ${properties.hs_analytics_source}`,
            value: 1,
            format: 'integer',
            unit: 'count',
            definition: `Number of leads from ${properties.hs_analytics_source}`,
            category: 'marketing',
            is_global: false,
            source_connector: 'hubspot',
            source_record_id: objectId,
          })
        }
        break

      case 'deal':
        // Deal amount for revenue
        if (properties.amount !== undefined && properties.amount !== null) {
          variables.push({
            name: 'Revenue',
            value: parseFloat(properties.amount) || 0,
            format: 'currency',
            unit: 'USD',
            definition: 'Revenue from HubSpot deals',
            category: 'revenue',
            is_global: true,
            source_connector: 'hubspot',
            source_record_id: objectId,
          })
        }

        // Closed won deals
        if (properties.dealstage === 'closedwon' || properties.hs_is_closed_won === 'true') {
          variables.push({
            name: 'Deals Closed',
            value: 1,
            format: 'integer',
            unit: 'count',
            definition: 'Number of closed won deals',
            category: 'sales',
            is_global: true,
            source_connector: 'hubspot',
            source_record_id: objectId,
          })
        }

        // MRR
        if (properties.hs_mrr !== undefined && properties.hs_mrr !== null) {
          variables.push({
            name: 'MRR',
            value: parseFloat(properties.hs_mrr) || 0,
            format: 'currency',
            unit: 'USD',
            definition: 'Monthly Recurring Revenue from HubSpot',
            category: 'revenue',
            is_global: true,
            source_connector: 'hubspot',
            source_record_id: objectId,
          })
        }
        break
    }

    return variables
  }

  async processVariable(variable: any): Promise<{ created: boolean }> {
    const { data: existing } = await this.supabase
      .from('variables')
      .select('id')
      .eq('name', variable.name)
      .eq('source_connector', 'hubspot')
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

  async processPayload(payload: any): Promise<any> {
    const startTime = Date.now()
    const result = {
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

  async logActivity(result: any): Promise<void> {
    try {
      const { data: connector } = await this.supabase
        .from('connector_configs')
        .select('id')
        .eq('connector_type', 'hubspot')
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
    const handler = new HubSpotWebhookHandler()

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