# Enterprise Financial Workflow System (EFWS)

A production-ready full-stack enterprise application for managing financial requests, multi-level approvals, budgets, audit logs, and analytics.

---

## Tech Stack

### Frontend
| Technology | Version |
|------------|---------|
| React | 18.x |
| Vite | 5.x |
| Tailwind CSS | 3.x |
| TanStack Query | 5.x |
| React Hook Form | 7.x |
| Zod | 3.x |
| Chart.js | 4.x |
| React Router DOM | 6.x |
| Lucide React | 0.309.x |
| Axios | 1.x |

### Backend
| Technology | Version |
|------------|---------|
| Java | 24 |
| Spring Boot | 3.3.5 |
| Spring Security | 6.x |
| JWT (jjwt) | 0.11.5 |
| Spring Data JPA | 3.x |
| Hibernate | 6.x |
| Lombok | 1.18.34 |
| MapStruct | 1.5.5 |
| SpringDoc OpenAPI | 2.3.0 |
| Maven | 3.9.x |

### Database
| Technology | Details |
|------------|---------|
| PostgreSQL | 16 |
| pgAdmin | 4 |

### Deployment
| Layer | Platform |
|-------|----------|
| Frontend | Vercel |
| Backend | Render |
| Database | Neon PostgreSQL |

---

## User Roles

| Role | Description |
|------|-------------|
| Employee | Submit expense, payment, and budget requests |
| Department Head | Review and approve department requests |
| Finance Manager | Final approval of all financial requests |
| Administrator | Full system access, user and department management |

---

## Approval Workflow

```
Employee submits request
        ↓
Department Head reviews (Approve / Reject)
        ↓
Finance Manager reviews (Approve / Reject)
        ↓
Request Approved
        ↓
Audit Log created + Notification sent
```

---

## Project Structure

```
Enterprise-Financial-Workflow-System/
├── backend/                        Spring Boot REST API
│   └── src/main/java/com/enterprise/efws/
│       ├── config/                 Security, OpenAPI, Auditing config
│       ├── controller/             REST API controllers
│       ├── dto/                    Request and Response DTOs
│       ├── entity/                 JPA entities
│       ├── enums/                  Role, Status, Priority, Action enums
│       ├── exception/              Custom exceptions and global handler
│       ├── repository/             Spring Data JPA repositories
│       ├── security/               JWT filter and UserDetailsService
│       ├── service/                Business logic services
│       └── util/                   Helper utilities
├── frontend/                       React + Vite SPA
│   └── src/
│       ├── api/                    Axios client and API service functions
│       ├── components/             Reusable UI components
│       ├── pages/                  Pages organized by role
│       ├── store/                  Auth context and state
│       └── utils/                  Formatters and helpers
├── database/
│   └── schema.sql                  Full PostgreSQL schema
└── README.md
```

---

## Prerequisites

Make sure these are installed before running the project:

- **Java 24** — https://www.oracle.com/java/technologies/downloads/
- **Maven 3.9+** — https://maven.apache.org/download.cgi
- **Node.js 18+** — https://nodejs.org
- **PostgreSQL 16** — https://www.postgresql.org/download/windows
- **pgAdmin 4** — comes with PostgreSQL installer
- **Git** — https://git-scm.com

---

## Getting Started

### Step 1 — Clone the Repository

```bash
git clone https://github.com/Junaid-9969/Enterprise-Financial-Workflow-System.git
cd Enterprise-Financial-Workflow-System
```

---

### Step 2 — Database Setup

1. Open **pgAdmin 4**
2. Create a new database named `efws_db`
3. Open **Query Tool** on `efws_db`
4. Open and run `database/schema.sql`
5. Verify tables are created under **Schemas → public → Tables**

---

### Step 3 — Backend Configuration

Copy the example config file:
```bash
cd backend/src/main/resources
copy application.properties.example application.properties
```

Open `application.properties` and update these values:

```properties
spring.datasource.password=${DATABASE_PASSWORD:your_postgres_password}
app.jwt.secret=${JWT_SECRET:your_random_32_char_secret_key_here}
server.port=8081
```

---

### Step 4 — Run the Backend

```bash
cd backend
mvn spring-boot:run
```

Wait for this message:
```
Started EfwsApplication in X seconds
```

Backend runs on: **http://localhost:8081**
API Documentation: **http://localhost:8081/api/swagger-ui.html**

---

### Step 5 — Frontend Configuration

