import { readFileSync, readdirSync, existsSync } from 'fs'
import { join } from 'path'
import { ModuleManifest } from './types'

export class ModuleLoader {
  private loadedModules: Map<string, ModuleManifest> = new Map()
  
  /**
   * Scan node_modules for packages with nucleo.json
   */
  scanModules(): string[] {
    const nodeModulesPath = join(process.cwd(), 'node_modules')
    const foundModules: string[] = []
    
    // Scan @nucleocms/* packages
    const nucleoPath = join(nodeModulesPath, '@nucleocms')
    if (existsSync(nucleoPath)) {
      const nucleoModules = readdirSync(nucleoPath)
      for (const moduleName of nucleoModules) {
        const manifestPath = join(nucleoPath, moduleName, 'nucleo.json')
        if (existsSync(manifestPath)) {
          foundModules.push(`@nucleocms/${moduleName}`)
        }
      }
    }
    
    // Scan @community/* packages
    const communityPath = join(nodeModulesPath, '@community')
    if (existsSync(communityPath)) {
      const communityModules = readdirSync(communityPath)
      for (const moduleName of communityModules) {
        const manifestPath = join(communityPath, moduleName, 'nucleo.json')
        if (existsSync(manifestPath)) {
          foundModules.push(`@community/${moduleName}`)
        }
      }
    }
    
    return foundModules
  }
  
  /**
   * Load a module's manifest from disk
   */
  loadManifest(moduleName: string): ModuleManifest {
    const manifestPath = join(
      process.cwd(),
      'node_modules',
      moduleName,
      'nucleo.json'
    )
    
    if (!existsSync(manifestPath)) {
      throw new Error(`Module manifest not found: ${moduleName}`)
    }
    
    const manifestContent = readFileSync(manifestPath, 'utf-8')
    const manifest: ModuleManifest = JSON.parse(manifestContent)
    
    // Validate manifest structure
    this.validateManifest(manifest)
    
    // Cache it
    this.loadedModules.set(moduleName, manifest)
    
    return manifest
  }
  
  /**
   * Validate manifest has required fields
   */
  private validateManifest(manifest: ModuleManifest): void {
    const required = ['name', 'version', 'description', 'author', 'license', 'main', 'nucleo']
    
    for (const field of required) {
      if (!(field in manifest)) {
        throw new Error(`Missing required field in manifest: ${field}`)
      }
    }
    
    if (!manifest.nucleo.requires || !Array.isArray(manifest.nucleo.requires)) {
      throw new Error('Manifest must have nucleo.requires array')
    }
    
    if (!manifest.nucleo.provides || !Array.isArray(manifest.nucleo.provides)) {
      throw new Error('Manifest must have nucleo.provides array')
    }
  }
  
  /**
   * Check if all dependencies are installed
   */
  validateDependencies(manifest: ModuleManifest, installedModules: string[]): void {
    for (const dependency of manifest.nucleo.requires) {
      if (!installedModules.includes(dependency)) {
        throw new Error(`Missing dependency: ${dependency}. Install it first with: nucleo install ${dependency}`)
      }
    }
  }
  
  /**
   * Get a loaded manifest from cache
   */
  getManifest(moduleName: string): ModuleManifest | undefined {
    return this.loadedModules.get(moduleName)
  }
  
  /**
   * Clear cache
   */
  clearCache(): void {
    this.loadedModules.clear()
  }
}
