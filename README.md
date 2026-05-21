# Nucleo CMS Core & Admin GUI (v0.02 Beta)

Welcome to **Nucleo CMS v0.02**. This release introduces an optional, beautifully designed **Admin GUI** and dynamic Fastify API backend alongside the core modular CMS engine. You can now manage your sites, modules, database migrations, and active plugin states through a visual portal or continue using the streamlined `nucleo` CLI.

---

## 🏗️ Updated Architecture

Nucleo v0.02 splits the system into two key packages managed via a monorepo structure (utilizing **pnpm workspaces** and **turborepo**):

```
@nucleo/core (Required - ~15MB)
├── CLI (developer interface)
├── CoreAPI (shared programmatic logic)
├── Module Engine (loader, installer, migrator)
├── Database Layer (Prisma + SQLite)
└── Fastify Server (Dynamic API Backend) (NEW)

@nucleo/admin (Optional - ~40MB) (NEW)
├── Next.js App (portal UI)
├── API Client (Fetch-based service)
└── Module Management UI (Dashboard & manager panels)
```

---

## 📂 Project Structure

```
nucleo-cms/
├── packages/
│   ├── core/                          # Core CMS Engine & CLI
│   │   ├── bin/
│   │   │   └── nucleo.js
│   │   ├── prisma/
│   │   │   └── schema.prisma          # Database schema (SQLite)
│   │   └── src/
│   │       ├── api/
│   │       │   └── CoreAPI.ts         # Programmatic api
│   │       ├── cli/
│   │       │   ├── commands/
│   │       │   │   ├── dev.ts         # Boots Fastify (3001) + Next.js (3000)
│   │       │   │   └── init.ts        # Supports --with-admin setup
│   │       │   └── index.ts
│   │       └── server/
│   │           └── index.ts           # Fastify API Server endpoints
│   │
│   └── admin/                         # Premium Next.js Admin Portal
│       ├── app/
│       │   ├── page.tsx               # Stats Dashboard & System Status
│       │   ├── modules/
│       │   │   └── page.tsx           # Graphical Module manager panel
│       │   └── globals.css            # Styling & Glassmorphic tokens
│       ├── components/
│       │   ├── Sidebar.tsx            # Left navigational sidebar
│       │   └── ModuleCard.tsx         # Active module actions visual card
│       └── lib/
│           └── api.ts                 # Fetch client API wrapper
│
├── modules/
│   └── auth/                          # Core authentication module
│       ├── migrations/
│       │   └── 001_create_sessions.sql
│       ├── src/
│       │   └── routes/
│       │       └── index.ts
│       └── nucleo.json
```

---

## ⚡ Key Features in v0.02

### 1. **Fastify REST API Server**
* Integrated inside `@nucleo/core`, providing RESTful administrative endpoints (`/api/modules`, `/api/modules/install`, `/api/modules/enable`, `/api/modules/disable`, `/api/modules/uninstall`, and `/api/settings`).
* Automatically resolves, dynamically imports, and registers custom Fastify routes defined by active, enabled modules (e.g. `@nucleo/auth`).

### 2. **Premium Next.js Administration Portal**
* Clean, responsive, state-of-the-art dashboard built with Next.js, styled with Vanilla CSS and Tailwind, showcasing real-time system stats (Active modules count, API server connection state, database connectivity status).
* Fully interactive modules page providing visual cards with toggle switches to **Enable** / **Disable** modules, a deletion button to **Uninstall** modules, and an installation form to dynamically add modules from active directories.

### 3. **Smart Monorepo Local Resolution**
* Designed to automatically run in local test sites through symlinked or copy-resolved `file:` configuration paths, bypassing the need to publish packages to npm during development.
* Out-of-the-box support for Next.js path transpilation (`transpilePackages`) to prevent standard loader exclusions when running inside symlinked `node_modules` folders.

---

## 💻 CLI Commands

The core package exposes the updated `nucleo` CLI:

| Command | Arguments | Description |
| :--- | :--- | :--- |
| `init` | `[name]` | Bootstraps a site configuration, installs packages, runs database schema migrations, and seeds the admin. Accepts `--with-admin` to include the Admin GUI. |
| `dev` | None | Starts the Fastify API server on port `3001` and boots the Next.js Admin GUI on port `3000`. |
| `install` | `<module>` | Installs an npm module, runs its SQL migrations, and inserts it into the database registry. |
| `uninstall`| `<module>` | Uninstalls an npm module and updates the registry status. |
| `list` | None | Lists all installed modules, their current version, and active status. |
| `enable` | `<module>` | Enables a disabled module (loads its routes and includes it in boot pipelines). |
| `disable` | `<module>` | Disables an active module (prevents its routes from loading without deleting its database records). |

---

## 🚀 Workspace Setup & Local Verification

To run and verify the CMS local workspaces environment, follow these steps:

### Prerequisites
* **NodeJS**: `>= 18.x`
* **pnpm**: `>= 8.x`
* **WSL / Linux** (Recommended for file permissions and clean execution)

### 1. Bootstrap Workspace
Clone the repository and install workspace-wide dependencies:
```bash
# Clean install workspace dependencies
pnpm install

# Build all packages (Core & Admin)
pnpm build
```

### 2. Link CLI Globally
Navigate to the core package and link it so the `nucleo` binary is available across your terminal:
```bash
cd packages/core
npm link
cd ../..
```

### 3. Initialize a Test Site with Admin UI
Run the `init` command with the `--with-admin` option to bootstrap a new site configuration:
```bash
# Set environment variables for local testing
export NUCLEO_DEV_PATH="$(pwd)/packages/core"

# Initialize test-site containing the admin UI package
nucleo init test-site --with-admin
```
* Provide an admin email and password when prompted.
* The script will inject the correct local `file:` paths to `@nucleo/core` and `@nucleo/admin` packages, set up custom configurations, and seed the database.

### 4. Install Modules and Start Dev Environment
Navigate to the test site, install `@nucleo/auth`, and boot the dev server:
```bash
cd test-site

# Install auth plugin module
nucleo install @nucleo/auth

# Start the API and Next.js portal
nucleo dev
```

* Under the hood, `nucleo dev` boots Fastify on `http://localhost:3001` and Next.js on `http://localhost:3000`.
* Access the portal at `http://localhost:3000` to visually enable, disable, and uninstall modules in real-time!

---

## 🔐 Licensing
This project is licensed under the MIT License. See [LICENSE](file:///c:/Users/elavi/Sandbox/nucleo-cms/LICENSE) for more details.
