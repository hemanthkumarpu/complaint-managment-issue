# ResolveHub - Enterprise Complaint & Issue Management System

> **A modern, full-stack MERN issue tracker and resolution portal engineered with MongoDB, Express.js, React, Node.js, and a sleek Dark Glassmorphism UI.**

---

## 📖 Table of Contents

- [Overview](#overview)
- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [Key Features](#key-features)
- [User Roles & Permissions](#user-roles--permissions)
- [Complaint Lifecycle Workflow](#complaint-lifecycle-workflow)
- [Installation & Quickstart](#installation--quickstart)
- [Default Demo Credentials](#default-demo-credentials)
- [API Reference](#api-reference)
- [Frontend Routes](#frontend-routes)
- [Security & Authorization](#security--authorization)
- [Testing & Verification](#testing--verification)

---

## 🔍 Overview

**ResolveHub** is an end-to-end Complaint & Issue Management platform built for campuses, organizations, and service departments. It bridges the gap between citizens/students, assigned field resolvers, and system administrators with live transparent workflows, multi-channel notifications, discussion forums, analytical dashboards, and a citizen satisfaction reopen guarantee.

---

## 🏛 System Architecture

```
                               ┌─────────────────────────┐
                               │   Vite + React.js SPA   │
                               │  (Dark Glassmorphism)   │
                               └────────────┬────────────┘
                                            │  HTTP / JSON / FormData
                                            ▼
                               ┌─────────────────────────┐
                               │   Express.js REST API   │
                               └────────────┬────────────┘
                        ┌───────────────────┼───────────────────┐
                        │                   │                   │
                        ▼                   ▼                   ▼
                ┌───────────────┐   ┌───────────────┐   ┌───────────────┐
                │ JWT & Bcrypt  │   │  Multer File  │   │ Notification  │
                │     Auth      │   │    Upload     │   │    Engine     │
                └───────────────┘   └───────────────┘   └───────────────┘
                        │                   │                   │
                        └───────────────────┼───────────────────┘
                                            ▼
                               ┌─────────────────────────┐
                               │     MongoDB Database    │
                               │   (Mongoose Schemas)    │
                               └─────────────────────────┘
```

---

## 💻 Technology Stack

### Backend
- **Node.js & Express.js**: REST API server and routing architecture
- **MongoDB & Mongoose**: Document database with schema constraints, indexes, and automated population hooks
- **JWT (jsonwebtoken)**: Stateless token-based user authentication
- **bcryptjs**: Cryptographic password hashing (salt rounds: 10)
- **Multer**: Multi-file attachment handling with MIME-type and 5MB size limit validation
- **dotenv**: Secure runtime environment configuration

### Frontend
- **React.js 18 & Vite**: Ultra-fast SPA build tooling and hot-module replacement
- **Tailwind CSS**: Utility-first CSS configured with custom glassmorphic tokens, glow accents, and responsive layouts
- **Lucide React**: Vector icons
- **Recharts**: Responsive analytics visualizations (area trends, status bars, category distribution pie charts)
- **Axios**: HTTP client with request/response authorization interceptors

---

## ✨ Key Features

- **Multi-Role RBAC**: Strict backend authorization enforcing separation of concerns between `USER`, `STAFF`, and `ADMIN`.
- **Automated Ticket Numbering**: Unique human-readable complaint IDs (e.g. `CMP-000001`) automatically formatted via pre-save hooks.
- **Dynamic Real-Time Discussion Forum**: Threaded commenting on tickets with timestamps and author role badges.
- **Attachment Support**: Upload images, PDFs, and logs to provide context for issues.
- **Multi-Event Notifications**: Automatic notifications triggered for assignment, status progression, resolution, reopening, closure, and comments.
- **Resolution Verification**: Submitters can accept resolutions to close tickets or reject with feedback to trigger the **Reopen Guarantee**.
- **Interactive Analytics**: Admin charts displaying ticket load trends over time, status bottlenecks, and priority breakdowns.

---

## 👥 User Roles & Permissions

| Capability | `USER` (Citizen) | `STAFF` (Resolver) | `ADMIN` (Supervisor) |
|---|:---:|:---:|:---:|
| Register & Login | ✅ | ✅ | ✅ |
| Submit New Complaint & Attachments | ✅ | ❌ | ✅ |
| View Own Complaints | ✅ | ✅ (Assigned) | ✅ (All) |
| Post Discussion Comments | ✅ | ✅ | ✅ |
| Accept / Reject Resolution | ✅ | ❌ | ✅ |
| Update Status to In-Progress | ❌ | ✅ | ✅ |
| Submit Resolution Notes | ❌ | ✅ | ✅ |
| Reassign Staff Member | ❌ | ❌ | ✅ |
| Modify Ticket Priority | ❌ | ❌ | ✅ |
| Manage Users & Staff Directory | ❌ | ❌ | ✅ |
| Manage Categories Index | ❌ | ❌ | ✅ |
| Access Analytical Charts | ❌ | ❌ | ✅ |

---

## 🔄 Complaint Lifecycle Workflow

```
[ PENDING ] ────────► (Admin Assigns Staff) ────────► [ ASSIGNED ]
                                                            │
                                                  (Staff Starts Work)
                                                            │
                                                            ▼
                                                    [ IN_PROGRESS ]
                                                            │
                                                  (Staff Resolves Work)
                                                            │
                                                            ▼
                                                     [ RESOLVED ]
                                                     /          \
                                (Citizen Accepts)   /            \  (Citizen Rejects)
                                                   ▼              ▼
                                              [ CLOSED ]     [ REOPENED ]
                                                                  │
                                                       (Staff Re-evaluates)
                                                                  │
                                                                  ▼
                                                           [ IN_PROGRESS ]
```

---

## 🚀 Installation & Quickstart

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **MongoDB**: Local MongoDB instance or MongoDB Atlas URI

### 1. Clone & Setup

```bash
git clone <repository_url>
cd complaint-management-system
```

### 2. Backend Configuration

Create a `.env` file inside the `Backend/` directory:

```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/complaint_system?retryWrites=true&w=majority
JWT_SECRET=supersecretjwtkey_antigravity_2026_dev
CLIENT_URL=http://localhost:5173
```

Install backend dependencies and run the server:

```bash
cd Backend
npm install
npm run dev
# Server starts on http://localhost:5000 and automatically seeds demo data
```

### 3. Frontend Configuration

Create a `.env` file inside the `Frontend/` directory:

```env
VITE_API_URL=http://localhost:5000/api
VITE_USE_MOCK_API=false
```

Install frontend dependencies and launch the development server:

```bash
cd ../Frontend
npm install
npm run dev
# Frontend runs on http://localhost:5173
```

---

## 🔑 Default Demo Credentials

On initial boot, the backend automatically provisions test accounts:

| Role | Email | Password | Pre-loaded Responsibilities |
|---|---|---|---|
| **Administrator** | `admin@test.com` | `admin123` | Analytics, staff assignment, category configuration |
| **Field Staff** | `staff@test.com` | `staff123` | Task execution, progress notes, work resolution |
| **Citizen / User** | `user@test.com` | `user123` | Filing complaints, discussion threads, resolution verification |

> *Quick-login buttons are also provided on the `/login` screen for one-click evaluation.*

---

## 📡 API Reference

### Authentication
- `POST /api/auth/register` - Create a new user (`name`, `email`, `password`, `role`)
- `POST /api/auth/login` - Authenticate and obtain JWT (`email`, `password`)
- `GET /api/auth/me` - Retrieve current session profile *(Protected)*

### Complaints & Workflow
- `POST /api/complaints` - File a complaint with multipart file uploads *(Protected)*
- `GET /api/complaints/my` - Fetch tickets created by the authenticated user *(Protected)*
- `GET /api/complaints/:id` - Fetch single complaint details with comments & logs *(Protected)*
- `PUT /api/complaints/:id/accept` - Submitter accepts resolution and closes ticket *(Protected)*
- `PUT /api/complaints/:id/reject` - Submitter rejects resolution and reopens ticket (`reason`) *(Protected)*
- `POST /api/complaints/:id/comments` - Post a comment to the complaint thread *(Protected)*
- `GET /api/complaints/:id/comments` - Retrieve discussion messages for a ticket *(Protected)*

### Staff Workstation
- `GET /api/staff/complaints` - Fetch complaints assigned to the authenticated staff *(Staff / Admin)*
- `PUT /api/staff/complaints/:id/status` - Transition status (e.g. `IN_PROGRESS`) *(Staff / Admin)*
- `PUT /api/staff/complaints/:id/resolve` - Submit resolution note and mark `RESOLVED` *(Staff / Admin)*
- `GET /api/complaints/staff-stats/:staffId` - Metrics for staff workstation *(Protected)*

### Admin Operations
- `GET /api/admin/stats` - Analytical metrics for charts *(Admin)*
- `GET /api/admin/complaints` - Paginated repository with filters *(Admin)*
- `PUT /api/admin/complaints/:id/assign` - Assign complaint to staff (`assignedTo`) *(Admin)*
- `PUT /api/admin/complaints/:id/priority` - Update urgency level (`priority`) *(Admin)*
- `PUT /api/admin/complaints/:id/status` - Override ticket status *(Admin)*

### Categories & Users
- `GET /api/categories` - Fetch active categories
- `POST /api/categories` - Create a category *(Admin)*
- `GET /api/users` - List users directory *(Admin)*
- `GET /api/users/staff` - List active staff resolvers *(Admin / Staff)*
- `PUT /api/users/:id/status` - Toggle user active status *(Admin)*

### Notifications
- `GET /api/notifications` - Fetch user notifications *(Protected)*
- `PUT /api/notifications/:id/read` - Mark single notification as read *(Protected)*
- `PUT /api/notifications/mark-all/read` - Mark all notifications as read *(Protected)*

---

## 🗺 Frontend Routes

| Route | Role Access | Description |
|---|---|---|
| `/login` | Public | Sign in with email/password or quick-select roles |
| `/register` | Public | Citizen / Resolver account creation |
| `/user/dashboard` | `USER` | Citizen metrics overview and quick action shortcuts |
| `/user/complaints` | `USER` | Filterable table & card grid of user's filed complaints |
| `/user/create-complaint` | `USER` | Multi-field ticket submission with file attachments |
| `/user/complaints/:id` | `USER` | Ticket workspace with discussion forum & audit logs |
| `/staff/dashboard` | `STAFF` | Staff overview with active task counts |
| `/staff/complaints` | `STAFF` | Work list for assigned tickets |
| `/staff/complaints/:id` | `STAFF` | Resolution workstation to input repair notes |
| `/admin/dashboard` | `ADMIN` | High-level analytical charts with Recharts |
| `/admin/complaints` | `ADMIN` | Master directory with search, filtering & pagination |
| `/admin/complaints/:id` | `ADMIN` | Administrative ticket assignment & priority control |
| `/admin/users` | `ADMIN` | User accounts directory & activation toggles |
| `/admin/staff` | `ADMIN` | Staff accounts & workload management |
| `/admin/categories` | `ADMIN` | Category taxonomy index & CRUD |
| `/unauthorized` | All | Access denied guard fallback |

---

## 🔒 Security & Authorization

1. **Password Safety**: Handled through `bcryptjs` hashing; passwords are never stored in plaintext and excluded from Mongoose query projections (`select: false`).
2. **Authoritative Backend Protection**: Frontend route guards provide navigation ergonomics, while backend `protect` and `authorizeRoles` middlewares strictly validate JWT signature and role claims on every single API route.
3. **MIME & Storage Guard**: Multer ensures uploaded files strictly match whitelisted image/document MIME types and limits single files to 5MB.
4. **Sanitized User Output**: Controller responses sanitize database documents, removing internal hashes and metadata.

---

## 🧪 Testing & Verification

Run the automated 5-step end-to-end integration test against the backend API and MongoDB:

```bash
cd Backend
node test_e2e_integration.js
```

### Verified Test Sequences:
1. **TEST 1**: Citizen Registration, Login, Complaint Submission (`CMP-XXXXXX`), and Discussion Comment.
2. **TEST 2**: Admin Analytical Review, Priority Escalation to `CRITICAL`, Staff Assignment, and Event Notification.
3. **TEST 3**: Staff Assignment Acceptance, `IN_PROGRESS` Transition, and `RESOLVED` Work Note Submission.
4. **TEST 4**: Citizen Verification & Resolution Acceptance (Ticket Transitions to `CLOSED`).
5. **TEST 5**: Citizen Reopen Guarantee (Rejection with Feedback, Ticket Transitions to `REOPENED`, Staff Re-processes, Final Closure).

---

## 📄 License
This project is licensed under the MIT License.
