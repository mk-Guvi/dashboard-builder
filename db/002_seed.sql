INSERT INTO metric (
  campaign_name, campaign_id, impressions, clicks, conversions, cost, ctr, cpc, cpa, roas,
  date, time, device_type, platform, country, region, city, age_group, gender
)
SELECT * FROM (VALUES
  ('Spring Sale', 'c-100', 12000, 340, 28, 420.50, 2.83, 1.24, 15.02, 3.4, '2026-03-01T00:00:00Z'::timestamptz, '09:00', 'mobile', 'instagram', 'US', 'CA', 'Los Angeles', '25-34', 'female'),
  ('Spring Sale', 'c-100', 9800, 210, 16, 310.00, 2.14, 1.48, 19.38, 2.7, '2026-03-02T00:00:00Z'::timestamptz, '11:30', 'desktop', 'google', 'US', 'NY', 'New York', '35-44', 'male'),
  ('Brand Lift', 'c-220', 25000, 610, 40, 880.00, 2.44, 1.44, 22.00, 2.1, '2026-03-03T00:00:00Z'::timestamptz, '14:15', 'mobile', 'facebook', 'UK', 'London', 'London', '18-24', 'female'),
  ('Brand Lift', 'c-220', 18000, 390, 22, 640.25, 2.17, 1.64, 29.10, 1.8, '2026-03-04T00:00:00Z'::timestamptz, '16:45', 'tablet', 'youtube', 'UK', 'London', 'Manchester', '25-34', 'male'),
  ('Retargeting', 'c-310', 6400, 280, 35, 210.00, 4.38, 0.75, 6.00, 5.2, '2026-03-05T00:00:00Z'::timestamptz, '10:05', 'desktop', 'google', 'IN', 'KA', 'Bengaluru', '25-34', 'female'),
  ('Retargeting', 'c-310', 7100, 305, 31, 240.75, 4.30, 0.79, 7.77, 4.8, '2026-03-06T00:00:00Z'::timestamptz, '19:20', 'mobile', 'instagram', 'IN', 'MH', 'Mumbai', '18-24', 'male'),
  ('Launch Week', 'c-410', 32000, 900, 70, 1500.00, 2.81, 1.67, 21.43, 3.1, '2026-03-07T00:00:00Z'::timestamptz, '08:40', 'desktop', 'linkedin', 'US', 'TX', 'Austin', '35-44', 'female'),
  ('Launch Week', 'c-410', 27500, 740, 55, 1320.40, 2.69, 1.78, 24.01, 2.9, '2026-03-08T00:00:00Z'::timestamptz, '13:10', 'mobile', 'facebook', 'US', 'WA', 'Seattle', '25-34', 'male'),
  ('Always On', 'c-510', 15000, 260, 12, 390.00, 1.73, 1.50, 32.50, 1.6, '2026-03-09T00:00:00Z'::timestamptz, '12:00', 'desktop', 'google', 'DE', 'BE', 'Berlin', '45-54', 'female'),
  ('Always On', 'c-510', 14200, 248, 11, 370.20, 1.75, 1.49, 33.65, 1.5, '2026-03-10T00:00:00Z'::timestamptz, '18:30', 'mobile', 'youtube', 'DE', 'BY', 'Munich', '25-34', 'male'),
  ('Holiday Push', 'c-610', 41000, 1200, 95, 2100.00, 2.93, 1.75, 22.11, 3.6, '2026-03-11T00:00:00Z'::timestamptz, '20:00', 'mobile', 'instagram', 'US', 'FL', 'Miami', '18-24', 'female'),
  ('Holiday Push', 'c-610', 36000, 980, 80, 1880.00, 2.72, 1.92, 23.50, 3.2, '2026-03-12T00:00:00Z'::timestamptz, '15:25', 'tablet', 'facebook', 'CA', 'ON', 'Toronto', '35-44', 'male')
) AS seed(
  campaign_name, campaign_id, impressions, clicks, conversions, cost, ctr, cpc, cpa, roas,
  date, time, device_type, platform, country, region, city, age_group, gender
)
WHERE NOT EXISTS (SELECT 1 FROM metric);
