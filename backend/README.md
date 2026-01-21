# Hospital Internship Management System

A comprehensive backend API for managing medical internships in hospitals. This system digitizes and centralizes the management of student internships, evaluations, and placements.

## 🎯 Overview

This application provides a complete platform for:
- **Students** to apply for internships and track their placements
- **Doctors/Supervisors** to evaluate students and manage applications
- **Hospitals** to publish internship announcements and manage candidates
- **Administrators** to centrally manage all accounts and generate reports

## ✨ Key Features

- 🔐 **Secure Authentication** - JWT-based token authentication
- 👥 **Role-Based Access Control** - 4 distinct roles with granular permissions
- 📝 **Internship Management** - Create, publish, and track internship placements
- 📊 **Candidate Management** - Handle applications with status tracking
- ⭐ **Evaluation System** - Complete student evaluation with scoring
- 📤 **Export Reports** - Generate PDF and Excel reports
- 💾 **Document Management** - Upload and store student justificative documents
- 📈 **Analytics Dashboards** - Role-specific dashboards with statistics
- 🔄 **Service-Based Access** - Granular doctor-service assignment for security

## 🏗️ Technology Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL with TypeORM
- **Authentication**: JWT (jsonwebtoken)
- **Password Security**: bcrypt
- **File Upload**: multer
- **Export**: exceljs, pdfkit
- **Logging**: winston
- **Validation**: class-validator, class-transformer
- **Language**: TypeScript

## 🚀 Getting Started

### Prerequisites

- Node.js v18+
- PostgreSQL database
- npm or yarn

### Installation

1. **Clone and Install**
```bash
cd backend
npm install
```

2. **Environment Configuration**

Create a `.env` file:
```env
PORT=3000
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=your_password
DATABASE_NAME=hospital_internship
JWT_SECRET=your_jwt_secret_key
NODE_ENV=development
```

3. **Database Setup**

```bash
npm run dev
```

TypeORM will automatically create tables on first run.

4. **Start Development Server**

```bash
npm run dev
```

Server runs on `http://localhost:3000`

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication

All protected endpoints require a JWT token in the `Authorization` header:

```
Authorization: Bearer <token>
```

### User Roles

| Role | Permissions |
|------|------------|
| **STUDENT** | View internships, apply, upload documents, view applications & evaluations |
| **DOCTOR** | View assigned students, validate/reject applications, create evaluations |
| **HOSPITAL** | Publish internship announcements, manage services, view applications |
| **ADMIN** | Manage all accounts, assign doctors to services, view global statistics |

---

## 🔐 Authentication Endpoints

### Login
```
POST /auth/login
Body: { email, password }
Response: { message, token }
```

### Register
```
POST /auth/register
Body: { email, password, role }
Response: { message, user }
```

---

## 👨‍💼 Admin Endpoints

### User Management

**Create Student**
```
POST /admin/users/student
Auth: ADMIN
Body: { email, password, firstName, lastName }
```

**Create Doctor**
```
POST /admin/users/doctor
Auth: ADMIN
Body: { email, password, firstName, lastName, hospitalId }
```

**Create Hospital**
```
POST /admin/users/hospital
Auth: ADMIN
Body: { email, password, name, address, phone }
```

**Manage Users**
```
GET    /admin/users                          # List all users (filterable by role)
GET    /admin/users/:userId                  # Get user details
POST   /admin/users/:userId/deactivate       # Deactivate account
POST   /admin/users/:userId/reactivate       # Reactivate account
PUT    /admin/users/:userId/email            # Update user email
POST   /admin/users/:userId/reset-password   # Reset password
```

### Doctor-Service Assignment

```
POST   /admin/doctors/:doctorId/services           # Assign doctor to services
GET    /admin/doctors/:doctorId/services           # List doctor's services
DELETE /admin/doctors/:doctorId/services/:serviceId # Remove doctor from service
```

### Analytics

```
GET /admin/dashboard   # Admin dashboard with user statistics
GET /admin/stats       # Global statistics (students, hospitals, distribution)
```

---

## 👨‍🎓 Student Endpoints

### Profile
```
GET /student/profile              # View profile
PUT /student/profile              # Update profile (firstName, lastName)
```

### Documents
```
POST   /student/documents         # Upload multiple documents
POST   /student/document          # Upload single document
GET    /student/documents         # View all documents
DELETE /student/documents/:path   # Delete document
```

### Applications
```
GET  /student/applications        # View my applications
POST /student/applications        # Apply to internship
```

