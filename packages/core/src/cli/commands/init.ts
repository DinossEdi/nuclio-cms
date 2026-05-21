import { mkdirSync, writeFileSync, existsSync } from 'fs'
import { join } from 'path'
import { exec } from 'child_process'
import { promisify } from 'util'
import inquirer from 'inquirer'
import { seedDatabase } from '../../database/seed'

const execAsync = promisify(exec)

export async function initCommand(
  projectName: string,
  options: { withAdmin?: boolean } = {}
) {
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
  
  // Ask about admin UI if not specified
  if (options.withAdmin === undefined) {
    const uiAnswer = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'installAdmin',
        message: 'Install admin UI? (adds ~40MB)',
        default: false
      }
    ])
    options.withAdmin = uiAnswer.installAdmin
  }
  
  // Resolve core dependency
  const coreVersion = process.env.NUCLEO_DEV_PATH
    ? `file:${process.env.NUCLEO_DEV_PATH}`
    : 'latest'
  
  // Create package.json
  const packageJson: any = {
    name: projectName,
    version: '1.0.0',
    private: true,
    scripts: {
      dev: options.withAdmin 
        ? 'nucleo dev' 
        : 'echo "No admin UI installed. Install with: nucleo install @nucleocms/admin"',
      build: 'nucleo build',
      start: 'nucleo start'
    },
    dependencies: {
      '@nucleocms/core': coreVersion
    }
  }
  
  if (options.withAdmin) {
    const adminVersion = process.env.NUCLEO_DEV_PATH
      ? `file:${process.env.NUCLEO_DEV_PATH.replace('/core', '/admin')}`
      : 'latest'
    packageJson.dependencies['@nucleocms/admin'] = adminVersion
  }
  
  writeFileSync(
    join(projectPath, 'package.json'),
    JSON.stringify(packageJson, null, 2)
  )
  console.log('✓ Created package.json')
  
  // Create .env file
  const siteId = `site_${Date.now()}`
  const absoluteDbPath = join(projectPath, 'nucleo.db')
  const envContent = `DATABASE_URL="file:${absoluteDbPath}"\nSITE_ID="${siteId}"\nNODE_ENV="development"\nADMIN_URL="http://localhost:3000"\n`
  
  writeFileSync(join(projectPath, '.env'), envContent)
  console.log('✓ Created .env file')
  
  // Create .gitignore
  const gitignoreContent = `node_modules/\n.env\nnucleo.db\ndist/\n.turbo/\n.next/\n`
  writeFileSync(join(projectPath, '.gitignore'), gitignoreContent)
  console.log('✓ Created .gitignore')
  
  // Install dependencies
  console.log('\n📦 Installing dependencies...')
  process.chdir(projectPath)
  await execAsync('npm install')
  console.log('✓ Dependencies installed')
  
  // Initialize database
  console.log('\n🗄️  Initializing database...')
  const schemaPath = join('node_modules', '@nucleocms', 'core', 'prisma', 'schema.prisma')
  await execAsync(`npx prisma migrate dev --name init --schema=${schemaPath}`, {
    env: { ...process.env, DATABASE_URL: `file:${absoluteDbPath}` }
  })
  console.log('✓ Database initialized')
  
  // Seed database
  process.env.DATABASE_URL = `file:${absoluteDbPath}`
  await seedDatabase(siteId, answers.adminEmail, answers.adminPassword)
  
  const sizeInfo = options.withAdmin ? '(Core + Admin - ~55MB)' : '(Core only - ~15MB)'
  console.log(`\n✅ Nucleo site initialized! ${sizeInfo}\n`)
  
  if (options.withAdmin) {
    console.log(`Next steps:`)
    console.log(`  cd ${projectName}`)
    console.log(`  nucleo dev`)
    console.log(`  `)
    console.log(`Then visit: http://localhost:3000/admin\n`)
  } else {
    console.log(`Next steps:`)
    console.log(`  cd ${projectName}`)
    console.log(`  nucleo install @nucleocms/auth`)
    console.log(`  `)
    console.log(`To add admin UI later:`)
    console.log(`  nucleo install @nucleocms/admin\n`)
  }
}
