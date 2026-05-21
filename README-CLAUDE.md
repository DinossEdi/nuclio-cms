# Nucleo CMS Core & Module Engine (v0.01 Alpha)

Welcome to **Nucleo CMS v0.01**. This alpha release demonstrates and validates the core modular architecture of Nucleo CMS, including dynamic npm module installation, module SQL migrations, Fastify routing registration, and site status management through CLI utility commands.

---

## 🏗️ Project Architecture

Nucleo is built as a monorepo using **pnpm workspaces** and **turborepo**:

```
nucleo-cms/
├── packages/
│   └── core/                 # Core engine package
│       ├── bin/              # CLI executable wrapper
│       └── src/
│           ├── api/          # Programmatic API (CoreAPI)
│           ├── cli/          # CLI command implementations
│           ├── database/     # Prisma schema, client, and seed scripts
│           └── module-engine/# Engines (Installers, Migrators, Route Registrars)
│
├── modules/
│   └── auth/                 # Standard Auth module (Proof of Concept)
│       ├── migrations/       # Raw SQL migrations for module schemas
│       ├── src/
│       │   ├── routes/       # Auth module Fastify routes
│       │   └── index.ts      # Module entrypoint & configurations
│       └── nucleo.json       # Module definition manifest
```

---

## ⚡ Key Components

### 1. **Core Database Schema**
The database is built using **Prisma** (supporting SQLite in v0.01). It maps core schemas:
* **Site**: Independent website metadata (Nucleo is multi-tenant capable).
* **User**: Admins and general users per site.
* **Module**: Tracks installed modules, versions, and current status (`installed`, `disabled`).
* **Migration**: Keeps audit records of successfully executed SQL migrations for modules.
* **Setting**: Multi-tenant site setting configuration keys/values.

### 2. **Module Engine**
* **ModuleLoader**: Resolves local/npm modules dynamically and imports their entrypoints.
* **ModuleInstaller**: Executes programmatic npm installations, updates database registry state, and manages schema updates.
* **MigrationRunner**: Executes raw SQL migrations dynamically from the module's `migrations/` directory against the SQLite instance.
* **RouteRegistry**: Registers custom module routes dynamically to the active Fastify web server instance.

---

## 💻 CLI Commands

The core package exposes the `nucleo` CLI:

| Command | Arguments | Description |
| :--- | :--- | :--- |
| `init` | `[name]` | Initialized a new site configuration, installs packages, runs core migrations, and seeds the admin user. |
| `install` | `<module>` | Installs an npm module, runs its SQL migrations, and inserts it into the database registry. |
| `uninstall` | `<module>` | Uninstalls an npm module and updates the registry status. |
| `list` | None | Lists all installed modules, their current version, and active status (`enabled` / `disabled`). |
| `enable` | `<module>` | Enables a disabled module (loads its routes and includes it in boot pipelines). |
| `disable` | `<module>` | Disables an active module (prevents its routes from loading without deleting its database records). |

---

## 🚀 Workspace Setup & Local Verification

To run and verify the CMS local workspaces environment, follow these steps:

### Prerequisites
* **NodeJS**: `>= 20.x`
* **pnpm**: `>= 8.x`
* **WSL** (Optional, recommended for Windows users to match production runtimes)

### 1. Bootstrap Workspace
Clone the repository and install the dependencies:
```bash
# Clean install workspace dependencies
pnpm install

# Build all packages (Core & Modules)
pnpm build
```

### 2. Link CLI Globally (Optional for local testing)
Navigate to the core package and link it so the `nucleo` binary is available:
```bash
cd packages/core
npm link
cd ../..
```

### 3. Initialize a Test Site
Run the `init` command to bootstrap a brand-new Nucleo site configuration:
```bash
# Set environment variables for local testing
export NUCLEO_DEV_PATH="$(pwd)/packages/core"

# Initialize test-site
nucleo init test-site
```
* During init, you will be prompted to supply an admin email and password.
* It will install the dependencies, execute the Prisma migration, and seed the SQLite database (`nucleo.db`).

### 4. Install & Verify Modules
Navigate to your newly initialized test site:
```bash
cd test-site
```

To install the custom workspace `@nucleo/auth` module:
```bash
nucleo install @nucleo/auth
```
* Under the hood, this will install `@nucleo/auth` via `npm install`, execute the migration `/migrations/001_create_sessions.sql`, and register the module as `installed` in the SQLite database.

### 5. Manage Module Statuses
Verify state toggle controls using the CLI:
```bash
# List all modules
nucleo list

# Disable auth module
nucleo disable @nucleo/auth

# Enable auth module again
nucleo enable @nucleo/auth
```

---

## 🔐 Licensing
This project is licensed under the MIT License. See [LICENSE](file:///c:/Users/elavi/Sandbox/nucleo-cms/LICENSE) for more details.
