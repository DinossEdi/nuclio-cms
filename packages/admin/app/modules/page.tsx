'use client'

import { useEffect, useState } from 'react'
import { api, Module } from '../../lib/api'
import ModuleCard from '../../components/ModuleCard'
import { Alert } from '../../components/ui/Alert'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { Card, CardBody, CardHeader, CardTitle } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Package, Plus, Search, Filter, ArrowUpDown, HelpCircle, LayoutGrid, Server } from 'lucide-react'

export default function ModulesPage() {
  const [modules, setModules] = useState<Module[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  
  // Search, Filter, Sort state
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'installed' | 'disabled'>('all')
  const [sortBy, setSortBy] = useState<'name' | 'installedAt'>('name')
  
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

  // Filter and sort modules
  const filteredModules = modules
    .filter((mod) => {
      const matchesSearch = mod.name.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesStatus = statusFilter === 'all' || mod.status === statusFilter
      return matchesSearch && matchesStatus
    })
    .sort((a, b) => {
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name)
      } else {
        return new Date(b.installedAt).getTime() - new Date(a.installedAt).getTime()
      }
    })

  if (loading) {
    return (
      <div className="space-y-8 animate-fade-in">
        <div>
          <div className="h-8 w-40 bg-neutral-200 dark:bg-neutral-800 rounded loading-shimmer mb-2" />
          <div className="h-4 w-64 bg-neutral-200 dark:bg-neutral-800 rounded loading-shimmer" />
        </div>
        <div className="h-40 bg-neutral-200 dark:bg-neutral-800 rounded-xl loading-shimmer" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 bg-neutral-200 dark:bg-neutral-800 rounded-xl loading-shimmer" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Page Title */}
      <div>
        <h1 className="heading-3 text-neutral-900 dark:text-neutral-0">Modules</h1>
        <p className="body-small text-neutral-500 dark:text-neutral-450 mt-1">
          Install plugins, toggle database schemas, and manage visual portal modules.
        </p>
      </div>

      {/* Messages */}
      {message && (
        <Alert variant={message.type} className="animate-slide-up">
          <p className="font-semibold">{message.type === 'success' ? 'Success' : 'API Error'}</p>
          <p className="text-xs mt-0.5">{message.text}</p>
        </Alert>
      )}

      {/* Install Form */}
      <Card className="p-6">
        <CardHeader className="mb-4 pb-3 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Plus className="w-5 h-5 text-neutral-450" />
            <CardTitle className="text-base">Install Module</CardTitle>
          </div>
          <Badge variant="neutral" className="font-mono text-[9px]">
            NPM_RESOLVER
          </Badge>
        </CardHeader>
        <CardBody>
          <form onSubmit={handleInstall} className="flex gap-4">
            <div className="flex-1 relative">
              <Input
                type="text"
                value={installName}
                onChange={(e) => setInstallName(e.target.value)}
                placeholder="e.g. @nucleocms/auth, @community/analytics"
                disabled={actionLoading}
                className="pl-4 h-11"
              />
            </div>
            <Button
              type="submit"
              disabled={actionLoading}
              variant="primary"
              className="h-11 px-6 font-semibold"
            >
              {actionLoading ? 'Installing...' : 'Install Module'}
            </Button>
          </form>
          <p className="mt-3 text-xs text-neutral-400 dark:text-neutral-550 flex items-center gap-1.5 leading-relaxed">
            <HelpCircle className="w-3.5 h-3.5 flex-shrink-0 text-neutral-400" />
            <span>Enter local repository directory paths or symlinked registry scopes dynamically.</span>
          </p>
        </CardBody>
      </Card>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white dark:bg-neutral-900 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-sm transition-colors duration-200">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <Input
            type="text"
            placeholder="Search extensions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-10 text-sm"
          />
        </div>

        <div className="flex gap-3 w-full sm:w-auto justify-end">
          {/* Status Filter */}
          <div className="flex items-center gap-1.5 border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-neutral-600 dark:text-neutral-400">
            <Filter className="w-3.5 h-3.5" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="bg-transparent border-none outline-none text-neutral-700 dark:text-neutral-300 font-medium cursor-pointer"
            >
              <option value="all">All States</option>
              <option value="installed">Active</option>
              <option value="disabled">Disabled</option>
            </select>
          </div>

          {/* Sort Menu */}
          <div className="flex items-center gap-1.5 border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-neutral-600 dark:text-neutral-400">
            <ArrowUpDown className="w-3.5 h-3.5" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent border-none outline-none text-neutral-700 dark:text-neutral-300 font-medium cursor-pointer"
            >
              <option value="name">Sort by Name</option>
              <option value="installedAt">Sort by Date</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid of Installed Modules */}
      <div>
        <div className="flex items-center justify-between mb-6 pb-2 border-b border-neutral-200 dark:border-neutral-800">
          <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-0 flex items-center gap-2">
            <LayoutGrid className="w-4 h-4 text-neutral-450" />
            Installed Extensions ({filteredModules.length})
          </h2>
          <span className="text-xs text-neutral-400 font-mono">
            REGISTRY_COUNT: {modules.length}
          </span>
        </div>

        {filteredModules.length === 0 ? (
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-12 text-center transition-colors duration-200 flex flex-col items-center justify-center animate-fade-in shadow-sm">
            <div className="w-16 h-16 rounded-full bg-neutral-50 dark:bg-neutral-950 text-neutral-400 flex items-center justify-center mb-4">
              <Package className="w-8 h-8" />
            </div>
            <h3 className="text-base font-bold text-neutral-800 dark:text-neutral-200">No extensions match filters</h3>
            <p className="text-sm text-neutral-450 dark:text-neutral-500 max-w-sm mt-2 leading-relaxed">
              No modules were found matching &ldquo;{searchQuery || statusFilter}&rdquo;. Try modifying your filters or install a new extension.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredModules.map((module) => (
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