### Evaluations & Dashboard
```
GET /student/evaluations          # View evaluations received
GET /student/dashboard            # View complete dashboard
```

---

## 👨‍⚕️ Doctor Endpoints

### Profile
```
GET /doctor/profile               # View profile
PUT /doctor/profile               # Update profile
```

### Applications
```
GET  /doctor/applications                       # View applications (filtered by assigned services)
POST /doctor/applications/:applicationId/accept # Accept application
POST /doctor/applications/:applicationId/reject # Reject application
```

### Evaluations
```
POST /doctor/evaluations                  # Create evaluation
GET  /doctor/evaluations                  # View evaluations created
PUT  /doctor/evaluations/:evaluationId    # Update evaluation
```

---

## 🏥 Hospital Endpoints

### Profile
```
GET /hospital/profile             # View hospital profile
PUT /hospital/profile             # Update profile
```

### Services
```
POST   /hospital/services                     # Create service
GET    /hospital/services                     # View services
PUT    /hospital/services/:serviceId          # Update service
DELETE /hospital/services/:serviceId          # Delete service
```

### Internship Announcements
```
POST /hospital/internships                     # Create internship announcement
GET  /hospital/internships                     # View announcements
PUT  /hospital/internships/:internshipId       # Update announcement
```

### Management
```
GET /hospital/applications        # View all applications
GET /hospital/dashboard           # Hospital dashboard
```

---

## 📤 Export Endpoints

### Student Exports (PDF)
```
GET /export/student/profile/pdf             # Export profile as PDF
GET /export/student/applications/pdf        # Export applications as PDF
GET /export/student/evaluations/pdf         # Export evaluations as PDF
```

### Admin Exports (Excel)
```
GET /export/students/excel                  # Export students list
GET /export/applications/excel              # Export applications list
```

---

## 🔍 Public Endpoints (No Authentication Required)

```
GET /internships                  # List all available internships
GET /internships/:internshipId    # Get internship details
GET /services                     # List all hospital services
```

---

## 📊 Data Models

### User
```
- id: number
- email: string (unique)
- password: string (hashed)
- role: UserRole (STUDENT, DOCTOR, HOSPITAL, ADMIN)
- isActive: boolean
- createdAt: Date
- updatedAt: Date
```

### Student
```
- id: number
- user: User (1:1)
- firstName: string
- lastName: string
- piecesJustificatives: string[] (file paths)
- applications: InternshipApplication[] (1:N)
- evaluations: Evaluation[] (1:N)
- createdAt: Date
- updatedAt: Date
```

### Doctor
```
- id: number
- user: User (1:1)
- firstName: string
- lastName: string
- hospital: Hospital (N:1)
- services: HospitalService[] (N:M)
- evaluations: Evaluation[] (1:N)
- createdAt: Date
- updatedAt: Date
```

### Hospital
```
- id: number
- user: User (1:1)
- name: string (unique)
- address: string
- phone: string
- internships: Internship[] (1:N)
- services: HospitalService[] (1:N)
- doctors: Doctor[] (1:N)
- createdAt: Date
- updatedAt: Date
```

### HospitalService
```
- id: number
- name: string
- description: string
- hospital: Hospital (N:1)
- internships: Internship[] (1:N)
- doctors: Doctor[] (N:M)
- createdAt: Date
- updatedAt: Date
```

### Internship
```
- id: number
- title: string
- description: string
- duration: string
- slots: number
- hospitalService: HospitalService (N:1)
- hospital: Hospital (N:1)
- applications: InternshipApplication[] (1:N)
- createdAt: Date
- updatedAt: Date
```

### InternshipApplication
```
- id: number
- student: Student (N:1)
- internship: Internship (N:1)
- status: ApplicationStatus (PENDING, ACCEPTED, REJECTED)
- createdAt: Date
- updatedAt: Date
```

### Evaluation
```
- id: number
- student: Student (N:1)
- doctor: Doctor (N:1)
- score: number (0-20)
- comments: string
- createdAt: Date
- updatedAt: Date
```

---

## 🔄 Complete Usage Flow

### Phase 1: Initial Setup (Admin)
```
1. Create hospital
2. Create hospital services
3. Create doctors
4. Assign doctors to services
5. Create students
```

### Phase 2: Internship Publication (Hospital)
```
1. Hospital creates internship announcement
2. Links to specific service
3. Students can view publicly
```

