import { spawn } from 'child_process'
import { existsSync } from 'fs'
import { join } from 'path'
import { startServer } from '../../server'

export async function devCommand() {
  console.log('\n🚀 Starting Nucleo dev server...\n')
  
  // Check if admin is installed
  const hasAdmin = existsSync(join(process.cwd(), 'node_modules', '@nucleocms', 'admin'))
  
  if (!hasAdmin) {
    console.log('❌ Admin UI not installed')
    console.log('\nTo install admin UI:')
    console.log('  nucleo install @nucleocms/admin')
    console.log('\nOr use CLI commands:')
    console.log('  nucleo list')
    console.log('  nucleo install <module>\n')
    process.exit(1)
  }
  
  // Start Fastify API server
  try {
    await startServer(3001)
  } catch (error) {
    console.error('❌ Failed to start API server:', error)
    process.exit(1)
  }
  
  // Start Next.js admin UI
  const adminPath = join(process.cwd(), 'node_modules', '@nucleocms', 'admin')
  
  console.log('✓ Starting admin UI...\n')
  
  const nextDev = spawn('npm', ['run', 'dev'], {
    cwd: adminPath,
    stdio: 'inherit',
    shell: true,
    env: {
      ...process.env,
      PORT: '3000'
    }
  })
  
  nextDev.on('error', (error) => {
    console.error('❌ Failed to start admin UI:', error)
    process.exit(1)
  })
  
  console.log('\n✓ Dev server ready!')
  console.log('  API:   http://localhost:3001')
  console.log('  Admin: http://localhost:3000\n')
  
  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n\n👋 Shutting down...')
    nextDev.kill()
    process.exit(0)
  })
}
