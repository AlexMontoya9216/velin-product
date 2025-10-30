-- Seed global Canvas variables

INSERT INTO variables (name, value, format, unit, definition, category, is_global) VALUES
  ('CAC', 2400, 'currency', '$', 'Customer Acquisition Cost - Average cost to acquire one customer', 'marketing', true),
  ('Win Rate', 28.5, 'percent', '%', 'Percentage of qualified leads that convert to customers', 'sales', true),
  ('Leads Qualified', 450, 'number', '', 'Number of qualified leads in the pipeline', 'marketing', true),
  ('Deals Closed', 140, 'number', '', 'Total number of deals successfully closed', 'sales', true),
  ('Revenue', 350000, 'currency', '$', 'Total revenue generated', 'finance', true),
  ('Margin', 42.3, 'percent', '%', 'Profit margin percentage', 'finance', true),
  ('Churn Rate', 5.2, 'percent', '%', 'Customer churn rate per month', 'operations', true),
  ('LTV', 12500, 'currency', '$', 'Customer Lifetime Value', 'finance', true),
  ('Conversion Rate', 3.8, 'percent', '%', 'Overall conversion rate from lead to customer', 'sales', true),
  ('Average Deal Amount', 3500, 'currency', '$', 'Average value per closed deal', 'sales', true),
  ('MRR', 45000, 'currency', '$', 'Monthly Recurring Revenue', 'finance', true),
  ('ARR', 540000, 'currency', '$', 'Annual Recurring Revenue', 'finance', true),
  ('Contribution Margin x Channel', 38.5, 'percent', '%', 'Contribution margin by marketing channel', 'marketing', true)
ON CONFLICT (initiative_id, name) DO NOTHING;
