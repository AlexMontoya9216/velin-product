-- Seed sample initiative
INSERT INTO initiatives (id, name, budget, goal_variable, goal_target, expected_roi, start_date, target_date, status)
VALUES (
  'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  'Q1 Revenue Growth',
  150000,
  'Revenue',
  500000,
  233,
  '2024-01-01',
  '2024-03-31',
  'active'
)
ON CONFLICT (id) DO NOTHING;
