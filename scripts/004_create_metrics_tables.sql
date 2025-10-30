-- Create tables for variables, metrics, and trends

-- Variables table - Store Canvas variables
CREATE TABLE IF NOT EXISTS variables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  initiative_id UUID REFERENCES initiatives(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  value NUMERIC NOT NULL,
  format TEXT NOT NULL, -- 'currency', 'percent', 'number'
  unit TEXT, -- '$', '%', etc.
  definition TEXT,
  category TEXT, -- 'marketing', 'sales', 'finance', 'operations'
  is_global BOOLEAN DEFAULT false, -- true for global variables, false for initiative-specific
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(initiative_id, name)
);

-- Metrics table - Store calculated metrics
CREATE TABLE IF NOT EXISTS metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  initiative_id UUID REFERENCES initiatives(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  value NUMERIC NOT NULL,
  format TEXT NOT NULL,
  category TEXT, -- 'revenue', 'margin', 'quantity', 'roi', etc.
  calculation_formula TEXT, -- Store the formula used to calculate this metric
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Metric snapshots table - Store historical data for trends
CREATE TABLE IF NOT EXISTS metric_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  initiative_id UUID REFERENCES initiatives(id) ON DELETE CASCADE,
  metric_name TEXT NOT NULL,
  metric_value NUMERIC NOT NULL,
  snapshot_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(initiative_id, metric_name, snapshot_date)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_variables_initiative ON variables(initiative_id);
CREATE INDEX IF NOT EXISTS idx_variables_global ON variables(is_global);
CREATE INDEX IF NOT EXISTS idx_metrics_initiative ON metrics(initiative_id);
CREATE INDEX IF NOT EXISTS idx_metrics_category ON metrics(category);
CREATE INDEX IF NOT EXISTS idx_snapshots_initiative ON metric_snapshots(initiative_id);
CREATE INDEX IF NOT EXISTS idx_snapshots_date ON metric_snapshots(snapshot_date);

-- Enable Row Level Security
ALTER TABLE variables ENABLE ROW LEVEL SECURITY;
ALTER TABLE metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE metric_snapshots ENABLE ROW LEVEL SECURITY;

-- Create RLS policies (allow all for now, can be restricted later)
CREATE POLICY "Allow all operations on variables" ON variables FOR ALL USING (true);
CREATE POLICY "Allow all operations on metrics" ON metrics FOR ALL USING (true);
CREATE POLICY "Allow all operations on metric_snapshots" ON metric_snapshots FOR ALL USING (true);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_variables_updated_at BEFORE UPDATE ON variables
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_metrics_updated_at BEFORE UPDATE ON metrics
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
