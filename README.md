# Enterprise Financial Workflow System (EFWS)

A production-ready full-stack enterprise application for managing financial requests, approvals, budgets, audit logs, and analytics — built for real-world software engineering interviews.

---

## Tech Stack

| Layer      | Technology                                          |
|------------|-----------------------------------------------------|
| Frontend   | React 18, Vite, Tailwind CSS, TanStack Query, Zod  |
| Backend    | Java 17, Spring Boot 3, Spring Security 6, JWT     |
| Database   | PostgreSQL (Neon for cloud, local for dev)          |
| Deploy FE  | Vercel                                              |
| Deploy BE  | Render                                              |
| DB Cloud   | Neon PostgreSQL                                     |

---

## Project Structure

```
Enterprise-Financial-Workflow-System/
├── backend/                  Spring Boot API
│   └── src/main/java/com/enterprise/efws/
│       ├── config/           Security, OpenAPI, Auditing
│       ├── controller/       REST endpoints
│       ├── dto/              Request/Response DTOs
│       ├── entity/           JPA entities
│       ├── enums/            Role, Status, Priority enums
│       ├── exception/        Custom exceptions + global handler
│       ├── repository/       Spring Data JPA repos
│       ├── security/         JWT filter + UserDetailsService
│       ├── service/impl/     Business logic services
│       └── util/             Helpers
├── frontend/                 React + Vite SPA
│   └── src/
│       ├── api/              Axios client + service functions
│       ├── components/       Reusable UI components
│       ├── pages/            Route pages by role
│       ├── store/            AuthContext
│       └── utils/            Formatters, helpers
├── database/
│   └── schema.sql            Full schema + seed data
└── README.md
```

---

## User Roles & Credentials (Demo)

| Role            | Email                | Password      |
|-----------------|----------------------|---------------|
| Administrator   | admin@efws.com       | Password@123  |
| Finance Manager | finance@efws.com     | Password@123  |
| Department Head | depthead@efws.com    | Password@123  |
| Employee        | alice@efws.com       | Password@123  |

> **Note:** The seed data passwords use a placeholder BCrypt hash. Use the `/auth/register` endpoint or run the app and use the Register page to create working accounts with actual BCrypt hashes.

---

## How to Run Locally

### Prerequisites

