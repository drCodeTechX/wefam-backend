# CU Family Management System - Backend

Express.js backend API for the CU Family Management System.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

3. Update `.env` with your MongoDB connection string and JWT secrets

4. Start the server:
```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/family/login` - Family login
- `POST /api/auth/admin/login` - Admin login
- `POST /api/auth/family/change-password` - Change family password

### Family (Protected)
- `GET /api/family/me` - Get family details
- `GET /api/family/children` - Get family children
- `POST /api/family/children` - Add child (requires permission)
- `PUT /api/family/children/:childId` - Update child (requires permission)

### Attendance (Protected)
- `POST /api/attendance` - Submit attendance records
- `GET /api/attendance` - Get family attendance (optional query: startDate, endDate)
- `GET /api/attendance/date/:date` - Get attendance by specific date

### Admin (Protected)
- `POST /api/admin/families` - Create family
- `GET /api/admin/families` - Get all families
- `GET /api/admin/families/:familyId` - Get family by ID
- `PUT /api/admin/families/:familyId` - Update family
- `DELETE /api/admin/families/:familyId` - Delete family
- `GET /api/admin/children` - Get all children
- `PUT /api/admin/children/:childId/approve` - Approve child
- `GET /api/admin/dashboard/stats` - Get dashboard statistics
- `GET /api/admin/analytics/attendance` - Get attendance analytics
- `GET /api/admin/analytics/rankings` - Get family rankings

## Environment Variables

See `.env.example` for required environment variables.

## Database Models

- **Family**: Family credentials and info
- **Child**: Children associated with families
- **Attendance**: Daily attendance records for parents and children
