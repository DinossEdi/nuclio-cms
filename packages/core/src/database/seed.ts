import { getPrismaClient } from './client'
import { hashSync } from 'bcryptjs'

/**
 * Seed initial data for a new Nucleo site
 */
export async function seedDatabase(siteId: string, adminEmail: string, adminPassword: string) {
  const db = getPrismaClient()
  
  // Create default site if it doesn't exist
  let site = await db.site.findUnique({ where: { id: siteId } })
  
  if (!site) {
    site = await db.site.create({
      data: {
        id: siteId,
        name: 'My Nucleo Site',
        domain: null
      }
    })
    console.log(`✓ Created site: ${site.id}`)
  }
  
  // Create admin user
  const existingUser = await db.user.findUnique({ where: { email: adminEmail } })
  
  if (!existingUser) {
    const passwordHash = hashSync(adminPassword, 10)
    
    await db.user.create({
      data: {
        siteId: site.id,
        email: adminEmail,
        passwordHash,
        isAdmin: true
      }
    })
    console.log(`✓ Created admin user: ${adminEmail}`)
  }
  
  // Create default settings
  const defaultSettings = [
    { key: 'site.name', value: 'My Nucleo Site' },
    { key: 'site.timezone', value: 'UTC' },
    { key: 'site.language', value: 'en' }
  ]
  
  for (const setting of defaultSettings) {
    const existing = await db.setting.findUnique({
      where: { siteId_key: { siteId: site.id, key: setting.key } }
    })
    
    if (!existing) {
      await db.setting.create({
        data: {
          siteId: site.id,
          key: setting.key,
          value: setting.value
        }
      })
    }
  }
  
  console.log('✓ Database seeded successfully')
}
