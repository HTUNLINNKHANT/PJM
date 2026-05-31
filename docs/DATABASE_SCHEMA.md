# Database Schema

## Entity Relationship Diagram

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│ departments │────▶│    teams     │────▶│  projects   │
│             │     │              │     │             │
│ id          │     │ id           │     │ id          │
│ name        │     │ name         │     │ name        │
│ description │     │ description  │     │ description │
│ manager_id  │◀─┐  │ department_id│     │ status      │
└─────────────┘  │  │ leader_id   │◀─┐  │ team_id     │
                 │  └──────────────┘  │  │ creator_id  │
                 │                    │  │ start_date  │
                 │                    │  │ end_date    │
                 │                    │  └─────────────┘
                 │                    │        │
                 │  ┌──────────────┐  │        │
                 └──│    users     │──┘        ▼
                    │              │     ┌─────────────┐
                    │ id           │     │    tasks    │
                    │ email        │     │             │
                    │ password     │     │ id          │
                    │ first_name   │     │ title       │
                    │ last_name    │     │ description │
                    │ role         │     │ status      │
                    │ avatar       │     │ priority    │
                    │ is_active    │     │ due_date    │
                    │ department_id│     │ project_id  │
                    │ team_id      │     │ assignee_id │
                    └──────────────┘     │ creator_id  │
                           │             └─────────────┘
                           │                    │
                           ▼                    ▼
                    ┌──────────────┐     ┌──────────────┐
                    │notifications │     │task_comments │
                    │              │     │              │
                    │ id           │     │ id           │
                    │ title        │     │ content      │
                    │ message      │     │ task_id      │
                    │ is_read      │     │ author_id    │
                    │ type         │     └──────────────┘
                    │ user_id      │
                    └──────────────┘     ┌──────────────────┐
                                        │task_attachments  │
                    ┌──────────────┐    │                  │
                    │activity_logs │    │ id               │
                    │              │    │ file_name        │
                    │ id           │    │ file_path        │
                    │ action       │    │ file_size        │
                    │ entity       │    │ mime_type        │
                    │ entity_id    │    │ task_id          │
                    │ details      │    │ uploader_id      │
                    │ user_id      │    └──────────────────┘
                    └──────────────┘
```

## Tables

### users
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK, default uuid |
| email | VARCHAR | UNIQUE, NOT NULL |
| password | VARCHAR | NOT NULL |
| first_name | VARCHAR | NOT NULL |
| last_name | VARCHAR | NOT NULL |
| role | ENUM | NOT NULL, default JUNIOR_DEVELOPER |
| avatar | VARCHAR | NULLABLE |
| is_active | BOOLEAN | default true |
| department_id | UUID | FK → departments.id |
| team_id | UUID | FK → teams.id |
| created_at | TIMESTAMP | default now() |
| updated_at | TIMESTAMP | auto-update |

### departments
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| name | VARCHAR | UNIQUE, NOT NULL |
| description | TEXT | NULLABLE |
| manager_id | UUID | FK → users.id |
| created_at | TIMESTAMP | default now() |
| updated_at | TIMESTAMP | auto-update |

### teams
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| name | VARCHAR | NOT NULL |
| description | TEXT | NULLABLE |
| department_id | UUID | FK → departments.id, NOT NULL |
| leader_id | UUID | FK → users.id |
| created_at | TIMESTAMP | default now() |
| updated_at | TIMESTAMP | auto-update |

### projects
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| name | VARCHAR | NOT NULL |
| description | TEXT | NULLABLE |
| status | ENUM | default PLANNING |
| start_date | TIMESTAMP | NULLABLE |
| end_date | TIMESTAMP | NULLABLE |
| team_id | UUID | FK → teams.id, NOT NULL |
| creator_id | UUID | FK → users.id, NOT NULL |
| created_at | TIMESTAMP | default now() |
| updated_at | TIMESTAMP | auto-update |

### tasks
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| title | VARCHAR | NOT NULL |
| description | TEXT | NULLABLE |
| status | ENUM | default TODO |
| priority | ENUM | default MEDIUM |
| due_date | TIMESTAMP | NULLABLE |
| project_id | UUID | FK → projects.id, NOT NULL |
| assignee_id | UUID | FK → users.id |
| creator_id | UUID | FK → users.id, NOT NULL |
| created_at | TIMESTAMP | default now() |
| updated_at | TIMESTAMP | auto-update |

### task_comments
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| content | TEXT | NOT NULL |
| task_id | UUID | FK → tasks.id, CASCADE |
| author_id | UUID | FK → users.id, NOT NULL |
| created_at | TIMESTAMP | default now() |
| updated_at | TIMESTAMP | auto-update |

### task_attachments
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| file_name | VARCHAR | NOT NULL |
| file_path | VARCHAR | NOT NULL |
| file_size | INT | NOT NULL |
| mime_type | VARCHAR | NOT NULL |
| task_id | UUID | FK → tasks.id, CASCADE |
| uploader_id | UUID | FK → users.id, NOT NULL |
| created_at | TIMESTAMP | default now() |

### notifications
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| title | VARCHAR | NOT NULL |
| message | TEXT | NOT NULL |
| is_read | BOOLEAN | default false |
| type | VARCHAR | default 'info' |
| link | VARCHAR | NULLABLE |
| user_id | UUID | FK → users.id, NOT NULL |
| created_at | TIMESTAMP | default now() |

### activity_logs
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| action | VARCHAR | NOT NULL |
| entity | VARCHAR | NOT NULL |
| entity_id | VARCHAR | NOT NULL |
| details | TEXT | NULLABLE |
| user_id | UUID | FK → users.id, NOT NULL |
| created_at | TIMESTAMP | default now() |

## Enums

### Role
- DEPARTMENT_MANAGER
- TEAM_LEADER
- SENIOR_DEVELOPER
- JUNIOR_DEVELOPER

### TaskStatus
- TODO
- IN_PROGRESS
- REVIEW
- DONE

### TaskPriority
- LOW
- MEDIUM
- HIGH
- URGENT

### ProjectStatus
- PLANNING
- ACTIVE
- ON_HOLD
- COMPLETED
- CANCELLED
