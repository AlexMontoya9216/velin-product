# Data Connector Backend System Design

## Overview

The Data Connector Backend System is a comprehensive backend infrastructure built on Supabase Edge Functions, database triggers, and external automation platforms. It provides real-time data collection, processing, and distribution capabilities that supply business metrics and variables to the Velin web application through webhooks, API integrations, and Make.com automation workflows.

## Architecture

### System Architecture
```
External Data Sources → Make.com Workflows → Webhook Handlers → Data Processors → Metric Engine → Real-time Updates
        ↓                      ↓                ↓                ↓               ↓                ↓
   (Salesforce,          (Automation        (Supabase        (Transform      (Calculate      (WebSocket/
    HubSpot,              Workflows)         Edge             & Validate       Metrics)        Realtime)
    Stripe, etc.)                           Functions)        Data)
```

### Data Flow Architecture
```
Raw External Data → Webhook Validation → Data Transformation → Variable Storage → Metric Calculation → Snapshot Creation → Frontend Update
        ↓                    ↓                    ↓                   ↓                ↓                   ↓                ↓
   JSON Payloads      Authentication      Standardization      Database         Formula Engine      Historical Data    Real-time UI
```

### Component Architecture
```
Data Connector Backend
├── Webhook Handlers (Supabase Edge Functions)
│   ├── Salesforce Webhook Handler
│   ├── HubSpot Webhook Handler
│   ├── Stripe Webhook Handler
│   ├── Google Analytics Handler
│   └── Make.com Trigger Handler
├── Data Processing Engine
│   ├── Data Transformer
│   ├── Data Validator
│   ├── Conflict Resolver
│   └── Audit Logger
├── Metric Calculation Engine
│   ├── Formula Processor
│   ├── Dependency Manager
│   ├── Calculation Scheduler
│   └── Snapshot Manager
├── Real-time Distribution
│   ├── WebSocket Manager
│   ├── Subscription Handler
│   └── Broadcast System
└── Monitoring & Logging
    ├── Health Checks
    ├── Error Handler
    ├── Alert System
    └── Performance Monitor
```

## Database Schema Design

### Core Tables

#### Variables Table
```sql
CREATE TABLE variables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  initiative_id UUID REFERENCES initiatives(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  value NUMERIC NOT NULL,
  format TEXT NOT NULL, -- 'currency', 'percentage', 'number', 'integer'
  unit TEXT, -- 'USD', '%', 'count', etc.
  definition TEXT,
  category TEXT, -- 'revenue', 'marketing', 'sales', 'finance'
  is_global BOOLEAN DEFAULT false,
  source_connector TEXT, -- 'salesforce', 'hubspot', 'stripe', etc.
  source_record_id TEXT, -- External system record ID
  last_updated_by TEXT, -- Connector or user ID
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### Metrics Table
```sql
CREATE TABLE metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  initiative_id UUID REFERENCES initiatives(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  value NUMERIC NOT NULL,
  format TEXT NOT NULL,
  category TEXT,
  calculation_formula TEXT, -- Formula for derived metrics
  dependent_variables TEXT[], -- Array of variable names used in calculation
  last_calculated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### Metric Snapshots Table
```sql
CREATE TABLE metric_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  initiative_id UUID REFERENCES initiatives(id) ON DELETE CASCADE,
  metric_name TEXT NOT NULL,
  metric_value NUMERIC NOT NULL,
  snapshot_date DATE NOT NULL,
  snapshot_type TEXT DEFAULT 'daily', -- 'daily', 'weekly', 'monthly'
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(initiative_id, metric_name, snapshot_date, snapshot_type)
);
```

#### Connector Configurations Table
```sql
CREATE TABLE connector_configs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  connector_type TEXT NOT NULL, -- 'salesforce', 'hubspot', 'stripe', etc.
  name TEXT NOT NULL,
  api_credentials JSONB NOT NULL, -- Encrypted credentials
  webhook_url TEXT,
  webhook_secret TEXT,
  supported_variables TEXT[],
  sync_frequency_minutes INTEGER DEFAULT 60,
  is_active BOOLEAN DEFAULT true,
  last_sync_at TIMESTAMPTZ,
  last_sync_status TEXT, -- 'success', 'error', 'pending'
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### Data Sync Logs Table
```sql
CREATE TABLE data_sync_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  connector_id UUID REFERENCES connector_configs(id) ON DELETE CASCADE,
  sync_type TEXT NOT NULL, -- 'webhook', 'scheduled', 'manual'
  status TEXT NOT NULL, -- 'success', 'error', 'partial'
  records_processed INTEGER DEFAULT 0,
  records_failed INTEGER DEFAULT 0,
  error_details JSONB,
  execution_time_ms INTEGER,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);
