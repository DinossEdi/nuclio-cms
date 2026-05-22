# Nucleo CMS — Complete Reference for AI Assistants

**Version:** 1.0  
**Last Updated:** May 2026  
**Purpose:** Comprehensive reference for AI assistants helping with Nucleo CMS development

---

## Table of Contents

1. [Overview & Philosophy](#overview--philosophy)
2. [Architecture & Tech Stack](#architecture--tech-stack)
3. [Core System](#core-system)
4. [Module System](#module-system)
5. [Business Model](#business-model)
6. [Development Guide](#development-guide)
7. [Module Creation](#module-creation)
8. [Quick Reference](#quick-reference)
9. [Troubleshooting](#troubleshooting)
10. [Strategic Context](#strategic-context)

---

## Overview & Philosophy

### What is Nucleo?

Nucleo is a modular, open-source CMS built on four pillars:
1. **Simplicity** — Core does nothing. Modules do everything.
2. **Scalability** — Vertical scaling built in, horizontal ready.
3. **Speed** — Fast framework choices, efficient DB queries.
4. **Security** — TypeScript, parameterized queries, zero trust for modules.

### Core Philosophy

> **"Core does nothing. Modules do everything."**

The core is intentionally lean (< 50MB). All domain logic lives in modules.

**What this means:**
- No built-in content management (that's the `content` module)
- No built-in authentication (that's the `auth` module)
- No built-in media handling (that's the `media` module)
- Core only provides: admin shell, module engine, API layer, database layer

### Tagline

*"Core first. Nothing more."*

---

## Architecture & Tech Stack

### Technology Choices

| Layer | Technology | Why |
|-------|------------|-----|
| **Admin Frontend** | Next.js + TypeScript | One framework for admin, simplifies development |
| **Backend API** | Fastify + TypeScript | Plugin-based architecture mirrors module system, fast |
| **Database** | PostgreSQL + Prisma | Relational, migrations scale cleanly |
| **Modules** | npm packages | Devs already know this ecosystem |
| **Hosting** | Docker on VPS | Reproducible deployment, scales to VPS |
| **Build Tool** | Turborepo | Monorepo management, shared caching |

### Supported Hosting

**✅ Supported:**
- VPS (DigitalOcean, Hetzner, Vultr) — $5-10/mo
- Managed platforms (Railway, Render, Fly.io)
- Self-hosted Docker infrastructure

**❌ NOT Supported:**
- Shared hosting (cPanel, Plesk, Softaculous)
- Netlify, Vercel (frontend-only platforms)

**Why:** Nucleo requires backend server (Fastify), persistent database (PostgreSQL), and persistent storage.

### Monorepo Structure

```
nucleo/
├── apps/
│   ├── admin/                 # Next.js admin shell
│   └── api/                   # Fastify API server
│
├── packages/
│   ├── core/                  # Module engine, DB layer
│   ├── types/                 # Shared TypeScript types
│   └── ui/                    # Shared component library
│
├── modules/
│   ├── auth/
│   ├── media/
│   ├── content/
│   ├── blog/
│   └── ...
│
├── infra/
│   ├── docker/
│   └── ci/
│
├── package.json               # Turborepo root
├── turbo.json                 # Build cache config
└── README.md
```

---

## Core System

### What Core Ships With

#### 1. Admin Shell (Next.js)

```
/admin
├── login                          # Basic login
├── dashboard                      # Empty, modules add widgets
├── modules
│   ├── browse-marketplace         # Install modules
│   ├── installed-list             # View installed modules
│   └── install-uninstall-ui       # Install/uninstall workflows
├── settings
│   ├── site-name
│   ├── language
│   ├── timezone
│   └── api-keys
└── users                          # Admin account management only
```

#### 2. Module Engine (Fastify Plugin System)

**On Install:**
1. Download module from npm
2. Read module manifest (`nucleo.json`)
3. Validate dependencies
4. Run module migrations (add DB tables)
5. Register module routes (extend API)
6. Register admin widgets (extend dashboard)
7. Update `modules` table
8. Enable module by default

**On Uninstall:**
1. Disable module
2. (Optionally) drop module tables via migrations
3. Remove from `modules` table

**On Enable/Disable:**
1. Toggle `status` in `modules` table
2. Routes remain registered, just return 503 or skip

#### 3. API Layer (Fastify)

```
Fastify Server
├── /health                        # Liveness/readiness check
├── /api/modules
│   ├── GET /                      # List installed modules
│   ├── POST /install              # Install module
│   └── POST /uninstall            # Uninstall module
└── [Everything else is modules]
```

**Core does NOT expose:**
- Content endpoints
- Auth endpoints
- File upload endpoints
- Domain-specific logic

#### 4. Database Schema (Core Tables Only)

**Five tables. That's all core needs.**

```sql
-- Sites table
CREATE TABLE sites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR NOT NULL,
  domain VARCHAR UNIQUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id UUID NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  email VARCHAR NOT NULL UNIQUE,
  password_hash VARCHAR NOT NULL,
  is_admin BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Modules table
CREATE TABLE modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id UUID NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  name VARCHAR NOT NULL,
  version VARCHAR NOT NULL,
  status ENUM ('installed', 'disabled') DEFAULT 'installed',
  installed_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(site_id, name)
);

-- Migrations table
CREATE TABLE migrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id UUID NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  module_name VARCHAR NOT NULL,
  migration_name VARCHAR NOT NULL,
  ran_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(site_id, module_name, migration_name)
);

-- Settings table
CREATE TABLE settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id UUID NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  key VARCHAR NOT NULL,
  value TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(site_id, key)
);
```

#### 5. What Core Does NOT Include

Explicitly out of scope for v1:
- Content types (that's `content` module)
- Media upload (that's `media` module)
- Authentication (that's `auth` module)
- Roles & permissions beyond admin/non-admin (that's `auth` module)
- Public website (that's `blog`, `landing`, `pages` modules)
- E-commerce (that's `ecom` modules)
- Analytics (that's `analytics` module)
- Comments, reviews, forms (that's those modules)

---

## Module System

### Module Manifest (nucleo.json)

Each module declares its interface via a manifest:

```json
{
  "name": "auth",
  "version": "1.0.0",
  "description": "Authentication & authorization",
  "author": "nucleo",
  "license": "MIT",
  "nucleo": {
    "coreVersion": "^1.0.0",
    "requires": [],
    "provides": [
      "auth:login",
      "auth:register",
      "auth:sessions",
      "auth:logout"
    ],
    "routes": [
      {
        "method": "POST",
        "path": "/auth/login",
        "protected": false
      },
      {
        "method": "POST",
        "path": "/auth/register",
        "protected": false
      },
      {
        "method": "POST",
        "path": "/auth/logout",
        "protected": true
      }
    ],
    "middleware": [
      {
        "name": "requireAuth",
        "description": "Requires valid JWT token"
      }
    ],
    "migrations": [
      "001_create_users_table",
      "002_create_sessions_table"
    ],
    "adminWidgets": [
      {
        "id": "active-users",
        "title": "Active Users",
        "component": "ActiveUsersWidget",
        "path": "./widgets/ActiveUsersWidget.tsx"
      }
    ]
  }
}
```

### Module Structure

```
modules/auth/
├── src/
│   ├── routes/
│   │   ├── login.ts
│   │   ├── register.ts
│   │   └── logout.ts
│   ├── middleware/
│   │   └── requireAuth.ts
│   ├── schema.prisma       # Prisma schema additions
│   ├── index.ts            # Module entry point
│   └── widgets/
│       └── ActiveUsersWidget.tsx
├── migrations/
│   ├── 001_create_users_table.sql
│   └── 002_create_sessions_table.sql
├── package.json
├── nucleo.json             # Manifest
└── tsconfig.json
```

### Module Lifecycle

```
npm install nucleo-auth
↓
Core reads nucleo.json
↓
Core validates dependencies
↓
Core runs migrations
↓
Core registers routes as Fastify plugins
↓
Core registers admin widgets
↓
Module is active
```

### Module Communication

**CRITICAL RULE: Route-Based Communication Only**

Modules **never** import from each other directly. All communication happens via HTTP routes.

```typescript
// ❌ WRONG: Direct import
import { uploadFile } from '@nucleo/media';
const url = await uploadFile(file);

// ✅ CORRECT: Route call
const formData = new FormData();
formData.append('file', file);
const response = await fetch('/api/media/upload', {
  method: 'POST',
  body: formData
});
const { url } = await response.json();
```

**Why Route-Based?**
1. Decoupling — Modules can be updated independently
2. Testing — Easy to mock HTTP responses
3. Versioning — API contracts are explicit
4. Future-proof — Can scale to microservices

### Planned Module Catalog (20 Modules)

**Essential (Build First):**
1. **auth** — Login, sessions, roles, permissions
2. **media** — File uploads, CDN, image processing
3. **content** — Custom content types, fields, relationships

**Publishing:**
4. **blog** — Posts, categories, tags, RSS feeds
5. **pages** — Static pages, custom routing
6. **landing** — Landing page builder (drag & drop blocks)

**E-commerce:**
7. **products** — Product catalog, variants, inventory
8. **cart** — Shopping cart, checkout flow
9. **orders** — Order management, history
10. **payments** — Stripe, PayPal, Square integration
11. **shipping** — Shipping rates, carrier integration

**Business:**
12. **invoicing** — Invoices, receipts, billing
13. **crm** — Contacts, deals, pipelines
14. **forms** — Form builder, submissions, email notifications
15. **analytics** — Page views, user tracking, reports

**Community:**
16. **comments** — Nested comments, moderation
17. **reviews** — Product/content reviews, ratings
18. **newsletter** — Email lists, campaign management

**Admin Power:**
19. **api-keys** — API access management
20. **webhooks** — Trigger external services on events

---

## Business Model

### Pricing Structure

| Who | Pays | For |
|-----|------|-----|
| **Site Owner** | Monthly | Hosted version (tiered) |
| **Site Owner** | $1 | Per module installed (one-time) |
| **Developer** | $1 | To publish a module (per publish) |

### Pricing Tiers (Hosted Version)

| Plan | Price | For |
|------|-------|-----|
| **Starter** | $9-15/mo | Small sites, hobby projects |
| **Pro** | $29-49/mo | Growing businesses |
| **Agency** | $99+/mo | Multiple sites, priority support |

### Marketplace Model

**Developer listing fee:** $1 per module publication
- $1 one-time to list
- $1 per new version/update
- Prevents spam, minimal friction for serious devs

**User installation:** $1 per module per site (one-time)

**Revenue split:**
- Developer: 70%
- Nucleo: 30%

**Module pricing models:**

| Model | Developer Gets | Use Case |
|-------|----------------|----------|
| **Free** | $0 (reputation) | Open source, portfolio |
| **One-time** | 70% of price | Tools, utilities |
| **Monthly** | 70% of monthly | SaaS integrations, AI features |

**Example earnings:**

```
One-time ($29):
  - 100 installs
  - Gross: $2,900
  - Your cut (70%): $2,030

Subscription ($19/mo):
  - 50 active subscriptions
  - Monthly gross: $950
  - Your monthly cut: $665
  - Annual revenue: ~$7,980
```

---

## Development Guide

### Quick Start: Hello World Module

```bash
# 1. Create module directory
mkdir nucleo-hello && cd nucleo-hello

# 2. Initialize npm package
npm init -y

# 3. Install dependencies
npm install fastify @fastify/type-provider-typebox
npm install -D typescript @types/node

# 4. Create structure
mkdir -p src/routes migrations widgets
```

**nucleo.json:**
```json
{
  "name": "hello",
  "version": "1.0.0",
  "description": "Simple Hello World module",
  "author": "Your Name",
  "license": "MIT",
  "nucleo": {
    "requires": [],
    "provides": ["hello:greet"],
    "routes": [
      {
        "method": "GET",
        "path": "/api/hello",
        "protected": false
      }
    ],
    "migrations": [],
    "adminWidgets": []
  }
}
```

**src/routes/hello.ts:**
```typescript
import { FastifyInstance } from 'fastify';

export default async function (fastify: FastifyInstance) {
  fastify.get('/api/hello', async (request, reply) => {
    return { message: 'Hello from Nucleo module!' };
  });
}
```

**src/index.ts:**
```typescript
import { FastifyInstance } from 'fastify';
import helloRoute from './routes/hello';

export default async function (fastify: FastifyInstance) {
  await fastify.register(helloRoute);
}
```

**package.json:**
```json
{
  "name": "@your-org/nucleo-hello",
  "version": "1.0.0",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "dev": "tsc --watch"
  },
  "keywords": ["nucleo", "nucleo-module"],
  "files": ["dist", "nucleo.json"]
}
```

**tsconfig.json:**
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "declaration": true
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist"]
}
```

**Build & Test:**
```bash
npm run build
npm link
cd /path/to/nucleo
npm link @your-org/nucleo-hello
npm run dev

# Test
curl http://localhost:3000/api/hello
# Response: {"message":"Hello from Nucleo module!"}
```

---

## Module Creation

### Route Examples

**Basic GET:**
```typescript
fastify.get('/api/posts', async (request, reply) => {
  const posts = await prisma.post.findMany();
  return { posts };
});
```

**POST with Validation:**
```typescript
import { Type } from '@sinclair/typebox';

fastify.post('/api/posts', {
  schema: {
    body: Type.Object({
      title: Type.String({ minLength: 1, maxLength: 200 }),
      content: Type.String({ minLength: 1 }),
      status: Type.Union([
        Type.Literal('draft'),
        Type.Literal('published')
      ])
    })
  }
}, async (request, reply) => {
  const post = await prisma.post.create({
    data: request.body
  });
  return post;
});
```

**Protected Route:**
```typescript
fastify.post('/api/posts', {
  preHandler: ['requireAuth']  // From auth module
}, async (request, reply) => {
  const userId = request.user.id;  // Set by auth middleware
  
  const post = await prisma.post.create({
    data: {
      ...request.body,
      authorId: userId
    }
  });
  
  return post;
});
```

**Route with Permissions:**
```typescript
fastify.delete('/api/posts/:id', {
  preHandler: ['requireAuth', 'requirePermission:blog.delete']
}, async (request, reply) => {
  const { id } = request.params as { id: string };
  await prisma.post.delete({ where: { id } });
  return { success: true };
});
```

### Database Migrations

**migrations/001_create_posts_table.sql:**
```sql
-- Create posts table
CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id UUID NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  slug VARCHAR(200) NOT NULL,
  content TEXT NOT NULL,
  excerpt TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'draft',
  author_id UUID NOT NULL REFERENCES users(id),
  category_id UUID REFERENCES categories(id),
  published_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  
  UNIQUE(site_id, slug)
);

-- Create indexes
CREATE INDEX idx_posts_site_status ON posts(site_id, status);
CREATE INDEX idx_posts_author ON posts(author_id);
CREATE INDEX idx_posts_published ON posts(published_at) 
  WHERE status = 'published';
```

**Migration Best Practices:**
1. Never modify existing migrations — always create new ones
2. Use transactions — wrap changes in `BEGIN; ... COMMIT;`
3. Be reversible — document how to rollback
4. Test thoroughly — run on dev database first
5. Include indexes — for foreign keys and common queries

### Admin Widgets

**widgets/PostStatsWidget.tsx:**
```tsx
import React, { useEffect, useState } from 'react';

interface Stats {
  total: number;
  published: number;
  draft: number;
}

export default function PostStatsWidget() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    fetch('/api/blog/stats')
      .then(res => res.json())
      .then(data => {
        setStats(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load stats:', err);
        setLoading(false);
      });
  }, []);
  
  if (loading) return <div>Loading...</div>;
  if (!stats) return <div>Failed to load stats</div>;
  
  return (
    <div className="post-stats-widget">
      <h3>Blog Statistics</h3>
      <div className="stats-grid">
        <div className="stat-item">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">Total Posts</div>
        </div>
        <div className="stat-item">
          <div className="stat-value">{stats.published}</div>
          <div className="stat-label">Published</div>
        </div>
        <div className="stat-item">
          <div className="stat-value">{stats.draft}</div>
          <div className="stat-label">Drafts</div>
        </div>
      </div>
    </div>
  );
}
```

**Register in nucleo.json:**
```json
"adminWidgets": [
  {
    "id": "post-stats",
    "title": "Blog Statistics",
    "component": "PostStatsWidget",
    "path": "./widgets/PostStatsWidget.tsx",
    "defaultPosition": { "x": 0, "y": 0, "w": 6, "h": 3 }
  }
]
```

### Middleware

**src/middleware/rateLimiter.ts:**
```typescript
import { FastifyRequest, FastifyReply } from 'fastify';

const requestCounts = new Map<string, number[]>();

export async function rateLimiter(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const ip = request.ip;
  const now = Date.now();
  const windowMs = 60 * 1000; // 1 minute
  const maxRequests = 100;
  
  const requests = requestCounts.get(ip) || [];
  const recentRequests = requests.filter(time => now - time < windowMs);
  
  if (recentRequests.length >= maxRequests) {
    return reply.code(429).send({
      error: 'Too many requests',
      retryAfter: Math.ceil(windowMs / 1000)
    });
  }
  
  recentRequests.push(now);
  requestCounts.set(ip, recentRequests);
}
```

**Register in nucleo.json:**
```json
"middleware": [
  {
    "name": "rateLimiter",
    "description": "Rate limits requests to 100/min per IP",
    "handler": "./middleware/rateLimiter"
  }
]
```

**Use in other modules:**
```typescript
fastify.get('/api/resource', {
  preHandler: ['rateLimiter']
}, handler);
```

---

## Quick Reference

### Module Scaffolding Commands

```bash
# Create structure
mkdir nucleo-your-module && cd nucleo-your-module
npm init -y
npm install fastify @fastify/type-provider-typebox
npm install -D typescript @types/node
mkdir -p src/{routes,middleware,services} migrations widgets tests
```

### Minimal Files

**nucleo.json:**
```json
{
  "name": "your-module",
  "version": "1.0.0",
  "description": "What it does",
  "author": "Your Name",
  "license": "MIT",
  "nucleo": {
    "coreVersion": "^1.0.0",
    "requires": [],
    "provides": ["your-module:feature"],
    "routes": [],
    "migrations": [],
    "adminWidgets": []
  }
}
```

**tsconfig.json:**
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "declaration": true
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist"]
}
```

**package.json scripts:**
```json
{
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "dev": "tsc --watch",
    "test": "vitest"
  },
  "keywords": ["nucleo", "nucleo-module"],
  "files": ["dist", "nucleo.json", "migrations", "widgets"]
}
```

### Common Patterns

**Always scope to site:**
```typescript
// ✅ CORRECT
const posts = await prisma.post.findMany({
  where: { siteId: request.user.siteId }
});

// ❌ WRONG (data leak!)
const posts = await prisma.post.findMany();
```

**Always paginate:**
```typescript
// ✅ CORRECT
const posts = await prisma.post.findMany({
  skip: (page - 1) * limit,
  take: limit
});

// ❌ WRONG (returns 10,000 records)
const posts = await prisma.post.findMany();
```

**Always validate input:**
```typescript
// ✅ CORRECT
import { Type } from '@sinclair/typebox';

fastify.post('/posts', {
  schema: {
    body: Type.Object({
      title: Type.String({ minLength: 1, maxLength: 200 })
    })
  }
}, handler);

// ❌ WRONG (no validation)
fastify.post('/posts', handler);
```

### Testing

**Route test:**
```typescript
import { describe, it, expect } from 'vitest';
import Fastify from 'fastify';
import yourModule from '../src';

describe('Your Module Routes', () => {
  it('GET /api/resource returns data', async () => {
    const fastify = Fastify();
    await fastify.register(yourModule);
    
    const response = await fastify.inject({
      method: 'GET',
      url: '/api/resource'
    });
    
    expect(response.statusCode).toBe(200);
    expect(response.json()).toHaveProperty('items');
  });
});
```

### Publishing

```bash
# Checklist
# - [ ] Tests passing
# - [ ] README.md complete
# - [ ] LICENSE file
# - [ ] Version bumped
# - [ ] Built

npm run build
npm publish --access public

# Submit to marketplace
nucleo marketplace submit @your-org/nucleo-your-module
```

---

## Troubleshooting

### Module Not Loading

**Check:**
```bash
# Is module installed?
npm list @your-org/nucleo-your-module

# Does nucleo.json exist?
ls node_modules/@your-org/nucleo-your-module/nucleo.json

# Validate manifest
nucleo validate nucleo.json

# Check logs
nucleo logs --module your-module
```

**Common causes:**
1. Invalid nucleo.json (missing required fields)
2. Wrong entry point in package.json
3. Module not in correct directory
4. TypeScript not compiled to dist/

**Fix:**
```bash
cd /path/to/your/module
npm run build
npm version patch
npm publish
```

### Routes Return 404

**Check:**
```bash
# Are routes registered?
curl http://localhost:3000/api/routes | jq

# Is module enabled?
curl http://localhost:3000/api/modules | jq
```

**Common causes:**
1. Module disabled
2. Routes not declared in nucleo.json
3. Wrong route path

**Fix:**
```bash
nucleo modules enable your-module
```

### Migration Fails

**Check:**
```bash
# Test SQL syntax
psql -d nucleo_dev -f migrations/001_create_table.sql

# Which migrations ran?
psql -d nucleo_dev -c "
  SELECT * FROM migrations 
  WHERE module_name = 'your-module'
  ORDER BY ran_at;
"
```

**Common causes:**
1. SQL syntax error
2. Referenced table doesn't exist
3. Migration already ran

**Fix (dev only):**
```bash
# Rollback migration
psql -d nucleo_dev -c "
  DELETE FROM migrations 
  WHERE module_name = 'your-module' 
  AND migration_name = '001_create_table';
"

# Drop created tables
psql -d nucleo_dev -c "DROP TABLE IF EXISTS your_table CASCADE;"

# Reinstall
nucleo modules uninstall your-module
nucleo modules install your-module
```

### Widget Not Rendering

**Check browser console** for errors

**Common causes:**
1. Widget import path wrong in nucleo.json
2. Missing default export
3. API endpoint fails

**Fix:**
```bash
# Verify widget file exists
ls node_modules/@your-org/nucleo-your-module/widgets/

# Test API endpoint separately
curl http://localhost:3000/api/your-module/stats \
  -H "Authorization: Bearer $TOKEN"
```

### Performance Issues

**Slow queries:**
```typescript
// ❌ N+1 problem
const posts = await prisma.post.findMany();
for (const post of posts) {
  post.author = await prisma.user.findUnique({ 
    where: { id: post.authorId } 
  });
}

// ✅ Use include
const posts = await prisma.post.findMany({
  include: { author: true }
});
```

**Missing indexes:**
```sql
-- Add indexes for common queries
CREATE INDEX idx_posts_site_status ON posts(site_id, status);
CREATE INDEX idx_posts_author ON posts(author_id);
```

**No caching:**
```typescript
// ✅ Cache expensive operations
const cached = await redis.get(`stats:${siteId}`);
if (cached) return JSON.parse(cached);

const stats = await calculateStats();
await redis.set(`stats:${siteId}`, JSON.stringify(stats), 'EX', 300);
return stats;
```

### Security Issues

**SQL injection risk:**
```typescript
// ❌ VULNERABLE
const results = await prisma.$queryRaw`
  SELECT * FROM posts WHERE title LIKE '%${query}%'
`;

// ✅ SAFE (use Prisma methods)
const results = await prisma.post.findMany({
  where: { title: { contains: query } }
});
```

**Missing input validation:**
```typescript
// ❌ NO VALIDATION
fastify.post('/resource', async (request) => {
  const data = request.body;
  await prisma.resource.create({ data });
});

// ✅ WITH VALIDATION
import { Type } from '@sinclair/typebox';

fastify.post('/resource', {
  schema: {
    body: Type.Object({
      name: Type.String({ minLength: 1, maxLength: 100 }),
      value: Type.Number({ minimum: 0 })
    })
  }
}, async (request) => {
  const data = request.body;
  await prisma.resource.create({ data });
});
```

---

## Strategic Context

### Market Opportunity

**Payload Acquisition (2024):**
- Payload was the leading open-source, code-first CMS
- Vercel acquired it for their ecosystem
- Development now optimizes for Vercel's business, not community
- Creates gap for independent, self-hostable, modern CMS

**Nucleo's opportunity:**
- Be the answer to "Where do Payload refugees go?"
- Self-hosting as a differentiator
- True open source (independent governance)
- Independent marketplace (not locked to platform)

### Comparison to Alternatives

| Aspect | WordPress | Drupal | Payload | Nucleo |
|--------|-----------|--------|---------|--------|
| **Learning curve** | Easy | Hard | Medium | Easy |
| **Modular** | Plugins (messy) | Modules (complex) | Code-first | npm packages |
| **Open source** | Yes | Yes | Yes | Yes |
| **Self-hostable** | Yes | Yes | Yes | Yes |
| **Modern stack** | PHP (legacy) | Symfony (heavy) | Node (modern) | Node (modern) |
| **Shared hosting** | Yes | Yes | No | No |
| **Marketplace** | Yes (messy) | Yes (complex) | No | Yes (clean) |
| **Platform lock-in** | No | No | Vercel | No |

### WordPress's Problems (That Nucleo Solves)

**Technical:**
- Rigid content model (posts as HTML strings)
- Plugin chaos (inconsistent quality, conflicts)
- Legacy PHP with inconsistent APIs
- Performance issues (requires heavy caching)

**Security:**
- Massive attack surface (43% market share)
- Vulnerable plugins/themes
- Outdated core/versions

**Developer Experience:**
- No type safety
- Poor build tooling
- Fragmented ecosystem
- Gutenberg still rough

**Nucleo's advantages:**
- Modern tech stack (TypeScript, Next.js, Fastify, PostgreSQL)
- Clean architecture (true module system)
- Developer experience (hot reload, type safety, proper tooling)
- Flexible content model (not hardcoded)

### Timeline & Viability

**Current status (May 2026):**
- Specification locked
- Development starting
- Pre-alpha

**Estimated timeline:**
```
H2 2026:     Core v1 + auth/media modules
2027:        E-commerce modules ship
2027-2028:   Production-ready, stable
```

**For production use:**
- 18+ months until reliable for client work
- Use WordPress/WooCommerce now for revenue
- Monitor Nucleo progress
- Offer Nucleo as premium option in 2027+

### Runtime Support

**v1:** Node.js only (stable, proven)
**v2+:** Bun as option (lightweight, cost savings)

**Cost implications:**
```
Node.js:
  - Fly.io: $24/mo
  - DigitalOcean: $6/mo

Bun:
  - Fly.io: $10/mo
  - DigitalOcean: $3/mo
```

### Deployment Models

**Single-tenant (simpler):**
- One instance per client
- One database per client
- Separate Docker containers
- Easier to manage
- Good for agencies

**Multi-tenant (future):**
- One instance, many sites
- Shared infrastructure
- More complex
- Better for SaaS model

### Success Metrics (v1)

- [ ] Core binary size < 50MB
- [ ] Module install time < 10 seconds
- [ ] Admin load time < 2 seconds
- [ ] Zero hardcoded domain logic
- [ ] Core + auth module working locally
- [ ] Admin shell functional
- [ ] Module installation/uninstallation working
- [ ] PostgreSQL migrations running correctly
- [ ] Docker image building & running
- [ ] Documentation complete

---

## Best Practices Summary

### Module Design

✅ **Do:**
- One module, one responsibility
- Clear dependencies declared
- Semantic versioning
- Route-based communication only
- Always scope queries to site_id

❌ **Don't:**
- Build monolithic "does everything" modules
- Import from other modules directly
- Modify core tables
- Skip input validation
- Query without site_id filter

### Code Quality

✅ **Do:**
- TypeScript everywhere
- Comprehensive error handling
- Input validation on all routes
- Parameterized queries (use Prisma)
- Proper indexes on tables

❌ **Don't:**
- Use `any` types
- Leave errors unhandled
- Trust user input
- Write raw SQL with string interpolation
- Forget database indexes

### Performance

✅ **Do:**
- Paginate all lists
- Use database for filtering
- Cache expensive operations
- Use `include` for relations
- Add indexes for common queries

❌ **Don't:**
- Return unlimited records
- Filter in JavaScript
- Recalculate on every request
- Create N+1 query problems
- Query without indexes

### Security

✅ **Do:**
- Validate all input
- Use authentication middleware
- Check permissions
- Use parameterized queries
- Escape output
- Rate limit public endpoints

❌ **Don't:**
- Trust user input
- Skip authentication
- Allow unrestricted access
- Use string interpolation in queries
- Store secrets in code

---

## Resources & Community

**Documentation:** https://docs.nucleo.dev  
**GitHub:** https://github.com/nucleo-cms/nucleo  
**Discord:** https://community.nucleo.dev  
**Marketplace:** https://marketplace.nucleo.dev  
**Examples:** https://github.com/nucleo-cms/examples

---

## Key Takeaways for AI Assistants

When helping with Nucleo development:

1. **Remember the philosophy:** Core does nothing. Modules do everything.

2. **Module communication:** Always route-based, never direct imports.

3. **Always scope to site:** Every query must include `site_id` filter.

4. **Manifest is critical:** `nucleo.json` is the contract between module and core.

5. **Security first:** Validate input, use parameterized queries, check auth.

6. **TypeScript always:** No `any` types, proper error handling.

7. **Migrations are additive:** Never modify existing migrations, create new ones.

8. **Performance matters:** Paginate, index, cache.

9. **Test before publishing:** Validate, test, document.

10. **Community standards:** Follow the module creation guide exactly.

---

**Version:** 1.0  
**Last Updated:** May 2026  
**Status:** Pre-alpha, specification locked, development starting

This document is meant to give AI assistants complete context about Nucleo CMS for helping developers build modules, troubleshoot issues, and understand the architecture and philosophy.
