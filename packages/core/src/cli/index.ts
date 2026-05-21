#!/usr/bin/env node

import { Command } from 'commander'
import { initCommand } from './commands/init'
import { installCommand } from './commands/install'
import { uninstallCommand } from './commands/uninstall'
import { listCommand } from './commands/list'
import { enableCommand } from './commands/enable'
import { disableCommand } from './commands/disable'
import { devCommand } from './commands/dev'

const program = new Command()

program
  .name('nucleo')
  .description('Nucleo CMS - Core module management')
  .version('0.0.2')

program
  .command('init')
  .description('Initialize a new Nucleo site')
  .argument('[name]', 'Project name', 'my-nucleo-site')
  .option('--with-admin', 'Install admin UI (adds ~40MB)')
  .action(initCommand)

program
  .command('install')
  .description('Install a module')
  .argument('<module>', 'Module name (e.g., @nucleocms/auth)')
  .action(installCommand)

program
  .command('uninstall')
  .description('Uninstall a module')
  .argument('<module>', 'Module name')
  .action(uninstallCommand)

program
  .command('list')
  .description('List installed modules')
  .action(listCommand)

program
  .command('enable')
  .description('Enable a disabled module')
  .argument('<module>', 'Module name')
  .action(enableCommand)

program
  .command('disable')
  .description('Disable a module')
  .argument('<module>', 'Module name')
  .action(disableCommand)

program
  .command('dev')
  .description('Start development server (API + Admin)')
  .action(devCommand)

program.parse()
