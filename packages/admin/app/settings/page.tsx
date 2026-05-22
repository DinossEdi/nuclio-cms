'use client'

import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardBody, CardFooter } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { Toggle } from '../../components/ui/Toggle'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import { Settings, Shield, Sliders, Database, Save, RotateCcw, HelpCircle } from 'lucide-react'

export default function SettingsPage() {
  const [siteTitle, setSiteTitle] = useState('Nucleo Site')
  const [adminEmail, setAdminEmail] = useState('admin@nucleocms.dev')
  const [cacheLifetime, setCacheLifetime] = useState('3600')
  const [apiEndpoint, setApiEndpoint] = useState('http://localhost:3001')
  const [debugMode, setDebugMode] = useState(true)
  const [compactMode, setCompactMode] = useState(false)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setSuccess(false)
    
    // Simulate API saving
    setTimeout(() => {
      setSaving(false)
      setSuccess(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      setTimeout(() => setSuccess(false), 5000)
    }, 1000)
  }

  const handleReset = () => {
    if (confirm('Are you sure you want to revert settings?')) {
      setSiteTitle('Nucleo Site')
      setAdminEmail('admin@nucleocms.dev')
      setCacheLifetime('3600')
      setApiEndpoint('http://localhost:3001')
      setDebugMode(true)
      setCompactMode(false)
    }
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Title */}
      <div>
        <h1 className="heading-3 text-neutral-900 dark:text-neutral-0">Settings</h1>
        <p className="body-small text-neutral-500 dark:text-neutral-450 mt-1">
          Configure site metadata, Fastify backend API endpoints, database sync timings, and developer debug levels.
        </p>
      </div>

      {/* Alert toast */}
      {success && (
        <Alert variant="success" className="animate-slide-up">
          <p className="font-semibold">Settings Saved</p>
          <p className="text-xs mt-0.5">CMS parameters successfully synced and database cache updated.</p>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: General Meta */}
        <Card className="p-6">
          <CardHeader className="mb-6 pb-3 border-b border-neutral-100 dark:border-neutral-800">
            <div className="flex items-center gap-2">
              <Sliders className="w-5 h-5 text-neutral-450" />
              <CardTitle className="text-base">CMS Core Configuration</CardTitle>
            </div>
            <Badge variant="neutral" className="font-mono text-[9px]">
              GENERAL_META
            </Badge>
          </CardHeader>
          <CardBody className="space-y-5">
            {/* Site Title */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 label select-none">
                Site Title
              </label>
              <Input
                type="text"
                value={siteTitle}
                onChange={(e) => setSiteTitle(e.target.value)}
                placeholder="e.g. My Nucleo CMS Portal"
                required
              />
              <p className="text-[11px] text-neutral-400">
                The public name of your site visible in administrative mailers and dashboard headers.
              </p>
            </div>

            {/* Admin Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 label select-none">
                Admin Email Address
              </label>
              <Input
                type="email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="e.g. owner@domain.com"
                required
              />
              <p className="text-[11px] text-neutral-400">
                Used for critical automated system notifications and recovery triggers.
              </p>
            </div>
          </CardBody>
        </Card>

        {/* Section 2: Engine Cache and API */}
        <Card className="p-6">
          <CardHeader className="mb-6 pb-3 border-b border-neutral-100 dark:border-neutral-800">
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-neutral-450" />
              <CardTitle className="text-base">API & Loader Settings</CardTitle>
            </div>
            <Badge variant="neutral" className="font-mono text-[9px]">
              DATA_SYNC
            </Badge>
          </CardHeader>
          <CardBody className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* API Port URL */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 label select-none">
                  Fastify Endpoint URL
                </label>
                <Input
                  type="url"
                  value={apiEndpoint}
                  onChange={(e) => setApiEndpoint(e.target.value)}
                  placeholder="e.g. http://localhost:3001"
                  required
                />
                <p className="text-[11px] text-neutral-400">
                  Target route scope resolved by Next.js Admin transpile fetch loops.
                </p>
              </div>

              {/* Cache lifetime */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 label select-none">
                  Cache Lifetime (Seconds)
                </label>
                <Input
                  type="number"
                  value={cacheLifetime}
                  onChange={(e) => setCacheLifetime(e.target.value)}
                  placeholder="3600"
                  required
                  className="font-mono"
                />
                <p className="text-[11px] text-neutral-400">
                  Time in seconds database query states are kept inside server memory.
                </p>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Section 3: Preferences / Developer switches */}
        <Card className="p-6">
          <CardHeader className="mb-6 pb-3 border-b border-neutral-100 dark:border-neutral-800">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-neutral-450" />
              <CardTitle className="text-base">Developer Preferences</CardTitle>
            </div>
            <Badge variant="neutral" className="font-mono text-[9px]">
              DEV_LEVEL
            </Badge>
          </CardHeader>
          <CardBody className="space-y-5">
            {/* Debug Mode Switch */}
            <div className="flex items-start justify-between py-3 border-b border-neutral-100 dark:border-neutral-800">
              <div className="flex-1 pr-6">
                <h4 className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                  Developer Debug Level (verbose)
                </h4>
                <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                  Log fastify route loading and detailed SQL migration statements into the admin console log widget.
                </p>
              </div>
              <Toggle
                checked={debugMode}
                onChange={(e) => setDebugMode(e.target.checked)}
              />
            </div>

            {/* Compact UI Switch */}
            <div className="flex items-start justify-between py-3">
              <div className="flex-1 pr-6">
                <h4 className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                  Enable Compact Layout Interface
                </h4>
                <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                  Reduce paddings and list spaces to increase data density for technical auditing interfaces.
                </p>
              </div>
              <Toggle
                checked={compactMode}
                onChange={(e) => setCompactMode(e.target.checked)}
              />
            </div>
          </CardBody>
        </Card>

        {/* Save and cancel actions */}
        <div className="flex justify-end gap-4 bg-white dark:bg-neutral-900 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 transition-colors duration-200 shadow-sm">
          <Button
            type="button"
            onClick={handleReset}
            variant="secondary"
            className="px-5 font-semibold text-xs py-2.5"
            disabled={saving}
          >
            <RotateCcw className="w-3.5 h-3.5 mr-1" />
            Reset Config
          </Button>

          <Button
            type="submit"
            variant="primary"
            className="px-6 font-semibold text-xs py-2.5"
            disabled={saving}
          >
            <Save className="w-3.5 h-3.5 mr-1" />
            {saving ? 'Syncing...' : 'Save Config'}
          </Button>
        </div>
      </form>
    </div>
  )
}
