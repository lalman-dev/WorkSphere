# WorkSphere

**A multi-tenant team and project management workspace built with React, TypeScript and .NET 10.**

WorkSphere is a portfolio-ready full-stack application with organization registration, role-based access, employee records, project planning, task tracking and an operational dashboard. The repository is self-contained and includes a real Git commit history.

## What is included

- **Organization accounts** — register a workspace, sign in, and receive a JWT access token.
- **Role-based access** — `Admin`, `Manager` and `Employee` roles control write operations.
- **People directory** — search, create, update and remove employee records.
- **Project register** — manage project codes, descriptions, dates, budgets and status.
- **Task management** — create and assign tasks, set priorities and due dates, and update workflow status.
- **Dashboard** — organization-scoped employee, project and task metrics with recent projects.
- **Tenant isolation** — organization identity comes from a validated JWT claim; EF Core query filters and save-time checks prevent cross-organization access.
- **Local persistence** — SQLite is the default database, so the app runs on Apple silicon without Docker or a SQL Server container.
- **API documentation and health checks** — OpenAPI in Development, plus live and ready endpoints.

This is a functional MVP and a learning/portfolio project. It is not a certified HR, payroll or enterprise compliance product.

## Requirements

- .NET SDK **10.0.100 or newer in the .NET 10 feature band** (the repository permits later 10.0 feature SDKs).
- Node.js 22.12 or newer and npm 11.6.2 (or a compatible newer npm).
- Git.

No database server or Docker installation is required for local development.

## Run locally on macOS

Open Terminal in the extracted repository folder.

### 1. Start the API

```bash
dotnet --version
dotnet restore server/WorkSphere.slnx
dotnet build server/WorkSphere.slnx
dotnet test server/WorkSphere.slnx
dotnet run --project server/WorkSphere.API -- --urls http://localhost:5000
```

On first startup in the Development environment, the API creates the SQLite database at `server/WorkSphere.API/App_Data/worksphere.db` and seeds a demonstration workspace. The `App_Data` directory and database are ignored by Git.

- API health: <http://localhost:5000/api/health/live>
- Database readiness: <http://localhost:5000/api/health/ready>
- OpenAPI document: <http://localhost:5000/openapi/v1.json>

**Demo sign-in**

| Field | Value |
|---|---|
| Email | `demo@worksphere.local` |
| Password | `WorkSphere!2026` |
| Workspace | Northstar Studio |

The seeded demo account is created only when `ASPNETCORE_ENVIRONMENT=Development`. Change or remove the demo credentials before deploying any public instance.

### 2. Start the React app

Open a second Terminal window in the repository folder:

```bash
cd client/worksphere-web
cp .env.example .env.local
npm install
npm run dev
```

Open <http://localhost:5173> and sign in with the demo credentials above. Vite reads `VITE_API_BASE_URL` from `.env.local`; the default points to the local API.

### 3. Build the frontend for production

```bash
cd client/worksphere-web
npm run build
```

The generated static site is written to `client/worksphere-web/dist/` (not committed).

## Git history

The `.git` directory is included in this archive with a sequence of implementation commits, not just a single imported snapshot. After extracting it, run:

```bash
git log --oneline --decorate -10
git status
```

The repository is initialized on `main` and should have a clean working tree. You can continue making commits normally. The local repository has no remote configured; connect it to your own GitHub repository only when you are ready:

```bash
git remote add origin https://github.com/YOUR-USERNAME/WorkSphere.git
git push -u origin main
```

## Configuration and security

- Default local database: SQLite at `server/WorkSphere.API/App_Data/worksphere.db`.
- Default API URL: `http://localhost:5000`.
- Default frontend URL: `http://localhost:5173`.
- Development JWT signing key: stored in `appsettings.Development.json` for local use only. It must be replaced through secure configuration for any non-development deployment.
- Never commit `.env`, local appsettings overrides, database files, or production secrets.
- Access tokens are held in browser `sessionStorage` and are cleared on sign-out or a rejected authenticated request. For a production identity system, prefer secure, HttpOnly, SameSite cookies with a deliberate CSRF strategy and a full token lifecycle.

Use .NET User Secrets for local secret overrides:

```bash
dotnet user-secrets init --project server/WorkSphere.API
dotnet user-secrets set "Jwt:SigningKey" "replace-with-a-long-random-secret-of-at-least-32-bytes" --project server/WorkSphere.API
```

Set the same value in your hosting provider's secret manager for non-development deployments. Set `ASPNETCORE_ENVIRONMENT=Production` there; the demo seeder will not run.

## Repository layout

```text
WorkSphere/
├── client/worksphere-web/       React + TypeScript + Vite client
├── server/
│   ├── WorkSphere.API/          HTTP API, auth, middleware and startup
│   ├── WorkSphere.Application/  Use cases, DTOs and abstractions
│   ├── WorkSphere.Domain/       Domain entities, invariants and enums
│   ├── WorkSphere.Infrastructure/ EF Core, SQLite, Identity and JWT
│   ├── WorkSphere.Tests/        xUnit domain and tenant-isolation tests
│   └── WorkSphere.slnx
├── docs/                        Architecture and endpoint notes
├── Directory.Packages.props     Central NuGet package versions
└── README.md
```

## API overview

All business endpoints except registration, login and health checks require `Authorization: Bearer <access-token>`.

| Area | Endpoint | Access |
|---|---|---|
| Health | `GET /api/health/live` | Public |
| Readiness | `GET /api/health/ready` | Public |
| Register | `POST /api/auth/register` | Public, rate limited |
| Login | `POST /api/auth/login` | Public, rate limited |
| Current user | `GET /api/auth/me` | Authenticated |
| Dashboard | `GET /api/dashboard/summary` | Authenticated |
| Employees | `GET/POST /api/employees` | Read: authenticated; create: Admin/Manager |
| Employee | `GET/PUT/DELETE /api/employees/{id}` | Read: authenticated; update: Admin/Manager; delete: Admin |
| Projects | `GET/POST /api/projects` | Read: authenticated; create: Admin/Manager |
| Project | `GET/PUT/DELETE /api/projects/{id}` | Read: authenticated; update: Admin/Manager; delete: Admin |
| Tasks | `GET/POST /api/tasks` | Read: authenticated; create: Admin/Manager |
| Task | `PUT /api/tasks/{id}` | Admin/Manager |
| Task status | `PATCH /api/tasks/{id}/status` | Admin/Manager |
| Task delete | `DELETE /api/tasks/{id}` | Admin/Manager |

See [`docs/api-reference.md`](docs/api-reference.md) for request and response shapes.

## Tests and known MVP boundaries

The xUnit suite covers domain invariants and EF Core tenant query/write boundaries using SQLite in-memory. Run it with `dotnet test server/WorkSphere.slnx`.

The app currently uses `EnsureCreated` to create the local SQLite schema for this first MVP. When the data model changes, back up and recreate the local demo database, or introduce and apply EF Core migrations before adopting it for ongoing data. Before production use, add migrations, refresh-token/session revocation, email verification, audit trails, role administration UI, structured observability, backup/restore, and deployment-specific security controls.

## License

This project is supplied as a portfolio and learning starter. Add a license before redistributing it as an open-source product.
