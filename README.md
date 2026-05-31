# ProjectHub — Project Management Application

A modern, full-stack project management web application with role-based access control, team management, task tracking, and performance monitoring.

## Tech Stack

- **Frontend:** Next.js 14 + React + TypeScript + Tailwind CSS + shadcn/ui
- **Backend:** NestJS + TypeScript + Prisma + PostgreSQL
- **Auth:** JWT + Role-Based Access Control
- **State:** Zustand

## Project Structure

```
pjm/
├── frontend/          # Next.js frontend application
├── backend/           # NestJS backend application
└── docs/              # Documentation (API, DB schema, dev plan)
```

## Roles & Permissions

| Role | Permissions |
|------|-------------|
| **Admin** | Full system access. Creates departments, manages all users, teams, projects, tasks |
| **Project Manager** | Sees own department members. Creates teams, assigns leaders. Creates/edits/deletes projects. Monitors member performance |
| **Team Leader** | Creates projects (auto-assigned to own team). Creates/assigns tasks to team members. Edits/deletes tasks. Monitors team performance |
| **Senior Developer** | Views assigned tasks. Updates task status. Adds comments. Uploads files |
| **Junior Developer** | Views assigned tasks. Updates own task status. Adds comments. Uploads files |

## Features

- Login with role-based quick demo access
- Dashboard with stats, progress, recent tasks, activity feed
- Project management with status tracking and kanban board
- Task management with priority, status, due dates, comments, attachments
- Team management with create/edit/delete teams
- Member performance monitoring (completion rate, overdue, active tasks)
- Notifications system
- Activity logs
- Reports with task distribution and project progress
- Settings with profile, security, and notification preferences
- Toast notifications and confirmation modals for all actions
- Responsive design

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 15+
- npm

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Update .env with your database credentials
npx prisma migrate dev
npx prisma db seed
npm run start:dev
```

### Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

## URLs

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:3001/api`
- Swagger Docs: `http://localhost:3001/api/docs`

## Default Credentials (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@example.com` | `password123` |
| Project Manager | `manager@example.com` | `password123` |
| Team Leader | `leader@example.com` | `password123` |
| Senior Developer | `senior@example.com` | `password123` |
| Junior Developer | `junior@example.com` | `password123` |

## Role Flow

```
Admin
 └── Creates departments, assigns Project Managers
      └── Project Manager (scoped to department)
           └── Creates teams, assigns Team Leaders
                └── Team Leader (scoped to team)
                     └── Creates projects (auto-assigned to own team)
                     └── Creates tasks, assigns to team members
                          └── Senior Developer
                          └── Junior Developer
```

## API Modules

- **Auth** — Login, register, profile
- **Users** — CRUD, scoped by role
- **Departments** — Admin only
- **Teams** — Create/edit/delete, scoped by department
- **Projects** — CRUD, scoped by team/department
- **Tasks** — CRUD with filters, scoped by role
- **Comments** — Add/edit/delete on tasks
- **Attachments** — File upload on tasks
- **Notifications** — Read/unread management
- **Reports** — Dashboard stats, project progress, member performance
- **Activity Logs** — Recent activity tracking

## Key Design Decisions

- **Black primary color** — Clean, professional SaaS look
- **List views** — Easier to scan than grids for data-heavy pages
- **Scoped data** — Each role only sees what's relevant to them
- **Auto-assignment** — Team Leader's team is auto-assigned when creating projects
- **Toast notifications** — Non-blocking feedback for all actions
- **Confirmation modals** — For destructive actions (delete)
- **SelectField component** — List-style picker instead of native dropdowns
