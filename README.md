# Skillora - Advanced E-Learning Hub

Skillora is a modern, containerized E-Learning platform designed with a microservices architecture. It provides a highly interactive and premium user experience inspired by leading platforms like Coursera and Udemy. 

The application is fully containerized using Docker and Docker Compose, making it incredibly easy to deploy and scale.

## 🏗 System Architecture

Skillora relies on a multi-container architecture orchestrated by Docker Compose:

1. **Frontend (Nginx + React SPA):** A React application built with Vite, served via an ultra-fast Nginx container. It utilizes a modern glassmorphism design system, Lucide icons, and protected React routing.
2. **Backend (Node.js + Express):** A robust REST API running on Node 20. It handles JWT authentication, course management, progress tracking, and platform statistics.
3. **Database (PostgreSQL 15):** A relational database used for persistent data storage.
4. **ORM (Prisma):** Handles database migrations, schema definitions, and provides a type-safe database client.
5. **Reverse Proxy (Main Nginx):** Acts as the API Gateway, intelligently routing traffic between the Frontend SPA and the Backend API on a unified port.

## 🚀 Tech Stack

- **Frontend:** React, React Router DOM, Vite, Vanilla CSS
- **Backend:** Node.js, Express.js, JSON Web Tokens (JWT), bcryptjs
- **Database:** PostgreSQL, Prisma ORM
- **Infrastructure:** Docker, Docker Compose, Nginx
- **CI/CD:** GitHub Actions

## ✨ Key Features

### Public Features
- **Modern Landing Page:** Premium UI with dynamic layouts and conversion-optimized elements.
- **Authentication:** Secure Registration and Login with JWT sessions.
- **Course Catalog:** Global search page to browse available courses and categories.
- **Course Details:** Rich course overview pages with dynamic enrollment modals.

### Student Features
- **Student Dashboard:** "My Learning" panel tracking active enrollments and visual progress bars.
- **Course Player:** Interactive video player environment.
- **Curriculum Sidebar:** Real-time lesson tracking and manual "Mark as Complete" functionality.

### Admin/Instructor Features
- **Instructor Dashboard:** Real-time analytics (Total users, active courses, enrollments).
- **User Management:** View recently joined users and their roles.
- **Course Creation:** Publish new courses instantly.
- **Lesson Management:** Dynamic curriculum builder. Add lessons, lesson notes, and embed YouTube videos directly into the course player.

## 🛠 Prerequisites

- Docker
- Docker Desktop (or equivalent engine)

## 📦 Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone <repo-url>
   cd skillora
   ```

2. **Start the application:**
   The entire stack is containerized. To build and start the application in detached mode, run:
   ```bash
   docker compose up --build -d
   ```

3. **Access the application:**
   - Frontend (Web App): `http://localhost`
   - Backend API: `http://localhost/api` (Routed internally via Nginx)

4. **Default Seeded Accounts:**
   The database is automatically seeded with demo data on build.
   - **Admin / Instructor:** `admin@skillora.com` | Password: `admin123`
   - **Student:** `student@skillora.com` | Password: `admin123`

## 📁 Project Structure

```text
skillora/
├── backend/                  # Node.js + Express REST API
│   ├── prisma/
│   │   └── schema.prisma     # Database schema and models
│   ├── Dockerfile            # Backend container configuration
│   └── server.js             # API Routes and logic
├── frontend/                 # React SPA
│   ├── src/
│   │   ├── components/       # Reusable UI components (Modals, Skeletons, Navbar)
│   │   ├── pages/            # Page views (Dashboards, Course Player, Landing)
│   │   ├── App.jsx           # Routing and Auth logic
│   │   └── index.css         # Global design system
│   ├── Dockerfile            # Multi-stage build (Node -> Nginx)
│   └── nginx.conf            # SPA Fallback routing config
├── nginx/                    # Main Reverse Proxy
│   ├── Dockerfile
│   └── nginx.conf            # API Gateway routing rules
├── .github/workflows/        # CI/CD pipelines
└── docker-compose.yml        # Orchestration configuration
```

## 🔒 Environment Variables (Backend)

| Variable | Description | Default Value |
|----------|-------------|---------------|
| `PORT` | Backend Internal Port | `5001` |
| `DATABASE_URL` | PostgreSQL Connection String | `postgresql://skillora_user:skillora_password@db:5432/skillora_db?schema=public` |
| `JWT_SECRET` | Secret key for signing tokens | `super-secret-jwt-key` |

*(Note: In a production environment, always use a `.env` file and never hardcode secrets.)*
