import { PrismaClient } from '@prisma/client'
import { readFileSync, existsSync } from 'fs'
import { join } from 'path'

export class MigrationRunner {
  constructor(private db: PrismaClient) {}
  
  /**
   * Run all pending migrations for a module
   */
  async runModuleMigrations(
    siteId: string,
    moduleName: string,
    migrations: string[]
  ): Promise<void> {
    console.log(`📋 Running migrations for ${moduleName}...`)
    
    for (const migrationName of migrations) {
      // Check if already ran
      const existing = await this.db.migration.findUnique({
        where: {
          siteId_moduleName_migrationName: {
            siteId,
            moduleName,
            migrationName
          }
        }
      })
      
      if (existing) {
        console.log(`  ⏭️  Skipping ${migrationName} (already ran)`)
        continue
      }
      
      // Load SQL file
      const sqlPath = join(
        process.cwd(),
        'node_modules',
        moduleName,
        'migrations',
        `${migrationName}.sql`
      )
      
      if (!existsSync(sqlPath)) {
        throw new Error(`Migration file not found: ${sqlPath}`)
      }
      
      const sql = readFileSync(sqlPath, 'utf-8')
      
      // Run migration
      try {
        await this.db.$executeRawUnsafe(sql)
        console.log(`  ✓ Executed ${migrationName}`)
      } catch (error) {
        throw new Error(`Migration failed: ${migrationName}\n${error}`)
      }
      
      // Record in migrations table
      await this.db.migration.create({
        data: {
          siteId,
          moduleName,
          migrationName
        }
      })
    }
    
    console.log('✓ All migrations complete')
  }
  
  /**
   * Get list of ran migrations for a module
   */
  async getRanMigrations(siteId: string, moduleName: string): Promise<string[]> {
    const migrations = await this.db.migration.findMany({
      where: { siteId, moduleName },
      orderBy: { ranAt: 'asc' }
    })
    
    return migrations.map((m: any) => m.migrationName)
  }
}
