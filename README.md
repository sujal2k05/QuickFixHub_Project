# QuickFixHub – Home Services Booking Platform

A full-stack home services booking platform built with **React JS (Vite)**, **Java Spring Boot 3.3**, **Spring Data JPA**, and **MySQL 8**, featuring the **Warm Editorial (Terracotta + Cream)** visual identity.

---

## Tech Stack

- **Frontend**: React 18, Vite 5, React Router 6, DM Serif Display + DM Sans, Font Awesome 6
- **Backend**: Java 21, Spring Boot 3.3.5 (REST APIs + `HttpSession` auth), Spring Data JPA / Hibernate
- **Database**: MySQL 8.0 (`quickfixhub_db`) — preserves the exact legacy tables (`User`, `Provider`, `OrderService`) and column names (`servideProviderContact`, etc.)

---

## Project Structure

```text
QuickFixHub-main/
├── backend/                     # Spring Boot REST API (Maven)
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/sujal/quickfixhub/
│       │   ├── QuickFixHubApplication.java
│       │   ├── config/          # CORS & global error handling
│       │   ├── controller/      # Auth, User, Provider, OrderService, Admin REST APIs
│       │   ├── model/           # JPA Entities (User, Provider, OrderService)
│       │   └── repository/      # Spring Data JPA Repositories
│       └── resources/
│           ├── application.properties
│           └── application.properties.example
├── frontend/                    # React JS + Vite SPA
│   ├── package.json
│   ├── vite.config.js           # Proxies /api -> http://localhost:8080
│   ├── index.html
│   └── src/
│       ├── App.jsx
│       ├── components/          # Navbar, Footer, PasswordInput, StatusBadge, ProtectedRoute
│       ├── constants/           # Trade & service categories
│       ├── context/             # AuthContext, BookingContext
│       ├── pages/               # Customer, Provider, Admin, Booking & Order pages
│       ├── services/api.js      # Centralized REST client
│       └── styles/theme.css     # Warm Editorial design system
├── .gitignore
└── README.md
```

---

## Getting Started

### 1. Database Setup (MySQL)

Create the database (existing QuickFixHub tables remain compatible automatically):

```sql
CREATE DATABASE quickfixhub_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Hibernate runs with `spring.jpa.hibernate.ddl-auto=update` and `PhysicalNamingStrategyStandardImpl`, so tables (`User`, `Provider`, `OrderService`) are created or reused cleanly.

### 2. Configure MySQL Credentials

Copy `backend/src/main/resources/application.properties.example` to `backend/application-local.properties` (gitignored) and set your credentials:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/quickfixhub_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
spring.datasource.username=YOUR_DATABASE_USERNAME
spring.datasource.password=YOUR_DATABASE_PASSWORD

app.admin.email=admin@gmail.com
app.admin.password=admin123
```

You can also pass `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` as environment variables.

### 3. Run the Spring Boot Backend

```bash
cd backend
mvn spring-boot:run
```

Backend runs on `http://localhost:8080`.

### 4. Run the React Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173` and proxies `/api/*` requests to `http://localhost:8080`.

---

## Default Admin Portal

- **URL**: `/adminLogin`
- **Email**: `admin@gmail.com`
- **Password**: `admin123`

---

## Key Features & Routes

- **Public**: `/`, `/index`, `/searchProvider`, `/bookServiceStep1`, `/bookServiceStep2`, `/bookServiceStep3`, `/userBook`
- **Customer**: `/user_register`, `/userlogin`, `/userDashboard`, `/pending`, `/approved`, `/disapproved`
- **Service Partner (Provider)**: `/provider_register`, `/providerLogin`, `/providerDashboard`, `/providerOrders`, `/providerOrdersToday`, `/providerOrdersLast7Days`
- **Admin**: `/adminLogin`, `/admindashboard`, `/viewAllProviders`, `/viewApprovedProviders`, `/disapprovedProvider`, `/viewUsers`, `/viewApproveOrder`
- **Shared Orders Log**: `/viewOrders`, `/viewOrder`

---

## REST API Overview

