import { config } from 'dotenv'
import { CoreAPI } from '../../api/CoreAPI'

config()

export async function disableCommand(moduleName: string) {
  const siteId = process.env.SITE_ID
  
  if (!siteId) {
    console.error('❌ SITE_ID not found in .env file')
    process.exit(1)
  }
  
  const core = new CoreAPI()
  
  try {
    await core.disable(siteId, moduleName)
  } catch (error) {
    console.error(`\n❌ Failed to disable module: ${error}\n`)
    process.exit(1)
  } finally {
    await core.close()
  }
}