- Java 17+ (download from https://adoptium.net)
- Maven 3.8+ (or use the `mvnw` wrapper)
- Node.js 18+ and npm
- PostgreSQL 14+ running locally **OR** a free Neon account

---

### Step 1 — Database Setup

**Option A — Local PostgreSQL:**
```sql
-- In psql or pgAdmin:
CREATE DATABASE efws_db;
-- Then run:
psql -U postgres -d efws_db -f database/schema.sql
```

**Option B — Neon (cloud, free):**
1. Go to https://neon.tech → create a free project
2. Copy the connection string (looks like `postgresql://user:pass@host/dbname`)
3. Run `schema.sql` in the Neon SQL editor

---

### Step 2 — Backend Setup

```bash
cd backend

# Edit application.properties OR set environment variables:
# DATABASE_URL=jdbc:postgresql://localhost:5432/efws_db
# DATABASE_USERNAME=postgres
# DATABASE_PASSWORD=postgres
# JWT_SECRET=your-32-char-secret-key-here-abc123

# Run the application
./mvnw spring-boot:run

# Windows:
mvnw.cmd spring-boot:run
```

Backend starts on **http://localhost:8080**
Swagger UI: **http://localhost:8080/api/swagger-ui.html**

---

### Step 3 — Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend starts on **http://localhost:5173**

The Vite proxy forwards `/api` calls to `http://localhost:8080` automatically.

---

### Step 4 — Create Your First Admin User

Since the seed data BCrypt hashes are placeholders, register a fresh admin:

1. Open http://localhost:5173/register
2. Fill in details and select **Admin** role (Note: in production, restrict Admin creation to existing admins)
3. Login at http://localhost:5173/login

Or use the Swagger UI at http://localhost:8080/api/swagger-ui.html:
```json
POST /api/auth/register
{
  "firstName": "System",
  "lastName": "Admin",
  "email": "admin@efws.com",
  "password": "Admin@1234",
  "role": "ADMIN"
}
```

---

## Workflow

```
Employee submits request
        ↓
Department Head reviews (approve/reject)
        ↓
Finance Manager reviews (approve/reject)
        ↓
Request APPROVED — Audit log created — Notifications sent
```

---

## API Endpoints Summary

| Method | Endpoint                                   | Role                     |
|--------|--------------------------------------------|--------------------------|
| POST   | /auth/login                                | Public                   |
| POST   | /auth/register                             | Public                   |
| POST   | /auth/forgot-password                      | Public                   |
| POST   | /auth/reset-password                       | Public                   |
| GET    | /users/profile                             | All                      |
| GET    | /users                                     | Admin                    |
| POST   | /users                                     | Admin                    |
| PUT    | /users/{id}                                | Admin                    |
| PATCH  | /users/{id}/toggle-status                  | Admin                    |
| GET    | /departments                               | All                      |
| POST   | /departments                               | Admin                    |
| POST   | /requests                                  | Employee+                |
| GET    | /requests/my-requests                      | Employee+                |
| GET    | /requests/pending-department-head          | Dept Head, Admin         |
| GET    | /requests/pending-finance                  | Finance, Admin           |
| GET    | /requests/all                              | Finance, Admin           |
| POST   | /requests/{id}/review/department-head      | Dept Head, Admin         |
| POST   | /requests/{id}/review/finance              | Finance, Admin           |
| GET    | /dashboard/employee                        | Employee+                |
| GET    | /dashboard/finance                         | Finance, Admin           |
| GET    | /dashboard/department-head                 | Dept Head, Admin         |
| GET    | /dashboard/admin                           | Admin                    |
| GET    | /notifications                             | All                      |
| GET    | /audit-logs                                | Admin                    |

Full docs at: `http://localhost:8080/api/swagger-ui.html`

---

## Deployment Guide

### Frontend → Vercel

```bash
# In frontend/
npm run build   # creates dist/

# Connect GitHub repo to Vercel
# Set root directory: frontend
# Build command: npm run build
# Output directory: dist
# Add env var:
# VITE_API_URL = https://your-render-app.onrender.com/api
```

### Backend → Render

1. Push repo to GitHub
2. New Web Service on Render → connect repo
3. Root directory: `backend`
4. Build: `./mvnw clean package -DskipTests`
5. Start: `java -jar target/efws-1.0.0.jar`
6. Add environment variables:
   - `DATABASE_URL` = your Neon JDBC URL
   - `DATABASE_USERNAME` = neon username
   - `DATABASE_PASSWORD` = neon password
   - `JWT_SECRET` = 32+ char random string
   - `CORS_ORIGINS` = https://your-vercel-app.vercel.app

---

## Interview Explanation Guide

### What problem does EFWS solve?
Organizations need a structured, auditable process for financial approvals. EFWS enforces a multi-step workflow (Employee → Dept Head → Finance Manager) with full audit trails, real-time notifications, and role-based dashboards.

### Architecture decisions
- **Spring Boot + Spring Security 6**: Industry-standard Java enterprise stack, stateless JWT auth
- **JPA/Hibernate**: ORM with proper entity relationships and lazy loading
- **React + TanStack Query**: Modern React with server-state caching and background refetch
- **Zod + React Hook Form**: Type-safe, performant form validation
- **Async audit logging**: `@Async` + `REQUIRES_NEW` transaction so audit never blocks main flow

### Security
- BCrypt password hashing (12 rounds)
- JWT access tokens (24h) + refresh tokens (7d)
- Role-based endpoint protection (`@PreAuthorize`)
- CORS configured for specific origins only
- Input validation at both DTO (Jakarta) and UI (Zod) levels

### Key patterns used
- Repository → Service → Controller (clean layered architecture)
- DTOs for all API boundaries (never expose entities directly)
- Global exception handler with consistent error responses
- JPA auditing (`@CreatedDate`, `@LastModifiedBy`)
- Strategy pattern via enum-driven workflow state machine
