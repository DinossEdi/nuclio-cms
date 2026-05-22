# @nucleocms/auth

Authentication extension module for **Nucleo CMS**. 

This package enables user session management, secure credential validation, and JWT authentication. It works seamlessly out-of-the-box with the programmatic `CoreAPI`, the custom Fastify web backend, and the graphical Next.js Admin Dashboard.

---

## ⚡ Features

- **Dynamic Route Registration**: Automatically extends the Nucleo API with session endpoints (`/api/auth/login`, `/api/auth/register`, `/api/auth/session`).
- **Prisma SQL Migrations**: Bundles local SQLite SQL schemas (`001_create_sessions.sql`) automatically executed by the Migration Engine on installation.
- **JWT & Password Security**: Secure, robust password hashing using `bcryptjs` and session tokens powered by `jsonwebtoken`.
- **Admin UI Integration**: Integrates directly into the admin visual portal, displaying status badges (Enabled/Disabled) and allowing click-to-toggle management.

---

## 📦 Installation

To install this plugin module in an active Nucleo project, run the `install` command using the CLI:

```bash
nucleo install @nucleocms/auth
```

Under the hood, this will:
1. Download or symlink the module package contents.
2. Register the module metadata inside the database registry.
3. Automatically execute all bundled SQL migrations in the local SQLite engine database.

---

## 🛠️ System Configuration

The module declares its system requirements and capabilities inside its `nucleo.json` manifest:

```json
{
  "name": "@nucleocms/auth",
  "version": "1.0.0",
  "nucleo": {
    "requires": ["@nucleocms/core"],
    "provides": ["auth"],
    "migrations": [
      {
        "migrationName": "001_create_sessions",
        "file": "migrations/001_create_sessions.sql"
      }
    ]
  }
}
```

---

## 🔌 API Endpoints Exposed

When active and enabled in the Fastify API server context, the following endpoints are dynamically loaded:

- **`POST /api/auth/register`**: Registers a new administrative user with email, name, and securely hashed passwords.
- **`POST /api/auth/login`**: Authenticates user credentials and returns a valid session token.
- **`GET /api/auth/session`**: Validates the active authorization token state.

---

## 🔐 Licensing

MIT License. See [LICENSE](../../LICENSE) at the monorepo root for details.
