'use client'

import { useState, useEffect } from 'react'
import { Sun, Moon, Menu, ChevronDown, LogOut, User, Shield } from 'lucide-react'
import { Badge } from './ui/Badge'

interface HeaderProps {
  onToggleSidebar: () => void;
  isSidebarCollapsed: boolean;
}

export default function Header({ onToggleSidebar, isSidebarCollapsed }: HeaderProps) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)

  // Initialize theme from localStorage or system preference
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    
    const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light')
    setTheme(initialTheme)
    document.documentElement.setAttribute('data-theme', initialTheme)
  }, [])

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light'
    setTheme(nextTheme)
    localStorage.setItem('theme', nextTheme)
    document.documentElement.setAttribute('data-theme', nextTheme)
  }

  return (
    <header className="h-16 fixed top-0 left-0 right-0 bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between px-6 z-40 transition-colors duration-200">
      {/* Brand & Toggle */}
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-md transition-colors text-neutral-600 dark:text-neutral-300"
          aria-label="Toggle sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-3">
          <span className="font-display font-bold text-xl tracking-tight text-neutral-900 dark:text-neutral-0">
            NUCLEO<span className="text-blue-500 font-sans font-normal text-sm ml-1 select-none">CMS</span>
          </span>
          <Badge variant="success" className="text-[10px] py-0.5 px-2 font-mono">
            v0.02
          </Badge>
          <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-neutral-400 font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            DEV_LOCAL
          </span>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Dark Mode Switch */}
        <button
          onClick={toggleTheme}
          className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-full transition-colors text-neutral-600 dark:text-neutral-300"
          aria-label="Toggle theme"
        >
          {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
        </button>

        {/* User Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="flex items-center gap-2 p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors border border-neutral-200 dark:border-neutral-800"
          >
            <div className="w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center font-display text-xs font-semibold select-none">
              A
            </div>
            <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300 hidden sm:inline-block">
              Admin User
            </span>
            <ChevronDown className="w-4 h-4 text-neutral-500" />
          </button>

          {isUserMenuOpen && (
            <>
              {/* Overlay to close */}
              <div 
                className="fixed inset-0 z-10" 
                onClick={() => setIsUserMenuOpen(false)}
              />
              
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg shadow-lg py-1 z-20 animate-slide-down">
                <div className="px-4 py-2 border-b border-neutral-100 dark:border-neutral-800">
                  <p className="text-xs text-neutral-400 font-mono">Signed in as</p>
                  <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">admin@nucleocms.dev</p>
                </div>
                
                <button
                  onClick={() => setIsUserMenuOpen(false)}
                  className="dropdown-item"
                >
                  <User className="w-4 h-4" />
                  <span>My Profile</span>
                </button>
                <button
                  onClick={() => setIsUserMenuOpen(false)}
                  className="dropdown-item"
                >
                  <Shield className="w-4 h-4" />
                  <span>Security Settings</span>
                </button>
                
                <div className="border-t border-neutral-100 dark:border-neutral-800 my-1" />
                
                <button
                  onClick={() => setIsUserMenuOpen(false)}
                  className="dropdown-item destructive"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
