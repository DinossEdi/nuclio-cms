import { config } from 'dotenv'
import { CoreAPI } from '../../api/CoreAPI'

config() // Load .env

export async function installCommand(moduleName: string) {
  const siteId = process.env.SITE_ID
  
  if (!siteId) {
    console.error('❌ SITE_ID not found in .env file')
    process.exit(1)
  }
  
  const core = new CoreAPI()
  
  try {
    await core.install(siteId, moduleName)
  } catch (error) {
    console.error(`\n❌ Installation failed: ${error}\n`)
    process.exit(1)
  } finally {
    await core.close()
  }
}
