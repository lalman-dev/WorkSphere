# API reference

Base URL for local development: `http://localhost:5000`

Business endpoints require `Authorization: Bearer <access-token>`. Request and response JSON use camelCase. Enum values are serialized as camelCase strings.

## Health

- `GET /api/health/live` — confirms the process is running.
- `GET /api/health/ready` — checks whether the configured database can be reached.

## Authentication

### `POST /api/auth/register`

```json
{
  "organizationName": "Northstar Studio",
  "fullName": "Alex Morgan",
  "email": "alex@example.com",
  "password": "StrongPassword!2026"
}
```

Creates a new organization and its first Admin user, then returns `accessToken`, `expiresAtUtc` and a `user` summary.

### `POST /api/auth/login`

```json
{
  "email": "alex@example.com",
  "password": "StrongPassword!2026"
}
```

### `GET /api/auth/me`

Returns the current user's ID, name, email, organization ID and roles.

## Dashboard

### `GET /api/dashboard/summary`

Returns `totalEmployees`, `activeEmployees`, `totalProjects`, `activeProjects`, `totalTasks`, `openTasks`, `completedTasks` and up to five recent projects.

## Employees

- `GET /api/employees?search=&page=1&pageSize=20`
- `GET /api/employees/{id}`
- `POST /api/employees` — Admin/Manager
- `PUT /api/employees/{id}` — Admin/Manager
- `DELETE /api/employees/{id}` — Admin

Create/update body:

```json
{
  "fullName": "Maya Chen",
  "email": "maya@example.com",
  "jobTitle": "Product Designer",
  "department": "Design"
}
```

## Projects

- `GET /api/projects?search=&page=1&pageSize=20`
- `GET /api/projects/{id}`
- `POST /api/projects` — Admin/Manager
- `PUT /api/projects/{id}` — Admin/Manager
- `DELETE /api/projects/{id}` — Admin

Create/update body:

```json
{
  "name": "Website experience refresh",
  "code": "WEB-024",
  "description": "A focused redesign of the website.",
  "startDate": "2026-12-01",
  "dueDate": "2027-02-15",
  "budget": 42000,
  "status": "active"
}
```

Statuses: `planning`, `active`, `onHold`, `completed`, `cancelled`.

## Tasks

- `GET /api/tasks?search=&projectId=&page=1&pageSize=50`
- `POST /api/tasks` — Admin/Manager
- `PUT /api/tasks/{id}` — Admin/Manager
- `PATCH /api/tasks/{id}/status` — Admin/Manager
- `DELETE /api/tasks/{id}` — Admin/Manager

Create/update body:

```json
{
  "projectId": "00000000-0000-0000-0000-000000000000",
  "title": "Approve homepage direction",
  "description": "Review the latest concept with stakeholders.",
  "assigneeEmployeeId": null,
  "dueDate": "2027-01-08",
  "priority": "high"
}
```

Task priorities: `low`, `medium`, `high`, `urgent`. Task statuses: `todo`, `inProgress`, `blocked`, `done`.

Status update body:

```json
{ "status": "inProgress" }
```

## Error format

Unhandled request errors are returned as Problem Details. Common status codes are `400` for invalid input, `401` for missing/invalid authentication, `403` for insufficient role or tenant-boundary rejection, `404` for missing organization-scoped records, `409` for duplicate/conflicting data, and `429` for auth rate limiting.
