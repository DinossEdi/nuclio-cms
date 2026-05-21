import { FastifyInstance } from 'fastify'
import { ModuleManifest, RouteDefinition } from './types'
import { join } from 'path'

export class RouteRegistry {
  private registeredRoutes: Map<string, RouteDefinition[]> = new Map()
  
  /**
   * Register all routes from a module
   */
  async registerModuleRoutes(
    fastify: FastifyInstance,
    moduleName: string,
    manifest: ModuleManifest
  ): Promise<void> {
    if (!manifest.nucleo.routes || manifest.nucleo.routes.length === 0) {
      console.log(`  ℹ️  No routes to register for ${moduleName}`)
      return
    }
    
    console.log(`🔌 Registering routes for ${moduleName}...`)
    
    for (const route of manifest.nucleo.routes) {
      // Load the handler
      const handlerPath = join(
        process.cwd(),
        'node_modules',
        moduleName,
        manifest.main.replace('index.js', route.handler)
      )
      
      const handler = await import(handlerPath)
      
      // Register with Fastify
      fastify.route({
        method: route.method,
        url: route.path,
        handler: handler.default || handler.handler
      })
      
      console.log(`  ✓ ${route.method} ${route.path}`)
    }
    
    // Cache registered routes
    this.registeredRoutes.set(moduleName, manifest.nucleo.routes)
  }
  
  /**
   * Get all registered routes for a module
   */
  getModuleRoutes(moduleName: string): RouteDefinition[] {
    return this.registeredRoutes.get(moduleName) || []
  }
  
  /**
   * Get all registered routes across all modules
   */
  getAllRoutes(): Map<string, RouteDefinition[]> {
    return this.registeredRoutes
  }
}
