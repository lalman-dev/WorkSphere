# WorkSphere architecture

## Shape

WorkSphere is a modular monolith organized around four backend projects and one browser client:

- **Domain** defines organization-owned entities, enumerations and invariants.
- **Application** exposes use-case services, DTOs, paging models and persistence/tenant abstractions.
- **Infrastructure** implements EF Core persistence, ASP.NET Core Identity and JWT token generation.
- **API** handles HTTP concerns, authorization, validation, dependency injection and exception mapping.
- **Web** is a React + TypeScript SPA that communicates with the API through typed fetch helpers.

The dependency direction is inward: API and Infrastructure depend on Application and Domain; Application depends on Domain; Domain has no project dependencies.

## Tenant boundary

The authenticated JWT contains an `org` claim. `CurrentOrganizationContext` exposes that claim to the request scope. EF Core query filters are applied to `Employee`, `Project` and `WorkTask`; API services do not accept an organization ID from the browser. `WorkSphereDbContext` also checks every tenant-scoped added/modified/deleted entry at save time. A new record must carry the current organization ID, and existing records cannot be changed across tenant boundaries.

The Organization and Identity tables are not globally filtered because registration and sign-in happen before an organization claim exists. Identity users are associated with one organization through `ApplicationUser.OrganizationId`.

## Authentication and authorization

ASP.NET Core Identity stores password hashes and applies password complexity and lockout rules. The API issues signed JWT access tokens containing the user ID, organization ID, name and application roles. Role policies are applied to write endpoints:

- `Admin`: full employee/project/task administration.
- `Manager`: create and update employees, projects and tasks.
- `Employee`: read-only access to the organization workspace.

Registration creates the organization, account and initial Admin role assignment in a database transaction. Login uses Identity's lockout-aware password verification. Authentication endpoints are rate limited by remote client IP.

## Persistence

SQLite is the local default to keep the repository easy to run on macOS, including Apple silicon. The database file is created under `server/WorkSphere.API/App_Data/` and is ignored by Git. EF Core `EnsureCreated` is used for this first MVP bootstrap; a production evolution should replace it with checked-in EF Core migrations and a managed relational database.

## Web client

The SPA uses React Router for navigation and an authentication context for session state. A small API client attaches the bearer token and normalizes network/API errors. Access tokens live in `sessionStorage`, so closing the browser tab ends the local session. Protected routes redirect to sign-in when no session is available.

## Request path

```mermaid
flowchart TD
  Browser[React browser client] -->|HTTP + bearer token| Api[ASP.NET Core API]
  Api --> Auth[Identity + JWT validation]
  Auth --> Tenant[Current organization claim]
  Tenant --> App[Application services]
  App --> Db[EF Core DbContext]
  Db --> Filters[Organization query filters + save guards]
  Filters --> Sqlite[(SQLite database)]
```

## Production hardening backlog

Before handling real company or employee data, add EF Core migrations, secure cookie-based sessions or carefully managed token refresh/revocation, verified email, password reset, audit logging, observability, database backup/restore, TLS termination and hardened secret management. The demo seed account and development JWT key must never be used in production.