```

## Webhook Handlers Design

### Supabase Edge Functions

#### Generic Webhook Handler Structure
```typescript
interface WebhookHandler {
  validateRequest(request: Request): Promise<boolean>
  parsePayload(request: Request): Promise<any>
  transformData(payload: any): Promise<Variable[]>
  processVariables(variables: Variable[]): Promise<void>
  triggerMetricCalculation(affectedVariables: string[]): Promise<void>
  logActivity(activity: SyncActivity): Promise<void>
}
```

#### Salesforce Webhook Handler
- **Endpoint**: `/functions/v1/webhooks/salesforce`
- **Authentication**: Salesforce webhook signature validation
- **Data Processing**: Transform Salesforce objects to variables
- **Supported Variables**: Revenue, Deals Closed, Win Rate, Pipeline Value

#### HubSpot Webhook Handler
- **Endpoint**: `/functions/v1/webhooks/hubspot`
- **Authentication**: HubSpot webhook signature validation
- **Data Processing**: Transform HubSpot contacts/deals to variables
- **Supported Variables**: Leads Qualified, CAC, MRR, Deal Amount

#### Stripe Webhook Handler
- **Endpoint**: `/functions/v1/webhooks/stripe`
- **Authentication**: Stripe webhook signature validation
- **Data Processing**: Transform Stripe events to financial variables
- **Supported Variables**: Revenue, MRR, ARR, Customer Count

#### Make.com Integration Handler
- **Endpoint**: `/functions/v1/webhooks/make`
- **Authentication**: API key validation
- **Data Processing**: Process batch data from Make.com workflows
- **Supported Operations**: Bulk variable updates, metric recalculation triggers

## Data Processing Engine

### Data Transformation Pipeline

#### Data Transformer
```typescript
interface DataTransformer {
  transformSalesforceData(payload: SalesforcePayload): Variable[]
  transformHubSpotData(payload: HubSpotPayload): Variable[]
  transformStripeData(payload: StripePayload): Variable[]
  transformGoogleAnalyticsData(payload: GAPayload): Variable[]
  standardizeFormat(value: any, format: string): number
  validateDataIntegrity(variables: Variable[]): ValidationResult
}
```

#### Data Validation Rules
- **Required Fields**: name, value, format validation
- **Data Types**: Numeric validation for values
- **Range Validation**: Logical bounds checking (e.g., percentages 0-100)
- **Format Consistency**: Ensure format matches value type
- **Duplicate Detection**: Prevent duplicate variable updates

#### Conflict Resolution Strategies
- **Last Writer Wins**: Most recent update takes precedence
- **Source Priority**: Prioritize certain connectors over others
- **Manual Override**: Allow manual values to override automated ones
- **Aggregation**: Combine values from multiple sources using formulas

## Metric Calculation Engine

### Formula Processing System

#### Formula Engine
```typescript
interface FormulaEngine {
  parseFormula(formula: string): ParsedFormula
  validateFormula(formula: string, availableVariables: string[]): boolean
  calculateMetric(formula: string, variables: Record<string, number>): number
  getDependencies(formula: string): string[]
  handleCalculationErrors(error: Error, context: CalculationContext): void
}
```

#### Supported Formula Operations
- **Basic Math**: +, -, *, /, ^
- **Functions**: SUM(), AVG(), MIN(), MAX(), COUNT()
- **Conditionals**: IF(), CASE()
- **Date Functions**: DAYS_BETWEEN(), MONTHS_BETWEEN()
- **Business Functions**: ROI(), GROWTH_RATE(), CONVERSION_RATE()

#### Dependency Management
- **Dependency Graph**: Track variable-metric relationships
- **Calculation Order**: Ensure proper calculation sequence
- **Circular Dependency Detection**: Prevent infinite calculation loops
- **Incremental Updates**: Only recalculate affected metrics

### Snapshot Management

#### Snapshot Creation Strategy
- **Scheduled Snapshots**: Daily, weekly, monthly automated snapshots
- **Event-Driven Snapshots**: Create snapshots on significant metric changes
- **Retention Policy**: Configurable retention periods for different snapshot types
- **Aggregation**: Roll up daily snapshots to weekly/monthly aggregates

#### Trend Calculation
```typescript
interface TrendCalculator {
  calculateTrend(snapshots: MetricSnapshot[]): TrendResult
  detectSeasonality(snapshots: MetricSnapshot[]): SeasonalityResult
  forecastTrend(snapshots: MetricSnapshot[], periods: number): ForecastResult
  identifyAnomalies(snapshots: MetricSnapshot[]): AnomalyResult[]
}
```

## Real-time Distribution System

### WebSocket Integration

#### Supabase Realtime
- **Channel Subscriptions**: Subscribe to variable/metric changes by initiative
- **Filtered Updates**: Only send relevant updates to subscribed clients
- **Connection Management**: Handle client connections and disconnections
- **Fallback Mechanisms**: Polling fallback for WebSocket failures

#### Broadcast Strategy
```typescript
interface RealtimeManager {
  broadcastVariableUpdate(variable: Variable): Promise<void>
  broadcastMetricUpdate(metric: Metric): Promise<void>
  subscribeToInitiative(clientId: string, initiativeId: string): void
  unsubscribeFromInitiative(clientId: string, initiativeId: string): void
  handleConnectionError(clientId: string, error: Error): void
}
```

## Error Handling and Monitoring

### Error Handling Strategy

#### Retry Mechanisms
- **Exponential Backoff**: Increasing delays between retry attempts
- **Maximum Retry Limits**: Prevent infinite retry loops
- **Dead Letter Queue**: Store failed messages for manual processing
- **Circuit Breaker**: Temporarily disable failing connectors

#### Error Classification
- **Transient Errors**: Network timeouts, temporary API limits
- **Permanent Errors**: Invalid credentials, malformed data
- **Business Logic Errors**: Calculation errors, validation failures
- **System Errors**: Database connection issues, function timeouts

### Monitoring and Alerting

#### Health Checks
- **Connector Health**: Monitor API connectivity and response times
- **Database Health**: Check database connection and query performance
- **Function Health**: Monitor Edge Function execution and error rates
- **Data Quality**: Monitor data completeness and accuracy

#### Alert System
```typescript
interface AlertManager {
  sendConnectorFailureAlert(connector: string, error: Error): Promise<void>
  sendDataQualityAlert(issue: DataQualityIssue): Promise<void>
  sendSystemHealthAlert(component: string, status: HealthStatus): Promise<void>
  configureAlertThresholds(thresholds: AlertThresholds): Promise<void>
}
```

## Security Considerations

### API Security
- **Authentication**: API key validation for all webhook endpoints
- **Authorization**: Role-based access control for configuration endpoints
- **Rate Limiting**: Prevent abuse and DoS attacks
- **Input Validation**: Sanitize all incoming data

### Data Security
- **Encryption at Rest**: Encrypt sensitive configuration data
- **Encryption in Transit**: HTTPS for all API communications
- **Credential Management**: Secure storage of API keys and secrets
- **Audit Logging**: Track all data access and modifications

### Webhook Security
- **Signature Validation**: Verify webhook signatures from external services
- **IP Whitelisting**: Restrict webhook sources to known IP ranges
- **Payload Validation**: Validate webhook payload structure and content
- **Replay Attack Prevention**: Use timestamps and nonces

## Performance Considerations

### Scalability Design
- **Horizontal Scaling**: Edge Functions auto-scale with demand
- **Database Optimization**: Proper indexing and query optimization
- **Caching Strategy**: Cache frequently accessed variables and metrics
- **Batch Processing**: Process multiple records efficiently

### Optimization Strategies
- **Connection Pooling**: Reuse database connections
- **Async Processing**: Non-blocking webhook processing
- **Data Compression**: Compress large payloads
- **Query Optimization**: Efficient database queries with proper indexes

### Performance Monitoring
- **Response Time Tracking**: Monitor webhook and API response times
- **Throughput Monitoring**: Track records processed per second
- **Resource Usage**: Monitor CPU, memory, and database usage
- **Bottleneck Identification**: Identify and resolve performance bottlenecks