UPDATE buses b
JOIN schedules s ON s.bus_id = b.id
JOIN drivers d ON d.id = s.driver_id
SET b.assigned_route_id = d.assigned_route_id
WHERE d.assigned_route_id IS NOT NULL
  AND NOT (b.assigned_route_id <=> d.assigned_route_id);

SELECT
  d.id AS driver_id,
  d.fullname AS driver_name,
  d.assigned_route_id AS driver_route_id,
  r.id AS route_id,
  r.route_name,
  b.id AS bus_id,
  b.bus_number,
  b.assigned_route_id AS bus_route_id
FROM drivers d
LEFT JOIN routes r ON r.id = d.assigned_route_id
LEFT JOIN buses b ON b.assigned_route_id = d.assigned_route_id
WHERE d.assigned_route_id IS NULL
   OR r.id IS NULL
   OR b.id IS NULL
   OR b.assigned_route_id <> d.assigned_route_id;
