'use client'

import { useEffect, useState } from 'react'
import { api, Module } from '../lib/api'
import { Card, CardBody, CardHeader, CardTitle } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Package, CheckCircle2, PauseCircle, Terminal, Database, Server, Clock, RefreshCw } from 'lucide-react'

export default function Dashboard() {
  const [modules, setModules] = useState<Module[]>([])
  const [health, setHealth] = useState<{ status: string; timestamp: string } | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    setRefreshing(true)
    const [modulesRes, healthRes] = await Promise.all([
      api.getModules(),
      api.getHealth()
    ])

    if (modulesRes.data) {
      setModules(modulesRes.data)
    }

    if (healthRes.data) {
      setHealth(healthRes.data)
    }
    setLoading(false)
    setRefreshing(false)
  }

  // Simulated activity log to fit the "developer-centric" brutalist philosophy
  const systemLogs = [
    { time: '09:30:15', event: 'Database connection established.', type: 'info' },
    { time: '09:30:16', event: 'Module Engine successfully loaded 2 active extensions.', type: 'success' },
    { time: '09:30:16', event: 'Prisma Client initialized with SQLite backend.', type: 'info' },
    { time: '09:30:18', event: 'Fastify server successfully listening on http://localhost:3001', type: 'info' },
    { time: '09:32:04', event: 'Next.js Dev Server transpile packages config loaded.', type: 'info' },
    { time: '09:33:12', event: 'Admin User successfully authenticated from local IP.', type: 'success' },
  ]

  if (loading) {
    return (
      <div className="space-y-8 animate-fade-in">
        <div>
          <div className="h-8 w-48 bg-neutral-200 dark:bg-neutral-800 rounded loading-shimmer mb-2" />
          <div className="h-4 w-72 bg-neutral-200 dark:bg-neutral-800 rounded loading-shimmer" />
        </div>

        {/* Stats Grid Shimmer */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-neutral-200 dark:bg-neutral-800 rounded-xl loading-shimmer" />
          ))}
        </div>

        {/* Double Column Grid Shimmer */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-64 bg-neutral-200 dark:bg-neutral-800 rounded-xl loading-shimmer" />
          <div className="h-64 bg-neutral-200 dark:bg-neutral-800 rounded-xl loading-shimmer" />
        </div>
      </div>
    )
  }

  const enabledModules = modules.filter(m => m.status === 'installed')
  const disabledModules = modules.filter(m => m.status === 'disabled')

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Title */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="heading-3 text-neutral-900 dark:text-neutral-0">Dashboard</h1>
          <p className="body-small text-neutral-500 dark:text-neutral-450 mt-1">
            Real-time control panel, system diagnostic metrics, and extension activities.
          </p>
        </div>
        <button
          onClick={loadData}
          disabled={refreshing}
          className="btn btn-secondary btn-sm"
          title="Refresh statistics"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          <span>{refreshing ? 'Syncing...' : 'Sync'}</span>
        </button>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="flex items-center gap-6 p-6 relative overflow-hidden group">
          <div className="absolute right-0 bottom-0 opacity-[0.03] text-neutral-950 dark:text-neutral-0 group-hover:scale-110 transition-transform duration-300">
            <Package className="w-32 h-32 -mr-6 -mb-6" />
          </div>
          <div className="bg-blue-50 dark:bg-blue-900/30 p-3 rounded-lg text-blue-500">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-neutral-400 label">Total Modules</p>
            <p className="text-3xl font-bold text-neutral-900 dark:text-neutral-0 mt-1">{modules.length}</p>
          </div>
        </Card>

        <Card className="flex items-center gap-6 p-6 relative overflow-hidden group">
          <div className="absolute right-0 bottom-0 opacity-[0.03] text-neutral-950 dark:text-neutral-0 group-hover:scale-110 transition-transform duration-300">
            <CheckCircle2 className="w-32 h-32 -mr-6 -mb-6" />
          </div>
          <div className="bg-emerald-50 dark:bg-emerald-900/30 p-3 rounded-lg text-emerald-500">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-neutral-400 label">Enabled</p>
            <p className="text-3xl font-bold text-neutral-900 dark:text-neutral-0 mt-1">{enabledModules.length}</p>
          </div>
        </Card>

        <Card className="flex items-center gap-6 p-6 relative overflow-hidden group">
          <div className="absolute right-0 bottom-0 opacity-[0.03] text-neutral-950 dark:text-neutral-0 group-hover:scale-110 transition-transform duration-300">
            <PauseCircle className="w-32 h-32 -mr-6 -mb-6" />
          </div>
          <div className="bg-amber-50 dark:bg-amber-900/30 p-3 rounded-lg text-amber-500">
            <PauseCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-neutral-400 label">Disabled</p>
            <p className="text-3xl font-bold text-neutral-900 dark:text-neutral-0 mt-1">{disabledModules.length}</p>
          </div>
        </Card>
      </div>

      {/* Main Grid split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* System Diagnostics */}
        <Card className="p-6 flex flex-col justify-between">
          <div>
            <CardHeader className="mb-6 pb-4 border-b border-neutral-100 dark:border-neutral-800">
              <div className="flex items-center gap-2">
                <Server className="w-5 h-5 text-neutral-450" />
                <CardTitle className="text-base">System Status</CardTitle>
              </div>
              <Badge variant="neutral" className="font-mono text-[10px] font-semibold">
                SYSTEM_LIVE
              </Badge>
            </CardHeader>

            <CardBody className="space-y-4">
              {/* Row 1 */}
              <div className="flex items-center justify-between py-2.5 border-b border-neutral-100 dark:border-neutral-800">
                <div className="flex items-center gap-3">
                  <Server className="w-4 h-4 text-neutral-400" />
                  <span className="text-sm font-medium text-neutral-600 dark:text-neutral-400">API Server</span>
                </div>
                <Badge variant={health?.status === 'ok' ? 'success' : 'error'} className="font-mono text-[10px]">
                  {health?.status === 'ok' ? '✓ Running' : '✗ Down'}
                </Badge>
              </div>

              {/* Row 2 */}
              <div className="flex items-center justify-between py-2.5 border-b border-neutral-100 dark:border-neutral-800">
                <div className="flex items-center gap-3">
                  <Database className="w-4 h-4 text-neutral-400" />
                  <span className="text-sm font-medium text-neutral-600 dark:text-neutral-400">SQLite Database</span>
                </div>
                <Badge variant="success" className="font-mono text-[10px]">
                  ✓ Connected
                </Badge>
              </div>

              {/* Row 3 */}
              <div className="flex items-center justify-between py-2.5">
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-neutral-400" />
                  <span className="text-sm font-medium text-neutral-600 dark:text-neutral-400">Last System Check</span>
                </div>
                <span className="text-xs text-neutral-500 font-mono">
                  {health?.timestamp ? new Date(health.timestamp).toLocaleString() : 'N/A'}
                </span>
              </div>
            </CardBody>
          </div>
          
          <div className="mt-6 pt-4 border-t border-neutral-100 dark:border-neutral-800 text-xs text-neutral-400 flex items-center justify-between">
            <span>Fastify API Port: <span className="font-mono text-neutral-600 dark:text-neutral-355">3001</span></span>
            <span>Next.js Admin Port: <span className="font-mono text-neutral-600 dark:text-neutral-355">3000</span></span>
          </div>
        </Card>

        {/* Developer Activity Console */}
        <Card className="p-6 flex flex-col bg-neutral-950 border-neutral-900 text-neutral-100 dark:bg-neutral-900/50 dark:border-neutral-800">
          <CardHeader className="mb-4 pb-4 border-b border-neutral-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Terminal className="w-5 h-5 text-neutral-500" />
              <CardTitle className="text-base text-neutral-100 font-display">Developer Console</CardTitle>
            </div>
            <span className="text-[10px] font-mono text-neutral-500 px-2 py-0.5 bg-neutral-800 rounded">
              STDOUT
            </span>
          </CardHeader>

          <CardBody className="flex-1 font-mono text-xs overflow-y-auto space-y-2 bg-neutral-950 p-4 rounded-lg border border-neutral-850 max-h-56">
            {systemLogs.map((log, index) => (
              <div key={index} className="flex gap-2 leading-relaxed">
                <span className="text-neutral-600 select-none">[{log.time}]</span>
                <span className={
                  log.type === 'success' 
                    ? 'text-emerald-400' 
                    : log.type === 'error' 
                      ? 'text-red-400' 
                      : 'text-neutral-350'
                }>
                  {log.event}
                </span>
              </div>
            ))}
            <div className="flex gap-2 leading-relaxed animate-pulse">
              <span className="text-neutral-600 select-none">[{new Date().toLocaleTimeString()}]</span>
              <span className="text-blue-400">Listening for client requests...</span>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
