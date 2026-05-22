'use client'

import { Module } from '../lib/api'
import { Card, CardHeader, CardTitle, CardBody, CardFooter } from './ui/Card'
import { Badge } from './ui/Badge'
import { Button } from './ui/Button'
import { Package, Trash2, ShieldCheck, Play, Power, Calendar, RefreshCw } from 'lucide-react'
import { cn } from '../lib/utils'

interface ModuleCardProps {
  module: Module
  onEnable: (name: string) => void
  onDisable: (name: string) => void
  onUninstall: (name: string) => void
  loading: boolean
}

export default function ModuleCard({
  module,
  onEnable,
  onDisable,
  onUninstall,
  loading
}: ModuleCardProps) {
  const isEnabled = module.status === 'installed'

  return (
    <Card className="flex flex-col justify-between h-full group transition-all duration-200">
      <div>
        {/* Card Header */}
        <CardHeader className="mb-4 pb-3 border-b border-neutral-100 dark:border-neutral-800">
          <div className="flex items-center gap-3">
            <div className="bg-neutral-50 dark:bg-neutral-800 p-2 rounded-lg text-neutral-500 group-hover:text-blue-500 transition-colors">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-base font-semibold text-neutral-900 dark:text-neutral-0">
                {module.name}
              </CardTitle>
              <span className="text-xs text-neutral-400 font-mono mt-0.5 block">
                v{module.version}
              </span>
            </div>
          </div>
          
          <Badge variant={isEnabled ? 'success' : 'neutral'} className="text-[10px] font-mono select-none">
            {isEnabled ? '✓ Active' : '○ Disabled'}
          </Badge>
        </CardHeader>

        {/* Card Body */}
        <CardBody className="space-y-4">
          <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
            {module.name.includes('auth') 
              ? 'Core authentication and visual session management module. Handles secure local cookie auth and cryptographic password hashing schemas.' 
              : 'CMS plugin extension. Dynamically registers API server controllers and custom route pipelines with internal database migration support.'}
          </p>

          <div className="flex items-center gap-2 text-[11px] text-neutral-450 dark:text-neutral-500 font-mono">
            <Calendar className="w-3.5 h-3.5" />
            <span>Installed: {new Date(module.installedAt).toLocaleDateString()}</span>
          </div>
        </CardBody>
      </div>

      {/* Card Footer */}
      <CardFooter className="mt-6 pt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between gap-3">
        {isEnabled ? (
          <Button
            onClick={() => onDisable(module.name)}
            disabled={loading}
            variant="secondary"
            className="flex-1 text-xs py-2 px-3 font-semibold h-9"
          >
            <Power className="w-3.5 h-3.5 text-neutral-500 mr-1" />
            Disable
          </Button>
        ) : (
          <Button
            onClick={() => onEnable(module.name)}
            disabled={loading}
            variant="primary"
            className="flex-1 text-xs py-2 px-3 font-semibold h-9"
          >
            <Play className="w-3.5 h-3.5 mr-1" />
            Enable
          </Button>
        )}
        
        <button
          onClick={() => onUninstall(module.name)}
          disabled={loading}
          className="p-2 border border-red-200 dark:border-red-900/30 hover:border-red-500 dark:hover:border-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 text-red-500 rounded-md transition-all h-9 w-9 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
          title={`Uninstall ${module.name}`}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </CardFooter>
    </Card>
  )
}
