import { mkdirSync, writeFileSync, existsSync } from 'fs'
import { join } from 'path'
import { exec } from 'child_process'
import { promisify } from 'util'
import inquirer from 'inquirer'
import { seedDatabase } from '../../database/seed'
import { getPrismaClient } from '../../database/client'

const execAsync = promisify(exec)

export async function initCommand(projectName: string) {
  console.log(`\n🚀 Initializing Nucleo site: ${projectName}\n`)
  
  // Create project directory
  const projectPath = join(process.cwd(), projectName)
  
  if (existsSync(projectPath)) {
    console.error(`❌ Directory ${projectName} already exists`)
    process.exit(1)
  }
  
  mkdirSync(projectPath, { recursive: true })
  console.log(`✓ Created directory: ${projectName}`)
  
  // Ask for admin credentials
  const answers = await inquirer.prompt([
    {
      type: 'input',
      name: 'adminEmail',
      message: 'Admin email:',
      default: 'admin@example.com',
      validate: (input) => input.includes('@') || 'Please enter a valid email'
    },
    {
      type: 'password',
      name: 'adminPassword',
      message: 'Admin password:',
      validate: (input) => input.length >= 8 || 'Password must be at least 8 characters'
    }
  ])
  
  // Resolve core dependency version/path
  const coreVersion = process.env.NUCLEO_DEV_PATH
    ? `file:${process.env.NUCLEO_DEV_PATH}`
    : 'latest'
  
  // Create package.json
  const packageJson = {
    name: projectName,
    version: '1.0.0',
    private: true,
    scripts: {
      dev: 'nucleo dev',
      build: 'nucleo build',
      start: 'nucleo start'
    },
    dependencies: {
      '@nucleo/core': coreVersion
    }
  }
  
  writeFileSync(
    join(projectPath, 'package.json'),
    JSON.stringify(packageJson, null, 2)
  )
  console.log('✓ Created package.json')
  
  // Create .env file
  const siteId = `site_${Date.now()}`
  const dbPath = join(projectPath, 'nucleo.db').replace(/\\/g, '/')
  const envContent = `DATABASE_URL="file:${dbPath}"\nSITE_ID="${siteId}"\nNODE_ENV="development"\n`
  
  writeFileSync(join(projectPath, '.env'), envContent)
  console.log('✓ Created .env file')
  
  // Create .gitignore
  const gitignoreContent = `node_modules/\n.env\nnucleo.db\ndist/\n.turbo/\n`
  writeFileSync(join(projectPath, '.gitignore'), gitignoreContent)
  console.log('✓ Created .gitignore')
  
  // Install dependencies
  console.log('\n📦 Installing dependencies...')
  process.chdir(projectPath)
  await execAsync('npm install')
  console.log('✓ Dependencies installed')
  
  // Initialize database
  console.log('\n🗄️  Initializing database...')
  const schemaPath = join('node_modules', '@nucleo', 'core', 'src', 'database', 'schema.prisma')
  await execAsync(`npx prisma migrate dev --name init --schema=${schemaPath}`)
  console.log('✓ Database initialized')
  
  // Seed database
  process.env.DATABASE_URL = `file:${dbPath}`
  await seedDatabase(siteId, answers.adminEmail, answers.adminPassword)
  
  console.log(`\n✅ Nucleo site initialized!\n`)
  console.log(`Next steps:`)
  console.log(`  cd ${projectName}`)
  console.log(`  nucleo install @nucleo/auth`)
  console.log(`  nucleo dev\n`)
}
