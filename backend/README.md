# Uniway

Uniway is a university bus-management backend for a React Native mobile app. It supports student and driver accounts, bus and route management, stop details, assignments, schedules, real-time location-related flows, and voucher requests and reporting.

## Features

- Student, admin, and driver login
- Student registration, profile image upload, and password changes
- Admin management of students, drivers, buses, routes, schedules, and vouchers
- Route assignments and stop lists
- Driver assigned-bus and route information
- Voucher submission, approval/rejection, status checks, and PDF/report generation
- JWT authentication and bcrypt password hashing

## Tech stack

- Node.js and Express
- MySQL with `mysql2/promise` raw SQL
- JWT and bcrypt
- PDFKit, Puppeteer, and Multer

## Setup

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd BackendwithMySQl
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create the local environment file:
   ```bash
   cp .env.example .env
   ```
4. Update `.env` with your MySQL credentials and a strong random `JWT_SECRET`.
   Set `VOUCHER_CREDIT_ACCOUNT` to the approved payment account used on generated vouchers.
   To create the first admin, set a long random one-time `ADMIN_BOOTSTRAP_TOKEN` and send it in the
   `x-admin-bootstrap-token` header to `POST /api/admin/bootstrapAdmin`. Once an admin
   exists, that endpoint is permanently disabled; create additional admins with the
   authenticated `POST /api/admin/AdminCreate` route.
5. Import the database schema:
   ```bash
   mysql -u <db-user> -p <db-name> < schema.sql
   ```
6. Optionally import demo data:
   ```bash
   mysql -u <db-user> -p <db-name> < seed.sql
   ```
7. Start the server:
   ```bash
   npm start
   ```

The server refuses to start without `JWT_SECRET`. In production, set `CORS_ORIGIN` to a
specific allowed origin. The server reads `PORT` from `.env` and defaults to `3000`.

From the repository root, copy `app/.env.example` to `app/.env` and set
the API, Firebase, and Maps values before starting Expo. `EXPO_PUBLIC_*` values are
embedded in the client bundle and are not confidential credentials.

For cloud MySQL, set `DB_SSL=true`. When the provider uses a valid certificate, keep `DB_SSL_REJECT_UNAUTHORIZED=true`; set it to `false` only when your provider requires that exception.

## API overview

Base mounts:

- `/` - basic success response
- `/health` - service health response
- `/getStudents`, `/get/:id`, `/createStudent`, `/loginStudent`, `/changepassword/:userId`, `/voucherRequest`, `/checkStatus/:RegNo`, `/getallStops`, `/assignedStudentRoute/:student_id`, `/uploadImage/:id`, `/uploadVoucherImage/:id` - student-facing routes
- `/api/admin/*` - admin login and protected admin operations
- `/api/driver/*` - driver login and protected driver operations

Protected admin routes require `Authorization: Bearer <token>` with an admin token. Protected driver routes require a driver token.
Voucher proofs and generated vouchers are stored outside public static directories; proof-image retrieval is admin-authenticated.

Examples of admin routes:

- `POST /api/admin/bootstrapAdmin` (first admin only; requires `x-admin-bootstrap-token`)
- `POST /api/admin/AdminCreate` (requires an admin token)
- `POST /api/admin/LoginAdmin`
- `GET /api/admin/Getstudents`
- `GET /api/admin/voucher-image/:filename`
- `DELETE /api/admin/DeleteStudent/:id`
- `POST /api/admin/RegisterDriver`
- `GET /api/admin/getDrivers`
- `PATCH /api/admin/Updatedriver/:id`
- `POST /api/admin/Addbus`
- `POST /api/admin/AddRoutes`
- `GET /api/admin/pendingVouchers`
- `PUT /api/admin/approveRequest/:id`
- `PUT /api/admin/RejectRequest/:id`

Examples of driver routes:

- `POST /api/driver/DriverLogin`
- `PUT /api/driver/changepassword/:userId`
- `GET /api/driver/seeAssignedBusDuty/:id`
- `GET /api/driver/ViewAssignedBusdetails/:id`

## Known limitations / future work

- Admin panel is not included; admin operations are currently API-only.
- Fee calculation and voucher payment workflows are basic and need a complete fee system.
- Automated tests are not included and should be added for auth, transactions, voucher flows, and route assignment.
- Demo seeds contain placeholder password hashes and must be replaced.
- Temporary driver passwords are random and have no delivery mechanism yet; the app and operations process must add secure password-distribution or forced-reset support.
