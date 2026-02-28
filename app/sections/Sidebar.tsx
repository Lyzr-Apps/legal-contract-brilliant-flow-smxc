'use client'

import { FiHome, FiFilePlus, FiClock, FiChevronLeft, FiChevronRight, FiFileText } from 'react-icons/fi'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface SidebarProps {
  currentScreen: string
  onNavigate: (screen: string) => void
  collapsed: boolean
  onToggleCollapse: () => void
}

export default function Sidebar({ currentScreen, onNavigate, collapsed, onToggleCollapse }: SidebarProps) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: FiHome },
    { id: 'review', label: 'New Review', icon: FiFilePlus },
    { id: 'history', label: 'History', icon: FiClock },
  ]

  return (
    <div className={cn("h-screen border-r border-border/40 bg-card flex flex-col transition-all duration-300", collapsed ? "w-16" : "w-64")}>
      <div className="p-4 border-b border-border/40 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
          <FiFileText className="w-4 h-4 text-primary-foreground" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <h1 className="font-serif text-sm font-semibold tracking-wide text-foreground truncate">Legal Contract</h1>
            <p className="text-xs text-muted-foreground tracking-wide">Assistant</p>
          </div>
        )}
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = currentScreen === item.id
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {!collapsed && <span className="tracking-wide">{item.label}</span>}
            </button>
          )
        })}
      </nav>

      <div className="p-3 border-t border-border/40">
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleCollapse}
          className="w-full flex items-center justify-center"
        >
          {collapsed ? <FiChevronRight className="w-4 h-4" /> : <FiChevronLeft className="w-4 h-4" />}
        </Button>
      </div>
    </div>
  )
}