| Group | Method & Path | Description |
|-------|---------------|-------------|
| Auth | `GET /api/auth/me` | Current session user/provider/admin |
| Auth | `POST /api/auth/logout` | Invalidate session |
| Users | `POST /api/users/register` | Register a customer |
| Users | `POST /api/users/login` | Customer sign in |
| Users | `GET /api/users/dashboard` | Live customer counts & recent orders |
| Users | `GET /api/users/orders?status=` | Customer orders filtered by status |
| Providers | `POST /api/providers/register` | Register partner (`pending` status) |
| Providers | `POST /api/providers/login` | Provider sign in |
| Providers | `GET /api/providers/search?category=&pincode=` | Search providers by trade & pincode |
| Providers | `GET /api/providers/dashboard` | Live provider counts & status |
| Providers | `GET /api/providers/orders` | All orders assigned to provider |
| Providers | `GET /api/providers/orders/today` | Today's orders for provider |
| Providers | `GET /api/providers/orders/last7days` | Last 7 days orders for provider |
| Orders | `POST /api/orders` | Create a new booking (approved providers only, enforces working hours & no double-booking) |
| Orders | `GET /api/orders/booked-slots?providerContact=&date=` | Fetch already-booked slots & working hours for a provider |
| Orders | `GET /api/orders` | List all orders (requires login) |
| Orders | `PATCH /api/orders/{id}/status` | Update status (`approved` / `disapproved` / `completed` with optional charge & notes) |
| Orders | `POST /api/orders/{id}/issue-photo` | Upload customer before-work photo (JPEG/PNG/WebP, max 5 MB) |
| Orders | `POST /api/orders/{id}/completion-photo` | Upload provider after-work photo (JPEG/PNG/WebP, max 5 MB) |
| Orders | `GET /api/orders/{id}/invoice-data` | View structured invoice JSON (customer, provider, or admin) |
| Orders | `PUT /api/orders/{id}/invoice` | Edit itemized invoice, discount, GST/tax, notes & payment status (provider/admin) |
| Orders | `GET /api/orders/{id}/invoice` | Download Invoice PDF for a completed order |
| Uploads | `GET /api/uploads/{filename}` | Serve uploaded booking photos |

---

## Deployment

### Option A: Cloud (Free/Low-Cost Stack)
1. **MySQL Database** (Railway / Aiven / TiDB Cloud): Create `quickfixhub_db` and note the JDBC URL, username, and password.
2. **Backend (Render or Railway)** — Deploy `backend/` using [backend/Dockerfile](backend/Dockerfile) with environment variables:
   - `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD` (use a strong password)
   - `CORS_ORIGINS=https://your-frontend.vercel.app`
   - `COOKIE_SAME_SITE=none` and `COOKIE_SECURE=true` (required for cross-domain session cookies over HTTPS)
   - Attach a persistent disk mounted at `/app/uploads` so uploaded photos survive restarts.
3. **Frontend (Vercel)** — Import the repo with Root Directory set to `frontend`, Framework `Vite`, and environment variable:
   - `VITE_API_BASE_URL=https://your-backend-url`

### Option B: Docker Compose (Single Server / Local)
```bash
DB_PASSWORD=your_strong_password ADMIN_PASSWORD=your_admin_password docker compose up --build -d
```
Opens the app at `http://localhost` (nginx proxies `/api` to Spring Boot).
| Admin | `POST /api/admin/login` | Admin sign in |
| Admin | `GET /api/admin/dashboard` | Live platform analytics counts |
| Admin | `GET /api/admin/providers?status=` | List providers (optional status filter) |
| Admin | `PATCH /api/admin/providers/{contact}/status` | Approve / disapprove / reinstate provider |
| Admin | `GET /api/admin/users` | Customer directory |
| Admin | `GET /api/admin/orders` | All orders + status breakdown |
| Ratings | `POST /api/ratings` | Submit or update rating (1–5 stars + optional review) for a confirmed booking |
| Ratings | `GET /api/ratings/summaries` | Average rating & review count per provider |
| Ratings | `GET /api/ratings/provider/{contact}` | Provider rating summary & reviews |
| Ratings | `GET /api/ratings/provider-me` | Logged-in provider's ratings & reviews |
| Ratings | `GET /api/ratings/my` | Logged-in customer's submitted ratings |
