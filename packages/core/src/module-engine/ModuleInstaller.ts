import { PrismaClient } from '@prisma/client'
import { exec } from 'child_process'
import { promisify } from 'util'
import { join } from 'path'
import { ModuleLoader } from './ModuleLoader'
import { MigrationRunner } from './MigrationRunner'
import { InstalledModule } from './types'

const execAsync = promisify(exec)

export class ModuleInstaller {
  constructor(
    private db: PrismaClient,
    private loader: ModuleLoader,
    private migrationRunner: MigrationRunner
  ) {}
  
  /**
   * Install a module
   */
  async install(siteId: string, moduleName: string): Promise<void> {
    console.log(`\n📦 Installing ${moduleName}...`)
    
    // Check if already installed
    const existing = await this.db.module.findUnique({
      where: { siteId_name: { siteId, name: moduleName } }
    })
    
    if (existing) {
      throw new Error(`Module ${moduleName} is already installed`)
    }
    
    // 1. Download from npm or local dev directory
    console.log('⬇️  Downloading from npm...')
    try {
      if (process.env.NUCLEO_DEV_MODULES_PATH && moduleName.startsWith('@nucleocms/')) {
        const localName = moduleName.replace('@nucleocms/', '')
        const localPath = join(process.env.NUCLEO_DEV_MODULES_PATH, localName)
        console.log(`[Dev Mode] Installing from local path: ${localPath}`)
        await execAsync(`npm install "${localPath}"`)
      } else {
        await execAsync(`npm install ${moduleName}`)
      }
      console.log('✓ Downloaded')
    } catch (error) {
      throw new Error(`Failed to download ${moduleName}: ${error}`)
    }
    
    // 2. Load manifest
    console.log('📄 Loading manifest...')
    const manifest = this.loader.loadManifest(moduleName)
    console.log('✓ Manifest loaded')
    
    // 3. Validate dependencies
    console.log('🔍 Checking dependencies...')
    const installedModules = await this.db.module.findMany({
      where: { siteId, status: 'installed' }
    })
    const installedModuleNames = installedModules.map((m: any) => m.name)
    
    this.loader.validateDependencies(manifest, installedModuleNames)
    console.log('✓ Dependencies satisfied')
    
    // 4. Run migrations
    if (manifest.nucleo.migrations && manifest.nucleo.migrations.length > 0) {
      await this.migrationRunner.runModuleMigrations(
        siteId,
        moduleName,
        manifest.nucleo.migrations
      )
    } else {
      console.log('ℹ️  No migrations to run')
    }
    
    // 5. Register in database
    await this.db.module.create({
      data: {
        siteId,
        name: moduleName,
        version: manifest.version,
        status: 'installed'
      }
    })
    console.log('✓ Registered in database')
    
    console.log(`\n✅ ${moduleName} installed successfully!\n`)
  }
  
  /**
   * Uninstall a module
   */
  async uninstall(siteId: string, moduleName: string): Promise<void> {
    console.log(`\n🗑️  Uninstalling ${moduleName}...`)
    
    // Check if installed
    const existing = await this.db.module.findUnique({
      where: { siteId_name: { siteId, name: moduleName } }
    })
    
    if (!existing) {
      throw new Error(`Module ${moduleName} is not installed`)
    }
    
    // Remove from database
    await this.db.module.delete({
      where: { siteId_name: { siteId, name: moduleName } }
    })
    console.log('✓ Removed from database')
    
    // Remove from node_modules
    try {
      await execAsync(`npm uninstall ${moduleName}`)
      console.log('✓ Removed from node_modules')
    } catch (error) {
      console.warn(`⚠️  Could not remove from node_modules: ${error}`)
    }
    
    console.log(`\n✅ ${moduleName} uninstalled successfully!\n`)
  }
  
  /**
   * Enable a module
   */
  async enable(siteId: string, moduleName: string): Promise<void> {
    await this.db.module.update({
      where: { siteId_name: { siteId, name: moduleName } },
      data: { status: 'installed' }
    })
    console.log(`✓ ${moduleName} enabled`)
  }
  
  /**
   * Disable a module
   */
  async disable(siteId: string, moduleName: string): Promise<void> {
    await this.db.module.update({
      where: { siteId_name: { siteId, name: moduleName } },
      data: { status: 'disabled' }
    })
    console.log(`✓ ${moduleName} disabled`)
  }
  
  /**
   * List installed modules
   */
  async list(siteId: string): Promise<InstalledModule[]> {
    const modules = await this.db.module.findMany({
      where: { siteId },
      orderBy: { installedAt: 'desc' }
    })
    return modules.map((m: any) => ({
      ...m,
      status: m.status as 'installed' | 'disabled'
    }))
  }
}
