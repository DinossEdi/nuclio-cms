import { PrismaClient } from '@prisma/client'
import { getPrismaClient } from '../database/client'
import { ModuleLoader } from '../module-engine/ModuleLoader'
import { ModuleInstaller } from '../module-engine/ModuleInstaller'
import { MigrationRunner } from '../module-engine/MigrationRunner'
import { RouteRegistry } from '../module-engine/RouteRegistry'
import { InstalledModule } from '../module-engine/types'

/**
 * Core API - Main entry point for all module operations
 */
export class CoreAPI {
  private db: PrismaClient
  private loader: ModuleLoader
  private migrationRunner: MigrationRunner
  private installer: ModuleInstaller
  private routeRegistry: RouteRegistry
  
  constructor(databaseUrl?: string) {
    this.db = getPrismaClient(databaseUrl)
    this.loader = new ModuleLoader()
    this.migrationRunner = new MigrationRunner(this.db)
    this.installer = new ModuleInstaller(this.db, this.loader, this.migrationRunner)
    this.routeRegistry = new RouteRegistry()
  }
  
  /**
   * Install a module
   */
  async install(siteId: string, moduleName: string): Promise<void> {
    return this.installer.install(siteId, moduleName)
  }
  
  /**
   * Uninstall a module
   */
  async uninstall(siteId: string, moduleName: string): Promise<void> {
    return this.installer.uninstall(siteId, moduleName)
  }
  
  /**
   * Enable a module
   */
  async enable(siteId: string, moduleName: string): Promise<void> {
    return this.installer.enable(siteId, moduleName)
  }
  
  /**
   * Disable a module
   */
  async disable(siteId: string, moduleName: string): Promise<void> {
    return this.installer.disable(siteId, moduleName)
  }
  
  /**
   * List installed modules
   */
  async list(siteId: string): Promise<InstalledModule[]> {
    return this.installer.list(siteId)
  }
  
  /**
   * Get module manifest
   */
  getModuleManifest(moduleName: string) {
    return this.loader.loadManifest(moduleName)
  }
  
  /**
   * Scan for available modules
   */
  scanModules(): string[] {
    return this.loader.scanModules()
  }
  
  /**
   * Get route registry
   */
  getRouteRegistry(): RouteRegistry {
    return this.routeRegistry
  }
  
  /**
   * Close database connection
   */
  async close(): Promise<void> {
    await this.db.$disconnect()
  }
}
