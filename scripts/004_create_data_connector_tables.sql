-- Create variables table for storing business metrics and variables
CREATE TABLE IF NOT EXISTS variables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  initiative_id UUID REFERENCES initiatives(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  value NUMERIC NOT NULL,
  format TEXT NOT NULL CHECK (format IN ('currency', 'percentage', 'number', 'integer')),
  unit TEXT, -- 'USD', '%', 'count', etc.
  definition TEXT,
  category TEXT CHECK (category IN ('revenue', 'marketing', 'sales', 'finance', 'operations')),
  is_global BOOLEAN DEFAULT false,
  source_connector TEXT, -- 'salesforce', 'hubspot', 'stripe', etc.
  source_record_id TEXT, -- External system record ID
  last_updated_by TEXT, -- Connector or user ID
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(name, initiative_id, source_connector)
);

-- Create metrics table for calculated business indicators
CREATE TABLE IF NOT EXISTS metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  initiative_id UUID REFERENCES initiatives(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  value NUMERIC NOT NULL,
  format TEXT NOT NULL CHECK (format IN ('currency', 'percentage', 'number', 'integer')),
  category TEXT CHECK (category IN ('performance', 'financial', 'operational', 'growth')),
  calculation_formula TEXT, -- Formula for derived metrics
  dependent_variables TEXT[], -- Array of variable names used in calculation
  last_calculated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(name, initiative_id)
);

-- Create metric_snapshots table for historical tracking
CREATE TABLE IF NOT EXISTS metric_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  initiative_id UUID REFERENCES initiatives(id) ON DELETE CASCADE,
  metric_name TEXT NOT NULL,
  metric_value NUMERIC NOT NULL,
  snapshot_date DATE NOT NULL,
  snapshot_type TEXT DEFAULT 'daily' CHECK (snapshot_type IN ('daily', 'weekly', 'monthly')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(initiative_id, metric_name, snapshot_date, snapshot_type)
);

-- Create connector_configs table for external data source configurations
CREATE TABLE IF NOT EXISTS connector_configs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  connector_type TEXT NOT NULL CHECK (connector_type IN ('salesforce', 'hubspot', 'stripe', 'google_analytics', 'facebook_ads', 'google_ads', 'quickbooks', 'pipedrive')),
  name TEXT NOT NULL,
  api_credentials JSONB NOT NULL, -- Encrypted credentials
  webhook_url TEXT,
  webhook_secret TEXT,
  supported_variables TEXT[],
  sync_frequency_minutes INTEGER DEFAULT 60,
  is_active BOOLEAN DEFAULT true,
  last_sync_at TIMESTAMPTZ,
  last_sync_status TEXT DEFAULT 'pending' CHECK (last_sync_status IN ('success', 'error', 'pending')),
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(connector_type, name)
);

-- Create data_sync_logs table for tracking sync activities
CREATE TABLE IF NOT EXISTS data_sync_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  connector_id UUID REFERENCES connector_configs(id) ON DELETE CASCADE,
  sync_type TEXT NOT NULL CHECK (sync_type IN ('webhook', 'scheduled', 'manual')),
  status TEXT NOT NULL CHECK (status IN ('success', 'error', 'partial')),
  records_processed INTEGER DEFAULT 0,
  records_failed INTEGER DEFAULT 0,
  error_details JSONB,
  execution_time_ms INTEGER,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_variables_initiative_id ON variables(initiative_id);
CREATE INDEX IF NOT EXISTS idx_variables_name ON variables(name);
CREATE INDEX IF NOT EXISTS idx_variables_category ON variables(category);
CREATE INDEX IF NOT EXISTS idx_variables_is_global ON variables(is_global);
CREATE INDEX IF NOT EXISTS idx_variables_source_connector ON variables(source_connector);
CREATE INDEX IF NOT EXISTS idx_variables_updated_at ON variables(updated_at);

CREATE INDEX IF NOT EXISTS idx_metrics_initiative_id ON metrics(initiative_id);
CREATE INDEX IF NOT EXISTS idx_metrics_name ON metrics(name);
CREATE INDEX IF NOT EXISTS idx_metrics_category ON metrics(category);
CREATE INDEX IF NOT EXISTS idx_metrics_last_calculated_at ON metrics(last_calculated_at);

CREATE INDEX IF NOT EXISTS idx_metric_snapshots_initiative_id ON metric_snapshots(initiative_id);
CREATE INDEX IF NOT EXISTS idx_metric_snapshots_metric_name ON metric_snapshots(metric_name);
CREATE INDEX IF NOT EXISTS idx_metric_snapshots_date ON metric_snapshots(snapshot_date);
CREATE INDEX IF NOT EXISTS idx_metric_snapshots_type ON metric_snapshots(snapshot_type);

