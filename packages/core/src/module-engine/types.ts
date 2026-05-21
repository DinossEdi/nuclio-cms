/**
 * Module manifest structure (nucleo.json)
 */
export interface ModuleManifest {
  name: string                    // e.g., "@nucleocms/auth"
  version: string                 // e.g., "1.0.0"
  description: string
  author: string
  license: string
  main: string                    // Entry point: "dist/index.js"
  
  nucleo: {
    requires: string[]            // Dependencies: ["@nucleocms/media"]
    provides: string[]            // Capabilities: ["auth:login", "auth:register"]
    routes?: RouteDefinition[]
    middleware?: MiddlewareDefinition[]
    migrations?: string[]         // Migration file names (no extension)
    adminWidgets?: WidgetDefinition[]
  }
}

export interface RouteDefinition {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  path: string                    // e.g., "/auth/login"
  handler: string                 // e.g., "routes/login.handler"
  protected: boolean              // Requires auth middleware?
}

export interface MiddlewareDefinition {
  name: string                    // e.g., "requireAuth"
  handler: string                 // e.g., "middleware/requireAuth"
  description: string
}

export interface WidgetDefinition {
  id: string                      // e.g., "active-users"
  title: string                   // e.g., "Active Users"
  component: string               // e.g., "widgets/ActiveUsersWidget"
  path: string                    // File path to component
}

/**
 * Installed module metadata
 */
export interface InstalledModule {
  id: string
  siteId: string
  name: string
  version: string
  status: 'installed' | 'disabled'
  installedAt: Date
  manifest?: ModuleManifest
}