Go to the frontend folder and create a `.env` file:

```bash
cd frontend
```

Create `.env` with this content:
```
VITE_API_URL=http://localhost:8081/api
```

---

### Step 6 — Run the Frontend

```bash
npm install
npm run dev
```

Frontend runs on: **http://localhost:5173**

---

### Step 7 — Create Your First Admin Account

1. Open **http://localhost:5173/register**
2. Fill in your details
3. Select **Admin** as role
4. Click **Create Account**
5. Login at **http://localhost:5173/login**

---

## API Endpoints

Full API documentation available at:
```
http://localhost:8081/api/swagger-ui.html
```

| Method | Endpoint | Access |
|--------|----------|--------|
| POST | /auth/login | Public |
| POST | /auth/register | Public |
| POST | /auth/forgot-password | Public |
| POST | /auth/reset-password | Public |
| GET | /users/profile | All roles |
| GET | /users | Admin |
| POST | /users | Admin |
| GET | /departments | All roles |
| POST | /departments | Admin |
| POST | /requests | Employee+ |
| GET | /requests/my-requests | Employee+ |
| GET | /requests/pending-department-head | Dept Head, Admin |
| GET | /requests/pending-finance | Finance, Admin |
| POST | /requests/{id}/review/department-head | Dept Head, Admin |
| POST | /requests/{id}/review/finance | Finance, Admin |
| GET | /dashboard/employee | Employee+ |
| GET | /dashboard/finance | Finance, Admin |
| GET | /dashboard/department-head | Dept Head, Admin |
| GET | /dashboard/admin | Admin |
| GET | /notifications | All roles |
| GET | /audit-logs | Admin |

---

## Security

- Passwords encrypted with **BCrypt** (12 rounds)
- **JWT** access tokens (24 hour expiry)
- **JWT** refresh tokens (7 day expiry)
- Role-based endpoint protection with **@PreAuthorize**
- **CORS** configured for specific origins only
- Input validation at both backend (Jakarta) and frontend (Zod) level
- Sensitive config stored in environment variables
- `.env` files excluded from Git via `.gitignore`

---

## Environment Variables

### Backend
| Variable | Description |
|----------|-------------|
| DATABASE_URL | PostgreSQL JDBC connection URL |
| DATABASE_USERNAME | PostgreSQL username |
| DATABASE_PASSWORD | PostgreSQL password |
| JWT_SECRET | Secret key for JWT signing (min 32 chars) |
| JWT_EXPIRATION | Access token expiry in ms (default 86400000) |
| CORS_ORIGINS | Allowed frontend origins |

### Frontend
| Variable | Description |
|----------|-------------|
| VITE_API_URL | Backend API base URL |

---

## Deployment

### Frontend → Vercel
1. Push repo to GitHub
2. Connect repo to **Vercel**
3. Set root directory to `frontend`
4. Build command: `npm run build`
5. Output directory: `dist`
6. Add environment variable:
   - `VITE_API_URL` = `https://your-backend.onrender.com/api`

### Backend → Render
1. Connect repo to **Render**
2. New **Web Service**
3. Root directory: `backend`
4. Build command: `mvn clean package -DskipTests`
5. Start command: `java -jar target/efws-1.0.0.jar`
6. Add environment variables:
   - `DATABASE_URL`
   - `DATABASE_USERNAME`
   - `DATABASE_PASSWORD`
   - `JWT_SECRET`
   - `CORS_ORIGINS` = your Vercel app URL

### Database → Neon PostgreSQL
1. Create free account at **https://neon.tech**
2. Create new project
3. Copy connection string
4. Run `database/schema.sql` in Neon SQL editor
5. Use connection details in Render environment variables

---

## Features

### Employee
- Personal dashboard with spending charts
- Submit expense, payment, and budget requests
- Track approval status in real time
- View full request history
- In-app notifications
- Profile management
- Dark and light mode

### Department Head
- Department dashboard with budget overview
- Review and approve or reject department requests
- Budget utilization tracking
- Pending approvals queue

### Finance Manager
- Finance dashboard with department spending charts
- Final approval of all requests
- Monthly disbursement overview
- All requests view with filters

### Administrator
- System-wide dashboard with analytics
- User management (create, edit, activate, deactivate)
- Department management with budget tracking
- Full audit log of every system action
- Role-based access control

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

---

## License

This project is for educational and portfolio purposes.

---

## Author

Built with as a full-stack enterprise portfolio project.
