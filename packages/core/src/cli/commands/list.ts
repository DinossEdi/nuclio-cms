import { config } from 'dotenv'
import { CoreAPI } from '../../api/CoreAPI'

config()

export async function listCommand() {
  const siteId = process.env.SITE_ID
  
  if (!siteId) {
    console.error('❌ SITE_ID not found in .env file')
    process.exit(1)
  }
  
  const core = new CoreAPI()
  
  try {
    const modules = await core.list(siteId)
    
    if (modules.length === 0) {
      console.log('\nℹ️  No modules installed yet\n')
      console.log('Install your first module with:')
      console.log('  nucleo install @nucleocms/auth\n')
      return
    }
    
    console.log('\n📦 Installed Modules:\n')
    console.table(
      modules.map(m => ({
        Name: m.name,
        Version: m.version,
        Status: m.status === 'installed' ? '✓ Enabled' : '✗ Disabled',
        Installed: new Date(m.installedAt).toLocaleDateString()
      }))
    )
    console.log()
  } catch (error) {
    console.error(`\n❌ Failed to list modules: ${error}\n`)
    process.exit(1)
  } finally {
    await core.close()
  }
}
