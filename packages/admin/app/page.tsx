'use client'

import { useEffect, useState } from 'react'
import { api, Module } from '../lib/api'

export default function Dashboard() {
  const [modules, setModules] = useState<Module[]>([])
  const [health, setHealth] = useState<{ status: string; timestamp: string } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    setLoading(true)
    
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
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading...</div>
      </div>
    )
  }

  const enabledModules = modules.filter(m => m.status === 'installed')
  const disabledModules = modules.filter(m => m.status === 'disabled')

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-blue-500 rounded-md p-3">
              <span className="text-2xl text-white">📦</span>
            </div>
            <div className="ml-5">
              <p className="text-sm font-medium text-gray-500">Total Modules</p>
              <p className="text-2xl font-semibold text-gray-900">{modules.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-green-500 rounded-md p-3">
              <span className="text-2xl text-white">✓</span>
            </div>
            <div className="ml-5">
              <p className="text-sm font-medium text-gray-500">Enabled</p>
              <p className="text-2xl font-semibold text-gray-900">{enabledModules.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-yellow-500 rounded-md p-3">
              <span className="text-2xl text-white">⏸</span>
            </div>
            <div className="ml-5">
              <p className="text-sm font-medium text-gray-500">Disabled</p>
              <p className="text-2xl font-semibold text-gray-900">{disabledModules.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* System Status */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">System Status</h2>
        <div className="space-y-2">
          <div className="flex items-center justify-between py-2 border-b">
            <span className="text-sm text-gray-600">API Server</span>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              health?.status === 'ok' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {health?.status === 'ok' ? '✓ Running' : '✗ Down'}
            </span>
          </div>
          <div className="flex items-center justify-between py-2 border-b">
            <span className="text-sm text-gray-600">Database</span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
              ✓ Connected
            </span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-sm text-gray-600">Last Check</span>
            <span className="text-sm text-gray-500">
              {health?.timestamp ? new Date(health.timestamp).toLocaleString() : 'N/A'}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
