import Fastify, { FastifyInstance } from 'fastify'
import cors from '@fastify/cors'
import { CoreAPI } from '../api/CoreAPI'
import { config } from 'dotenv'

config() // Load .env

export async function startServer(port = 3001): Promise<FastifyInstance> {
  const fastify = Fastify({
    logger: {
      level: process.env.NODE_ENV === 'development' ? 'info' : 'warn'
    }
  })
  
  const core = new CoreAPI()
  const siteId = process.env.SITE_ID
  
  if (!siteId) {
    throw new Error('SITE_ID not found in .env')
  }
  
  // Enable CORS for Next.js admin
  await fastify.register(cors, {
    origin: process.env.ADMIN_URL || 'http://localhost:3000',
    credentials: true
  })
  
  // Health check
  fastify.get('/health', async () => {
    return { status: 'ok', timestamp: new Date().toISOString() }
  })
  
  // Module management endpoints
  fastify.get('/api/modules', async (req, reply) => {
    try {
      const modules = await core.list(siteId)
      return modules
    } catch (error) {
      reply.code(500).send({ error: String(error) })
    }
  })
  
  fastify.post<{ Body: { moduleName: string } }>(
    '/api/modules/install',
    async (req, reply) => {
      try {
        const { moduleName } = req.body
        
        if (!moduleName) {
          return reply.code(400).send({ error: 'moduleName is required' })
        }
        
        await core.install(siteId, moduleName)
        return { success: true, message: `${moduleName} installed successfully` }
      } catch (error) {
        reply.code(500).send({ error: String(error) })
      }
    }
  )
  
  fastify.post<{ Body: { moduleName: string } }>(
    '/api/modules/uninstall',
    async (req, reply) => {
      try {
        const { moduleName } = req.body
        
        if (!moduleName) {
          return reply.code(400).send({ error: 'moduleName is required' })
        }
        
        await core.uninstall(siteId, moduleName)
        return { success: true, message: `${moduleName} uninstalled successfully` }
      } catch (error) {
        reply.code(500).send({ error: String(error) })
      }
    }
  )
  
  fastify.post<{ Body: { moduleName: string } }>(
    '/api/modules/enable',
    async (req, reply) => {
      try {
        const { moduleName } = req.body
        
        if (!moduleName) {
          return reply.code(400).send({ error: 'moduleName is required' })
        }
        
        await core.enable(siteId, moduleName)
        return { success: true, message: `${moduleName} enabled` }
      } catch (error) {
        reply.code(500).send({ error: String(error) })
      }
    }
  )
  
  fastify.post<{ Body: { moduleName: string } }>(
    '/api/modules/disable',
    async (req, reply) => {
      try {
        const { moduleName } = req.body
        
        if (!moduleName) {
          return reply.code(400).send({ error: 'moduleName is required' })
        }
        
        await core.disable(siteId, moduleName)
        return { success: true, message: `${moduleName} disabled` }
      } catch (error) {
        reply.code(500).send({ error: String(error) })
      }
    }
  )
  
  // Site settings endpoints
  fastify.get('/api/settings', async (req, reply) => {
    try {
      const db = (core as any).db // Access private db instance safely
      const settings = await db.setting.findMany({
        where: { siteId }
      })
      return settings
    } catch (error) {
      reply.code(500).send({ error: String(error) })
    }
  })
  
  // Register module routes (for modules with routes defined)
  try {
    const modules = await core.list(siteId)
    const enabledModules = modules.filter(m => m.status === 'installed')
    
    for (const module of enabledModules) {
      try {
        const manifest = core.getModuleManifest(module.name)
        if (manifest.nucleo.routes && manifest.nucleo.routes.length > 0) {
          await core.getRouteRegistry().registerModuleRoutes(fastify, module.name, manifest)
        }
      } catch (error) {
        console.warn(`Could not register routes for ${module.name}:`, error)
      }
    }
  } catch (error) {
    console.warn('Could not register module routes:', error)
  }
  
  await fastify.listen({ port, host: '0.0.0.0' })
  console.log(`✓ API server running on http://localhost:${port}`)
  
  return fastify
}
