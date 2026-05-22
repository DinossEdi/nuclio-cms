'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Package, Settings } from 'lucide-react'
import { cn } from '../lib/utils'

const navigation = [
  { name: 'Dashboard', href: '/', icon: Home },
  { name: 'Modules', href: '/modules', icon: Package },
  { name: 'Settings', href: '/settings', icon: Settings },
]

interface SidebarProps {
  isCollapsed: boolean;
}

export default function Sidebar({ isCollapsed }: SidebarProps) {
  const pathname = usePathname()

  return (
    <aside 
      className={cn(
        "sidebar shadow-sm border-neutral-200 dark:border-neutral-800 transition-all duration-200 bg-white dark:bg-neutral-900",
        isCollapsed && "collapsed"
      )}
    >
      <div className="flex flex-col h-full justify-between">
        {/* Navigation */}
        <nav className="space-y-1">
          {navigation.map((item) => {
            const isActive = pathname === item.href
            const Icon = item.icon

            return (
              <div key={item.name} className="sidebar-nav-item">
                <Link
                  href={item.href}
                  className={cn(
                    "sidebar-nav-link text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-0 hover:bg-neutral-50 dark:hover:bg-neutral-800",
                    isActive && "active text-neutral-950 dark:text-neutral-0 bg-neutral-100 dark:bg-neutral-800"
                  )}
                  title={isCollapsed ? item.name : undefined}
                >
                  <Icon className={cn(
                    "w-5 h-5 transition-colors",
                    isActive ? "text-blue-500" : "text-neutral-400"
                  )} />
                  <span className="truncate">{item.name}</span>
                </Link>
              </div>
            )
          })}
        </nav>

        {/* Footer */}
        <div className={cn(
          "border-t border-neutral-100 dark:border-neutral-800 pt-4 flex flex-col items-center justify-center text-center",
          isCollapsed ? "px-0" : "px-4"
        )}>
          {!isCollapsed ? (
            <div className="space-y-1">
              <p className="text-[10px] font-mono text-neutral-400">
                CMS ENG: <span className="text-emerald-500">v0.02</span>
              </p>
              <p className="text-[9px] text-neutral-500 font-mono tracking-tighter">
                Brutalist Refinement
              </p>
            </div>
          ) : (
            <span className="text-xs font-semibold text-emerald-500 font-mono">0.02</span>
          )}
        </div>
      </div>
    </aside>
  )
}
