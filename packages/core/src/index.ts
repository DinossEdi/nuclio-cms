// Main exports for @nucleo/core package

export { CoreAPI } from './api/CoreAPI'
export { getPrismaClient, disconnectPrisma } from './database/client'
export { seedDatabase } from './database/seed'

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
