-- Seed team members
INSERT INTO team_members (id, name, role, avatar) VALUES
  ('sarah-chen', 'Sarah Chen', 'Marketing Lead', 'SC'),
  ('marcus-rodriguez', 'Marcus Rodriguez', 'Sales Director', 'MR'),
  ('emily-watson', 'Emily Watson', 'Product Manager', 'EW')
ON CONFLICT (id) DO NOTHING;
