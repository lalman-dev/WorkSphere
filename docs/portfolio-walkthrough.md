# WorkSphere portfolio walkthrough

Use this page to explain the project in a code review, demo or technical interview.

## 60-second overview

WorkSphere is a full-stack team operations MVP. The React + TypeScript client talks to an ASP.NET Core 10 API. The backend is separated into Domain, Application, Infrastructure and API projects. It supports organization accounts, role-based access, an employee directory, projects, task assignment and an operational dashboard. SQLite keeps the local development setup portable, including on Apple silicon.

## Technical decisions worth discussing

### Organization-level data isolation

The browser never sends an organization ID to decide which records it may access. A validated JWT carries the organization claim. The request-scoped organization context feeds EF Core global query filters, while the DbContext checks tenant ownership again when tenant-scoped changes are saved. This is defense in depth: query filters constrain reads and save-time checks guard writes.

### Identity and authorization

ASP.NET Core Identity handles password hashing, password policy and lockout. The API issues signed JWT access tokens containing the user and organization IDs plus application roles. Controller actions apply role restrictions to create, update and delete operations.

### Domain invariants

Entities normalize user input and reject invalid values at construction or update time. Examples include requiring an organization for employee/project/task records, normalizing employee email and project codes, preventing a project due date before its start date, and rejecting negative project budgets.

### Application boundaries

Controllers are thin HTTP adapters. Employee, project, dashboard and task behavior lives behind application services. The Application project depends on Domain and abstracts persistence and the current organization; Infrastructure implements those concerns.

### Local-first persistence

SQLite avoids a separate database server for local onboarding. The MVP bootstraps the schema with `EnsureCreated`. A production evolution should move to checked-in migrations and a managed relational database.

## Demo flow

1. Sign in using the Development demo account shown on the login screen.
2. Review the organization-level counts and recent projects on Overview.
3. Search the People directory, then create or update a sample employee.
4. Open Projects and review the seeded initiatives, dates, budget and status.
5. Open Tasks, create a task, assign it to an employee and change its status.
6. Register a second organization in a private browser session to show that its people, projects and tasks are separate.

## Honest scope statement

This is a functioning portfolio MVP, not a complete enterprise HR suite. It does not yet include invitations, employee self-service accounts, leave/attendance, payroll, billing, audit history, refresh-token revocation or production observability. Those are deliberate follow-on areas rather than features to claim as complete.

## Useful commands

```bash
# Backend build and tests
dotnet build server/WorkSphere.slnx
dotnet test server/WorkSphere.slnx

# Frontend production build
cd client/worksphere-web
npm install
npm run build
```
