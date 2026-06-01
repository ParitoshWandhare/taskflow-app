# ⚡ TaskFlow

A production-ready full-stack task management application built with **Node.js + Express + PostgreSQL** on the backend and **React** on the frontend, featuring glassmorphism UI, JWT authentication, and role-based access control.

---

## Architecture

```
taskflow/
├── backend/                     # Node.js / Express API
│   └── src/
│       ├── app.js               # Express entry point, middleware wiring
│       ├── config/
│       │   ├── db.js            # pg Pool instance
│       │   └── migrate.js       # Database schema migrations
│       ├── controllers/
│       │   ├── auth.controller.js
│       │   ├── task.controller.js
│       │   └── user.controller.js
│       ├── docs/
│       │   └── swagger.js       # OpenAPI / Swagger setup
│       ├── middleware/
│       │   ├── auth.middleware.js    # JWT verify + role guard
│       │   ├── error.middleware.js   # Centralised error handler
│       │   └── validate.middleware.js # express-validator rules
│       ├── models/
│       │   ├── user.model.js    # Users DB queries
│       │   └── task.model.js    # Tasks DB queries
│       ├── routes/
│       │   ├── auth.routes.js
│       │   ├── task.routes.js
│       │   └── user.routes.js
│       └── utils/
│           ├── logger.js        # Winston logger
│           └── response.js      # { success, message, data } helper
│
└── frontend/                    # React SPA
    └── src/
        ├── App.jsx              # BrowserRouter + route tree
        ├── context/
        │   └── AuthContext.jsx  # Auth state, login/register/logout
        ├── services/
        │   └── api.js           # Axios instance + API methods
        ├── components/
        │   ├── ui/
        │   │   ├── Navbar.jsx
        │   │   └── ProtectedRoute.jsx
        │   ├── dashboard/
        │   │   └── StatsCards.jsx
        │   └── tasks/
        │       ├── TaskCard.jsx
        │       └── TaskModal.jsx
        ├── pages/
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   ├── Dashboard.jsx
        │   ├── Tasks.jsx
        │   └── Users.jsx
        └── styles/
            └── global.css       # Design tokens + glassmorphism system
```

---

## Database Schema

```sql
-- users
id UUID PRIMARY KEY DEFAULT gen_random_uuid()
name          VARCHAR(100)  NOT NULL
email         VARCHAR(255)  UNIQUE NOT NULL
password_hash TEXT          NOT NULL
role          VARCHAR(20)   NOT NULL DEFAULT 'user'  -- 'user' | 'admin'
created_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW()
updated_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW()

-- tasks
id UUID PRIMARY KEY DEFAULT gen_random_uuid()
title         VARCHAR(255)  NOT NULL
description   TEXT
status        VARCHAR(20)   NOT NULL DEFAULT 'pending'    -- pending | in_progress | completed
priority      VARCHAR(10)   NOT NULL DEFAULT 'medium'     -- low | medium | high
user_id       UUID          NOT NULL REFERENCES users(id) ON DELETE CASCADE
created_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW()
updated_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW()
```

---

## Auth Flow

1. **Register** — POST `/api/v1/auth/register` → bcrypt hashes password → inserts user → returns JWT
2. **Login** — POST `/api/v1/auth/login` → verifies password → returns JWT
3. **Protected routes** — `Authorization: Bearer <token>` header → `authenticate` middleware decodes JWT → attaches `req.user`
4. **Role guard** — `authorize('admin')` middleware rejects non-admins with 403

---

## Setup Instructions

### Prerequisites
- Node.js ≥ 18
- PostgreSQL ≥ 14

### 1. Clone and install

```bash
git clone https://github.com/ParitoshWandhare/taskflow-app.git
cd taskflow

# Install backend deps
cd backend && npm install

# Install frontend deps
cd ../frontend && npm install
```

### 2. Configure environment

```bash
cd backend
cp .env.example .env
# Edit .env with your PostgreSQL credentials and a strong JWT_SECRET
```

### 3. Create database

```sql
-- In psql or pgAdmin:
CREATE DATABASE taskflow_db;
```

### 4. Run migration

```bash
cd backend
npm run db:migrate
```

### 5. Start backend

```bash
npm run dev     # development (nodemon)
# or
npm start       # production
```

Backend runs at **http://localhost:5000**
Swagger docs at **http://localhost:5000/api/docs**

### 6. Start frontend

```bash
cd frontend
npm start
```

Frontend runs at **http://localhost:3000**

---

## API Endpoints

### Auth

| Method | Path                    | Auth | Description              |
|--------|-------------------------|------|--------------------------|
| POST   | /api/v1/auth/register   | No   | Create account           |
| POST   | /api/v1/auth/login      | No   | Login, receive JWT       |
| GET    | /api/v1/auth/me         | JWT  | Get current user         |

### Tasks

| Method | Path                    | Auth       | Description                      |
|--------|-------------------------|------------|----------------------------------|
| GET    | /api/v1/tasks           | JWT        | List tasks (own / all for admin) |
| GET    | /api/v1/tasks/stats     | JWT        | Status count statistics          |
| GET    | /api/v1/tasks/:id       | JWT        | Get single task                  |
| POST   | /api/v1/tasks           | JWT        | Create task                      |
| PATCH  | /api/v1/tasks/:id       | JWT        | Update task                      |
| DELETE | /api/v1/tasks/:id       | JWT        | Delete task                      |

### Users (Admin only)

| Method | Path                    | Auth       | Description       |
|--------|-------------------------|------------|-------------------|
| GET    | /api/v1/users           | JWT+admin  | List all users    |
| GET    | /api/v1/users/:id       | JWT+admin  | Get user by ID    |

### Response format

All responses follow this shape:

```json
{
  "success": true,
  "message": "Tasks retrieved",
  "data": {
    "tasks": [...],
    "pagination": { "page": 1, "limit": 12, "total": 42, "totalPages": 4 }
  }
}
```

### Sample: Register

```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@example.com","password":"Password1","role":"user"}'
```

Response:
```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": { "id": "...", "name": "Alice", "email": "alice@example.com", "role": "user" }
  }
}
```

### Sample: Create task

```bash
curl -X POST http://localhost:5000/api/v1/tasks \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"title":"Build the API","description":"Complete all endpoints","priority":"high"}'
```

---

## Scalability Note

This project is intentionally structured for horizontal growth:

**Caching** — Add Redis in front of `GET /tasks` and stats queries. The model layer is thin enough to inject a cache-aside pattern without touching controllers.

**Logging & Observability** — Winston is already wired. In production, point it to a log aggregator (Datadog, Loki). Add request-ID middleware for distributed tracing.

**Message Queues** — Email notifications (task assignment, deadline reminders) belong in a queue (BullMQ + Redis or RabbitMQ), not in the HTTP request path.

**Docker** — Each service (API, DB, Redis) gets its own container. A `docker-compose.yml` can bring the entire stack up with a single command. The environment-variable-first config makes it container-ready today.

**Modular services** — The `src/` structure mirrors a micro-service boundary: `auth`, `tasks`, `users` are already isolated. Splitting into separate services later means promoting folders to repos, not refactoring.

**API versioning** — `/api/v1/` prefix is in place. A `/api/v2/` namespace can coexist without breaking existing clients.

**Database** — Add read replicas for query-heavy workloads. The pg pool can be configured with separate `read` and `write` pools. Migrations are idempotent (`IF NOT EXISTS`) for safe CI/CD runs.
