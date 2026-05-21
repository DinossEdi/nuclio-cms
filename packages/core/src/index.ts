// Main exports for @nucleocms/core package

export { CoreAPI } from './api/CoreAPI'
export { getPrismaClient, disconnectPrisma } from './database/client'
export { seedDatabase } from './database/seed'
export { startServer } from './server'

export type {
  ModuleManifest,
  RouteDefinition,
  MiddlewareDefinition,
  WidgetDefinition,
  InstalledModule
} from './module-engine/types'

export { ModuleLoader } from './module-engine/ModuleLoader'
export { ModuleInstaller } from './module-engine/ModuleInstaller'
export { MigrationRunner } from './module-engine/MigrationRunner'
export { RouteRegistry } from './module-engine/RouteRegistry'
