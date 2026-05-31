# API Endpoints

Base URL: `http://localhost:3001/api`

## Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | /auth/login | Login with email/password | No |
| POST | /auth/register | Register new user | No |
| GET | /auth/profile | Get current user profile | Yes |

## Users

| Method | Endpoint | Description | Roles |
|--------|----------|-------------|-------|
| GET | /users | List all users (paginated) | Manager, Leader |
| GET | /users/:id | Get user by ID | All |
| PATCH | /users/:id | Update user | Manager |
| DELETE | /users/:id | Deactivate user | Manager |

## Departments

| Method | Endpoint | Description | Roles |
|--------|----------|-------------|-------|
| POST | /departments | Create department | Manager |
| GET | /departments | List departments | All |
| GET | /departments/:id | Get department details | All |
| PATCH | /departments/:id | Update department | Manager |
| DELETE | /departments/:id | Delete department | Manager |

## Teams

| Method | Endpoint | Description | Roles |
|--------|----------|-------------|-------|
| POST | /teams | Create team | Manager |
| GET | /teams | List teams | All |
| GET | /teams/:id | Get team details | All |
| PATCH | /teams/:id | Update team | Manager, Leader |
| DELETE | /teams/:id | Delete team | Manager |
| POST | /teams/:id/members/:userId | Add member to team | Manager, Leader |
| DELETE | /teams/:id/members/:userId | Remove member from team | Manager, Leader |

## Projects

| Method | Endpoint | Description | Roles |
|--------|----------|-------------|-------|
| POST | /projects | Create project | Manager, Leader |
| GET | /projects | List projects (paginated, filterable) | All |
| GET | /projects/:id | Get project with tasks | All |
| PATCH | /projects/:id | Update project | Manager, Leader |
| DELETE | /projects/:id | Delete project | Manager, Leader |

## Tasks

| Method | Endpoint | Description | Roles |
|--------|----------|-------------|-------|
| POST | /tasks | Create task | Manager, Leader |
| GET | /tasks | List tasks (paginated, filterable) | All |
| GET | /tasks/my-tasks | Get current user's tasks | All |
| GET | /tasks/kanban/:projectId | Get kanban board for project | All |
| GET | /tasks/:id | Get task with comments/attachments | All |
| PATCH | /tasks/:id | Update task | All |
| DELETE | /tasks/:id | Delete task | Manager, Leader |

## Comments

| Method | Endpoint | Description | Roles |
|--------|----------|-------------|-------|
| POST | /comments | Add comment to task | All |
| GET | /comments/task/:taskId | Get comments for task | All |
| PATCH | /comments/:id | Update own comment | All |
| DELETE | /comments/:id | Delete own comment | All |

## Attachments

| Method | Endpoint | Description | Roles |
|--------|----------|-------------|-------|
| POST | /attachments/task/:taskId | Upload file to task | All |
| GET | /attachments/task/:taskId | Get attachments for task | All |
| DELETE | /attachments/:id | Delete attachment | All |

## Notifications

| Method | Endpoint | Description | Roles |
|--------|----------|-------------|-------|
| GET | /notifications | Get user notifications | All |
| GET | /notifications/unread-count | Get unread count | All |
| PATCH | /notifications/:id/read | Mark as read | All |
| PATCH | /notifications/read-all | Mark all as read | All |

## Reports

| Method | Endpoint | Description | Roles |
|--------|----------|-------------|-------|
| GET | /reports/dashboard | Dashboard statistics | All |
| GET | /reports/projects | Project progress | Manager, Leader |
| GET | /reports/tasks/distribution | Task status distribution | All |
| GET | /reports/teams/performance | Team performance metrics | Manager, Leader |

## Activity Logs

| Method | Endpoint | Description | Roles |
|--------|----------|-------------|-------|
| GET | /activity-logs | All activity logs (paginated) | All |
| GET | /activity-logs/recent | Recent activity | All |
| GET | /activity-logs/my | Current user's activity | All |

## Query Parameters

### Pagination
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)
- `search` - Search term

### Task Filters
- `status` - TODO, IN_PROGRESS, REVIEW, DONE
- `priority` - LOW, MEDIUM, HIGH, URGENT
- `assigneeId` - Filter by assignee
- `projectId` - Filter by project

### Project Filters
- `status` - PLANNING, ACTIVE, ON_HOLD, COMPLETED, CANCELLED
- `teamId` - Filter by team
