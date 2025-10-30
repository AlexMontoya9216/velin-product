// HubSpot webhook handler for marketing and sales data

import { BaseWebhookHandler } from './base-handler'
import { 
  WebhookPayload, 
  HubSpotWebhookPayload, 
  Variable, 
  VariableFormat,
  VariableCategory 
} from '@/lib/types/data-connector'

export class HubSpotWebhookHandler extends BaseWebhookHandler {
  constructor() {
    super('hubspot')
  }

  async validateRequest(request: Request): Promise<boolean> {
    try {
      // Check HTTP method
      if (request.method !== 'POST') {
        return false
      }

      // Check Content-Type
      const contentType = request.headers.get('content-type')
      if (!contentType?.includes('application/json')) {
        return false
      }

      // Get connector config for signature validation
      const config = await this.getConnectorConfig()
      if (!config || !config.webhook_secret) {
        console.error('No HubSpot webhook secret configured')
        return false
      }

      // Validate HubSpot signature if present
      const signature = request.headers.get('x-hubspot-signature-v3')
      if (signature) {
        const body = await request.text()
        return this.validateHubSpotSignature(body, signature, config.webhook_secret)
      }

      // If no signature, check for API key in headers
      const apiKey = request.headers.get('x-api-key')
      return apiKey === config.api_credentials.api_key

    } catch (error) {
      console.error('Error validating HubSpot request:', error)
      return false
    }
  }

