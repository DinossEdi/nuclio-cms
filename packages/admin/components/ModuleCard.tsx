'use client'

import { Module } from '../lib/api'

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
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900">{module.name}</h3>
          <p className="text-sm text-gray-500 mt-1">Version {module.version}</p>
          <p className="text-xs text-gray-400 mt-2">
            Installed {new Date(module.installedAt).toLocaleDateString()}
          </p>
        </div>
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
          isEnabled 
            ? 'bg-green-100 text-green-800' 
            : 'bg-gray-100 text-gray-800'
        }`}>
          {isEnabled ? '✓ Enabled' : '○ Disabled'}
        </span>
      </div>

      <div className="mt-6 flex space-x-3">
        {isEnabled ? (
          <button
            onClick={() => onDisable(module.name)}
            disabled={loading}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Disable
          </button>
        ) : (
          <button
            onClick={() => onEnable(module.name)}
            disabled={loading}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Enable
          </button>
        )}
        
        <button
          onClick={() => onUninstall(module.name)}
          disabled={loading}
          className="px-4 py-2 border border-red-300 text-red-700 rounded-md text-sm font-medium hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Uninstall
        </button>
      </div>
    </div>
  )
}
