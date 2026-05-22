# @nucleocms/core

The core programmatic engine, command-line interface (CLI) binary, database migration runner, and admin Fastify API server powering **Nucleo CMS**.

---

## ⚡ Features

- **Programmatic CoreAPI**: Complete backend controller architecture allowing other packages to manage sites, load active modules, execute SQL migrations, and query settings metadata.
- **Fastify Administrative API**: Built-in HTTP REST endpoints supporting dynamic extension route registration from active module packages.
- **SQLite Database Layer**: Structured database layer backed by **Prisma** schema models (`prisma/schema.prisma`), supporting automated migration provisioning.
- **CLI Commands Console**: Bundles the executable command binary `nucleo` providing site initialization, plugin package downloads, status auditing, and dev server orchestration.

---

## 📦 Installation

This package is installed automatically by the CLI when bootstrapping projects or can be added to standard NodeJS codebases manually:

```bash
npm install @nucleocms/core
```

---

## 💻 CLI Command Usage

Once linked or installed, the binary command `nucleo` is available in your shell terminal:

| Command | Arguments | Description |
| :--- | :--- | :--- |
| **`init`** | `[name]` | Bootstraps a site configuration, installs packages, runs database schema migrations, and seeds the admin. Accepts `--with-admin` to include the Admin GUI. |
| **`dev`** | None | Starts the Fastify API server on port `3001` and boots the Next.js Admin GUI on port `3000`. |
| **`install`** | `<module>` | Installs an npm module, runs its SQL migrations, and inserts it into the database registry. |
| **`uninstall`**| `<module>` | Uninstalls an npm module and updates the registry status. |
| **`list`** | None | Lists all installed modules, their current version, and active status. |
| **`enable`** | `<module>` | Enables a disabled module (loads its routes and includes it in boot pipelines). |
| **`disable`** | `<module>` | Disables an active module (prevents its routes from loading without deleting database records). |

---

## ⚙️ Programmatic API Integration

You can integrate the core engine directly inside node services using the programmatic exports:

```typescript
import { PrismaClient } from '@prisma/client'
import { ModuleLoader, MigrationRunner, ModuleInstaller } from '@nucleocms/core'

const prisma = new PrismaClient()
const loader = new ModuleLoader()
const runner = new MigrationRunner(prisma)
const installer = new ModuleInstaller(prisma, loader, runner)

// Install a module programmatically
await installer.install('site_id_123', '@nucleocms/auth')
```

---

## 🗄️ Database Management

Database configurations utilize **Prisma**. Scheme migration models are located inside the `prisma/` subdirectory:

```bash
# Run migrations on local SQlite db
npx prisma migrate dev --schema=node_modules/@nucleocms/core/prisma/schema.prisma
```

---

## 🔐 Licensing

MIT License. See [LICENSE](../../LICENSE) at the monorepo root for details.