  async parsePayload(request: Request): Promise<HubSpotWebhookPayload> {
    try {
      const body = await request.json()
      
      // HubSpot webhook format
      const firstEvent = body[0] || body
      
      return {
        source: 'hubspot',
        timestamp: new Date().toISOString(),
        data: {
          objectType: firstEvent.objectType || 'contact',
          objectId: firstEvent.objectId || firstEvent.vid || firstEvent.dealId,
          properties: firstEvent.properties || firstEvent.propertyChanges || {},
          eventType: this.inferEventType(firstEvent),
        },
        signature: request.headers.get('x-hubspot-signature-v3') || undefined,
      }
    } catch (error) {
      throw new Error(`Failed to parse HubSpot payload: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  async transformData(payload: HubSpotWebhookPayload): Promise<Variable[]> {
    const variables: Variable[] = []
    const { objectType, properties, objectId } = payload.data

    try {
      switch (objectType.toLowerCase()) {
        case 'contact':
          variables.push(...this.transformContactData(properties, objectId))
          break
        case 'deal':
          variables.push(...this.transformDealData(properties, objectId))
          break
        case 'company':
          variables.push(...this.transformCompanyData(properties, objectId))
          break
        default:
          console.warn(`Unsupported HubSpot object type: ${objectType}`)
      }

      // Validate all variables before returning
      const validVariables = variables.filter(variable => {
        const validation = this.validateVariable(variable)
        if (!validation.isValid) {
          console.error(`Invalid variable ${variable.name}:`, validation.errors)
          return false
        }
        return true
      })

      return validVariables

    } catch (error) {
      console.error('Error transforming HubSpot data:', error)
      throw error
    }
  }

  // Transform Contact data to variables
  private transformContactData(properties: Record<string, any>, objectId: string): Variable[] {
    const variables: Variable[] = []

    // Lead qualification
    if (properties.lifecyclestage === 'marketingqualifiedlead' || properties.lifecyclestage === 'salesqualifiedlead') {
      variables.push({
        id: '',
        name: 'Leads Qualified',
        value: 1,
        format: 'integer' as VariableFormat,
        unit: 'count',
        definition: 'Number of qualified leads from HubSpot',
        category: 'marketing' as VariableCategory,
        is_global: true,
        source_connector: 'hubspot',
        source_record_id: objectId,
      })
    }

    // Lead source attribution
    if (properties.hs_analytics_source) {
      variables.push({
        id: '',
        name: `Leads from ${properties.hs_analytics_source}`,
        value: 1,
        format: 'integer' as VariableFormat,
        unit: 'count',
        definition: `Number of leads from ${properties.hs_analytics_source}`,
        category: 'marketing' as VariableCategory,
        is_global: false,
        source_connector: 'hubspot',
        source_record_id: objectId,
      })
    }

    // Customer Acquisition Cost (if available)
    if (properties.hs_calculated_merged_vids && properties.total_revenue) {
      const totalRevenue = this.normalizeNumber(properties.total_revenue)
      if (totalRevenue > 0) {
        // Simplified CAC calculation - would need more sophisticated logic in production
        const estimatedCAC = totalRevenue * 0.2 // Assume 20% of revenue as acquisition cost
        variables.push({
          id: '',
          name: 'CAC',
          value: estimatedCAC,
          format: 'currency' as VariableFormat,
          unit: 'USD',
          definition: 'Customer Acquisition Cost from HubSpot',
          category: 'marketing' as VariableCategory,
          is_global: true,
          source_connector: 'hubspot',
          source_record_id: objectId,
        })
      }
    }

    return variables
  }

  // Transform Deal data to variables
  private transformDealData(properties: Record<string, any>, objectId: string): Variable[] {
    const variables: Variable[] = []

    // Deal amount for revenue tracking
    if (properties.amount !== undefined && properties.amount !== null) {
      variables.push({
        id: '',
        name: 'Revenue',
        value: this.normalizeNumber(properties.amount),
        format: 'currency' as VariableFormat,
        unit: 'USD',
        definition: 'Revenue from HubSpot deals',
        category: 'revenue' as VariableCategory,
        is_global: true,
        source_connector: 'hubspot',
        source_record_id: objectId,
      })
    }

    // Closed won deals
    if (properties.dealstage === 'closedwon' || properties.hs_is_closed_won === 'true') {
      variables.push({
        id: '',
        name: 'Deals Closed',
        value: 1,
        format: 'integer' as VariableFormat,
        unit: 'count',
        definition: 'Number of closed won deals',
        category: 'sales' as VariableCategory,
        is_global: true,
        source_connector: 'hubspot',
        source_record_id: objectId,
      })
    }

    // Monthly Recurring Revenue (MRR)
    if (properties.hs_mrr !== undefined && properties.hs_mrr !== null) {
      variables.push({
        id: '',
        name: 'MRR',
        value: this.normalizeNumber(properties.hs_mrr),
        format: 'currency' as VariableFormat,
        unit: 'USD',
        definition: 'Monthly Recurring Revenue from HubSpot',
        category: 'revenue' as VariableCategory,
        is_global: true,
        source_connector: 'hubspot',
        source_record_id: objectId,
      })
    }

    // Annual Recurring Revenue (ARR)
    if (properties.hs_arr !== undefined && properties.hs_arr !== null) {
      variables.push({
        id: '',
        name: 'ARR',
        value: this.normalizeNumber(properties.hs_arr),
        format: 'currency' as VariableFormat,
        unit: 'USD',
        definition: 'Annual Recurring Revenue from HubSpot',
        category: 'revenue' as VariableCategory,
        is_global: true,
        source_connector: 'hubspot',
        source_record_id: objectId,
      })
    }

    // Deal pipeline value for open deals
    if (properties.amount && properties.dealstage && !['closedwon', 'closedlost'].includes(properties.dealstage)) {
      variables.push({
        id: '',
        name: 'Pipeline Value',
        value: this.normalizeNumber(properties.amount),
        format: 'currency' as VariableFormat,
        unit: 'USD',
        definition: 'Total value of open deals in pipeline',
        category: 'sales' as VariableCategory,
        is_global: true,
        source_connector: 'hubspot',
        source_record_id: objectId,
      })
    }

    return variables
  }

  // Transform Company data to variables
  private transformCompanyData(properties: Record<string, any>, objectId: string): Variable[] {
    const variables: Variable[] = []

    // Annual revenue
    if (properties.annualrevenue !== undefined && properties.annualrevenue !== null) {
      variables.push({
        id: '',
        name: 'Account Revenue',
        value: this.normalizeNumber(properties.annualrevenue),
        format: 'currency' as VariableFormat,
        unit: 'USD',
        definition: 'Annual revenue from company records',
        category: 'revenue' as VariableCategory,
        is_global: true,
        source_connector: 'hubspot',
        source_record_id: objectId,
      })
    }

    // Number of employees
    if (properties.numberofemployees) {
      variables.push({
        id: '',
        name: 'Company Size',
        value: this.normalizeNumber(properties.numberofemployees),
        format: 'integer' as VariableFormat,
        unit: 'employees',
        definition: 'Number of employees at company',
        category: 'sales' as VariableCategory,
        is_global: false,
        source_connector: 'hubspot',
        source_record_id: objectId,
      })
    }

    return variables
  }

  // Validate HubSpot-specific signature
  private validateHubSpotSignature(payload: string, signature: string, secret: string): boolean {
    try {
      // HubSpot uses SHA256 HMAC with specific format
      const crypto = require('crypto')
      const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(payload)
        .digest('hex')
      
      // HubSpot signature format: sha256=<hash>
      const hubspotSignature = signature.replace('sha256=', '')
      
      return crypto.timingSafeEqual(
        Buffer.from(hubspotSignature, 'hex'),
        Buffer.from(expectedSignature, 'hex')
      )
    } catch (error) {
      console.error('Error validating HubSpot signature:', error)
      return false
    }
  }

  // Infer event type from HubSpot payload
  private inferEventType(event: any): 'contact.creation' | 'deal.creation' | 'contact.propertyChange' | 'deal.propertyChange' {
    if (event.subscriptionType) {
      return event.subscriptionType
    }
    
    if (event.eventType) {
      return event.eventType
    }

    // Default based on object type and presence of properties
    if (event.objectType === 'contact') {
      return event.propertyChanges ? 'contact.propertyChange' : 'contact.creation'
    } else if (event.objectType === 'deal') {
      return event.propertyChanges ? 'deal.propertyChange' : 'deal.creation'
    }

    return 'contact.propertyChange'
  }

  // Handle rate limiting specific to HubSpot
  protected async checkRateLimit(identifier: string): Promise<boolean> {
    // HubSpot has specific rate limits
    // Implement Redis-based rate limiting here
    // For now, always allow
    return true
  }
}

// Export factory function for Supabase Edge Function
export function createHubSpotHandler() {
  return new HubSpotWebhookHandler()
}