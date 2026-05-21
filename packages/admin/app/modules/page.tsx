'use client'

import { useEffect, useState } from 'react'
import { api, Module } from '../../lib/api'
import ModuleCard from '../../components/ModuleCard'

export default function ModulesPage() {
  const [modules, setModules] = useState<Module[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [installName, setInstallName] = useState('')
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    loadModules()
  }, [])

  async function loadModules() {
    setLoading(true)
    const response = await api.getModules()
    
    if (response.data) {
      setModules(response.data)
    } else if (response.error) {
      showMessage('error', response.error)
    }
    
    setLoading(false)
  }

  function showMessage(type: 'success' | 'error', text: string) {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 5000)
  }

  async function handleInstall(e: React.FormEvent) {
    e.preventDefault()
    
    if (!installName.trim()) {
      showMessage('error', 'Please enter a module name')
      return
    }

    setActionLoading(true)
    const response = await api.installModule(installName.trim())
    
    if (response.success) {
      showMessage('success', response.data?.message || 'Module installed successfully')
      setInstallName('')
      await loadModules()
    } else {
      showMessage('error', response.error || 'Installation failed')
    }
    
    setActionLoading(false)
  }

  async function handleEnable(name: string) {
    setActionLoading(true)
    const response = await api.enableModule(name)
    
    if (response.success) {
      showMessage('success', response.data?.message || 'Module enabled')
      await loadModules()
    } else {
      showMessage('error', response.error || 'Failed to enable module')
    }
    
    setActionLoading(false)
  }

  async function handleDisable(name: string) {
    setActionLoading(true)
    const response = await api.disableModule(name)
    
    if (response.success) {
      showMessage('success', response.data?.message || 'Module disabled')
      await loadModules()
    } else {
      showMessage('error', response.error || 'Failed to disable module')
    }
    
    setActionLoading(false)
  }

  async function handleUninstall(name: string) {
    if (!confirm(`Are you sure you want to uninstall ${name}?`)) {
      return
    }

    setActionLoading(true)
    const response = await api.uninstallModule(name)
    
    if (response.success) {
      showMessage('success', response.data?.message || 'Module uninstalled')
      await loadModules()
    } else {
      showMessage('error', response.error || 'Failed to uninstall module')
    }
    
    setActionLoading(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading modules...</div>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Modules</h1>

      {/* Message */}
      {message && (
        <div className={`mb-6 p-4 rounded-lg ${
          message.type === 'success' 
            ? 'bg-green-50 text-green-800 border border-green-200' 
            : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {message.text}
        </div>
      )}

      {/* Install Module Form */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Install Module</h2>
        <form onSubmit={handleInstall} className="flex space-x-4">
          <input
            type="text"
            value={installName}
            onChange={(e) => setInstallName(e.target.value)}
            placeholder="@nucleocms/media"
            className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={actionLoading}
          />
          <button
            type="submit"
            disabled={actionLoading}
            className="px-6 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {actionLoading ? 'Installing...' : 'Install'}
          </button>
        </form>
        <p className="mt-2 text-sm text-gray-500">
          Enter a module name like <code className="px-1 py-0.5 bg-gray-100 rounded">@nucleocms/auth</code> or <code className="px-1 py-0.5 bg-gray-100 rounded">@community/analytics</code>
        </p>
      </div>

      {/* Installed Modules */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Installed Modules ({modules.length})
        </h2>
        
        {modules.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="text-gray-400 text-6xl mb-4">📦</div>
            <p className="text-gray-500">No modules installed yet</p>
            <p className="text-sm text-gray-400 mt-2">
              Install your first module using the form above
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {modules.map((module) => (
              <ModuleCard
                key={module.id}
                module={module}
                onEnable={handleEnable}
                onDisable={handleDisable}
                onUninstall={handleUninstall}
                loading={actionLoading}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
