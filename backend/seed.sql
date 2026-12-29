-- Demo data only. Do not use these records in production.
-- Small fake dataset for local development.

INSERT INTO places (name, latitude, longitude)
VALUES
    ('University of Education Multan', 30.1999000, 71.4451000),
    ('Bahauddin Zakariya University', 30.2701000, 71.5047000),
    ('Bosan Road', 30.2153000, 71.4695000),
    ('Gulgasht', 30.2054000, 71.4408000),
    ('Cantt', 30.2108000, 71.4646000),
    ('Nawan Shehr', 30.2198000, 71.4825000),
    ('Hussain Agahi', 30.1955000, 71.4698000),
    ('Shah Rukn-e-Alam', 30.1785000, 71.4524000),
    ('Chowk Kumharanwala', 30.2084000, 71.4745000),
    ('Multan Cantt Railway Station', 30.2088000, 71.4456000);

INSERT INTO routes (route_name, start_location, end_location, end_latitude, end_longitude)
VALUES ('Demo Route', 'University Gate', 'City Center', 31.4180000, 73.0790000);

SET @route_id = (SELECT id FROM routes WHERE route_name = 'Demo Route');

INSERT INTO stops (route_id, stop_name, stop_order, latitude, longitude)
VALUES
    (@route_id, 'Library Stop', 1, 31.4190000, 73.0800000),
    (@route_id, 'City Center', 2, 31.4180000, 73.0790000);

INSERT INTO admins (fullName, email, password)
VALUES ('Demo Admin', 'admin@example.com',
        '$2b$10$JmcRCHmsNdrd0EiI/B70d.COkP5hMka/WxJJzI.qDC3LZCB3LNPw6');

INSERT INTO drivers (fullname, phone, email, password, city, assigned_route_id)
VALUES ('Demo Driver', '+10000000001', 'driver@example.com',
        '$2b$10$.ce9g0fKSiJy7oIeJUJFq.bC83yiLQ1xT2WalEpNQo0Q1SPZpGzkG',
        'Demo City', @route_id);

SET @driver_id = (SELECT id FROM drivers WHERE email = 'driver@example.com');

INSERT INTO buses (bus_number, status, assigned_route_id)
VALUES ('UNI-100', 'active', @route_id);

SET @bus_id = (SELECT id FROM buses WHERE bus_number = 'UNI-100');

INSERT INTO students (fullname, email, password, Department)
VALUES ('Demo Student', '2021-demo@example.com',
        '$2b$10$.ce9g0fKSiJy7oIeJUJFq.bC83yiLQ1xT2WalEpNQo0Q1SPZpGzkG',
        'Computer Science');

INSERT INTO assignments (driver_id, route_id, status)
VALUES (@driver_id, @route_id, 'active');

INSERT INTO schedules (bus_id, driver_id, route_id, status, schedule_time)
VALUES (@bus_id, @driver_id, @route_id, 'active', '08:30:00');

INSERT INTO vouchers (
    form_number, student_name, reg_no, cnic, mobile, department, semester,
    father_name, status, challanNo, route_number, route_id, bus_fee,
    voucher_image_url, payment_status, payment_verification
) VALUES (
    1001, 'Demo Student', '2021-demo', '00000-0000000-0',
    '+10000000002', 'Computer Science', '8', 'Demo Father',
    'pending', 10001, 'Demo Route', @route_id, 3500,
    NULL, 'unpaid', 'pending'
);