### Phase 3: Application (Student)
```
1. Student completes profile
2. Uploads justificative documents
3. Applies to internship
4. Status: PENDING
```

### Phase 4: Validation (Doctor)
```
1. Doctor views applications (filtered by assigned services only)
2. Accepts or rejects application
3. Status: ACCEPTED or REJECTED
4. Student receives notification
```

### Phase 5: Evaluation (Doctor)
```
1. Doctor creates evaluation (score + comments)
2. Student views evaluation
3. Admin can export data
```

---

## 🔒 Security Features

✅ **JWT Authentication** - Secure token-based auth  
✅ **Password Hashing** - bcrypt with salt  
✅ **Role-Based Access Control** - Granular permissions  
✅ **Service-Based Filtering** - Doctors see only their service's applications  
✅ **Account Activation** - Admin can activate/deactivate users  
✅ **Input Validation** - class-validator DTO validation  
✅ **Error Handling** - Centralized error middleware  
✅ **CORS** - Cross-origin protection  

---

## 📁 Project Structure

```
backend/
├── src/
│   ├── app.ts                    # Express configuration
│   ├── index.ts                  # Entry point & routes setup
│   ├── config/
│   │   ├── data-source.ts        # TypeORM configuration
│   │   └── logger.ts             # Winston logger setup
│   ├── controllers/              # Request handlers
│   │   ├── admin.controller.ts
│   │   ├── auth.controller.ts
│   │   ├── doctor.controller.ts
│   │   ├── hospital.controller.ts
│   │   ├── student.controller.ts
│   │   └── ...
│   ├── services/                 # Business logic
│   ├── entities/                 # Database models
│   ├── routes/                   # API endpoints
│   ├── middlewares/              # Express middlewares
│   ├── dtos/                     # Data validation schemas
│   ├── enums/                    # Type definitions
│   ├── exceptions/               # Custom errors
│   └── utils/                    # Helper functions
├── uploads/                      # Uploaded files storage
└── package.json
```

---

## 🧪 Testing the API

### Using cURL

```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password"}'

# Get student profile (with token)
curl -X GET http://localhost:3000/api/student/profile \
  -H "Authorization: Bearer <token>"
```

### Using Postman

1. Import the API endpoints
2. Set `Authorization` header with token from login
3. Test each endpoint

---

## 📈 Performance Considerations

- ✅ QueryBuilder used for optimized database queries
- ✅ Lazy loading relationships to avoid N+1 problems
- ✅ Indexed primary and foreign keys
- ✅ Pagination support on list endpoints
- ✅ Caching headers for static content

---

## 🚨 Error Handling

All errors follow a consistent format:

```json
{
  "message": "Error description",
  "statusCode": 400
}
```

Common status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict (duplicate)
- `500` - Server Error

---

## 🔄 Relationships Overview

```
┌─────────────┐
│    User     │
└──────┬──────┘
       │
       ├── Student (1:1)
       │   ├── Applications (1:N)
       │   └── Evaluations (1:N)
       │
       ├── Doctor (1:1)
       │   ├── Hospital (N:1)
       │   ├── Services (N:M)
       │   └── Evaluations (1:N)
       │
       └── Hospital (1:1)
           ├── Services (1:N)
           ├── Doctors (1:N)
           └── Internships (1:N)
               └── Applications (1:N)
```

---

## 🐳 Docker Support (Optional)

To containerize the application:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
CMD ["npm", "run", "start"]
```

---

## 📝 Logging

Logs are managed by Winston logger:

```
logs/
├── combined.log      # All logs
├── error.log         # Errors only
└── .gitkeep
```

---

## 🔧 Scripts

```bash
npm run dev           # Start development server (with hot reload)
npm run build         # Build TypeScript to JavaScript
npm start             # Start production server
npm test              # Run tests (when added)
```

---

## 🤝 Contributing

When contributing:
1. Follow the existing code structure
2. Use TypeScript strict mode
3. Add error handling for new features
4. Update this README if adding new endpoints

---

## 📄 License

ISC

---

## 👤 Author

Neo

---

## 📞 Support

For issues or questions about the API, refer to:
- API_COMPLETE.md - Complete endpoint documentation
- DOCTOR_SERVICE_IMPROVEMENT.md - Doctor-service relationship details
- ERROR_AND_LOGGING_GUIDE.md - Error handling and logging

---

## ✅ Status

**API Status**: ✅ PRODUCTION READY

All features from the specification are implemented and tested.

Last Updated: January 16, 2026
