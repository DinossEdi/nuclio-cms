'use client'

import { useState } from 'react'
import Sidebar from './Sidebar'
import Header from './Header'
import { cn } from '../lib/utils'

export default function LayoutShell({ children }: { children: React.ReactNode }) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-50 transition-colors duration-200">
      {/* Fixed Header */}
      <Header 
        onToggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)} 
        isSidebarCollapsed={isSidebarCollapsed} 
      />

      <div className="flex flex-1 pt-16 overflow-hidden">
        {/* Sidebar */}
        <Sidebar isCollapsed={isSidebarCollapsed} />

        {/* Content Area */}
        <main 
          className={cn(
            "flex-1 overflow-y-auto p-8 transition-all duration-200",
            isSidebarCollapsed ? "pl-24" : "pl-[264px]"
          )}
        >
          <div className="container max-w-5xl mx-auto py-2">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