CREATE INDEX IF NOT EXISTS idx_connector_configs_type ON connector_configs(connector_type);
CREATE INDEX IF NOT EXISTS idx_connector_configs_active ON connector_configs(is_active);
CREATE INDEX IF NOT EXISTS idx_connector_configs_last_sync ON connector_configs(last_sync_at);

CREATE INDEX IF NOT EXISTS idx_data_sync_logs_connector_id ON data_sync_logs(connector_id);
CREATE INDEX IF NOT EXISTS idx_data_sync_logs_status ON data_sync_logs(status);
CREATE INDEX IF NOT EXISTS idx_data_sync_logs_started_at ON data_sync_logs(started_at);

-- Enable Row Level Security
ALTER TABLE variables ENABLE ROW LEVEL SECURITY;
ALTER TABLE metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE metric_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE connector_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE data_sync_logs ENABLE ROW LEVEL SECURITY;

-- Create policies for data access
CREATE POLICY "Allow all on variables" ON variables FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on metrics" ON metrics FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on metric_snapshots" ON metric_snapshots FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on connector_configs" ON connector_configs FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on data_sync_logs" ON data_sync_logs FOR ALL USING (true) WITH CHECK (true);

-- Create database functions for common operations
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for automatic updated_at timestamps
CREATE TRIGGER update_variables_updated_at BEFORE UPDATE ON variables
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_metrics_updated_at BEFORE UPDATE ON metrics
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_connector_configs_updated_at BEFORE UPDATE ON connector_configs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to calculate metric trends
CREATE OR REPLACE FUNCTION calculate_metric_trend(
    p_initiative_id UUID,
    p_metric_name TEXT,
    p_days INTEGER DEFAULT 30
)
RETURNS TABLE(
    trend TEXT,
    change_percentage NUMERIC,
    snapshot_count INTEGER
) AS $$
DECLARE
    first_value NUMERIC;
    last_value NUMERIC;
    change_pct NUMERIC;
    trend_result TEXT;
    count_snapshots INTEGER;
BEGIN
    -- Get snapshots for the specified period
    SELECT COUNT(*) INTO count_snapshots
    FROM metric_snapshots 
    WHERE initiative_id = p_initiative_id 
    AND metric_name = p_metric_name
    AND snapshot_date >= CURRENT_DATE - INTERVAL '1 day' * p_days;
    
    IF count_snapshots < 2 THEN
        RETURN QUERY SELECT 'stable'::TEXT, 0::NUMERIC, count_snapshots;
        RETURN;
    END IF;
    
    -- Get first and last values
    SELECT metric_value INTO first_value
    FROM metric_snapshots 
    WHERE initiative_id = p_initiative_id 
    AND metric_name = p_metric_name
    AND snapshot_date >= CURRENT_DATE - INTERVAL '1 day' * p_days
    ORDER BY snapshot_date ASC
    LIMIT 1;
    
    SELECT metric_value INTO last_value
    FROM metric_snapshots 
    WHERE initiative_id = p_initiative_id 
    AND metric_name = p_metric_name
    AND snapshot_date >= CURRENT_DATE - INTERVAL '1 day' * p_days
    ORDER BY snapshot_date DESC
    LIMIT 1;
    
    -- Calculate percentage change
    IF first_value = 0 THEN
        change_pct := 0;
    ELSE
        change_pct := ((last_value - first_value) / first_value) * 100;
    END IF;
    
    -- Determine trend
    IF change_pct > 5 THEN
        trend_result := 'up';
    ELSIF change_pct < -5 THEN
        trend_result := 'down';
    ELSE
        trend_result := 'stable';
    END IF;
    
    RETURN QUERY SELECT trend_result, change_pct, count_snapshots;
END;
$$ LANGUAGE plpgsql;

-- Function to create metric snapshots
CREATE OR REPLACE FUNCTION create_metric_snapshot(
    p_initiative_id UUID,
    p_metric_name TEXT,
    p_metric_value NUMERIC,
    p_snapshot_date DATE DEFAULT CURRENT_DATE,
    p_snapshot_type TEXT DEFAULT 'daily'
)
RETURNS UUID AS $$
DECLARE
    snapshot_id UUID;
BEGIN
    INSERT INTO metric_snapshots (initiative_id, metric_name, metric_value, snapshot_date, snapshot_type)
    VALUES (p_initiative_id, p_metric_name, p_metric_value, p_snapshot_date, p_snapshot_type)
    ON CONFLICT (initiative_id, metric_name, snapshot_date, snapshot_type)
    DO UPDATE SET 
        metric_value = EXCLUDED.metric_value,
        created_at = NOW()
    RETURNING id INTO snapshot_id;
    
    RETURN snapshot_id;
END;
$$ LANGUAGE plpgsql;