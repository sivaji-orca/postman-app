import { useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, FolderOpen, Globe, Code2,
  Activity, Server, RefreshCw, Settings, Send, ArrowLeftRight
} from 'lucide-react'
import clsx from 'clsx'
import type { WorkspaceCtx } from '../../App'

const NAV = [
  { path: '/dashboard',    icon: LayoutDashboard, label: 'Dashboard'    },
  { path: '/collections',  icon: FolderOpen,      label: 'Collections'  },
  { path: '/environments', icon: Globe,            label: 'Environments' },
  { path: '/apis',         icon: Code2,            label: 'APIs'         },
  { path: '/monitors',     icon: Activity,         label: 'Monitors'     },
  { path: '/mocks',        icon: Server,           label: 'Mocks'        },
  { path: '/sync',         icon: ArrowLeftRight,   label: 'Sync'         }
]

export default function Sidebar({ workspace }: { workspace: WorkspaceCtx }): JSX.Element {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  return (
    <aside className="w-52 flex flex-col bg-pm-sidebar border-r border-pm-border shrink-0">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-4 py-3.5 border-b border-pm-border">
        <div className="w-7 h-7 rounded-lg bg-pm-orange/15 border border-pm-orange/25 flex items-center justify-center shrink-0">
          <Send size={13} className="text-pm-orange" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-pm-white truncate">Postman Manager</p>
          <p className="text-[10px] text-pm-muted truncate">{workspace.name || 'No workspace'}</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto pt-2 pb-2 px-2 space-y-0.5">
        {NAV.map(({ path, icon: Icon, label }) => {
          const active = pathname === path || pathname.startsWith(path + '/')
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={clsx(
                'no-drag flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-xs transition-colors',
                active
                  ? 'bg-pm-surface text-pm-white border border-pm-border'
                  : 'text-pm-text hover:bg-pm-surface/60 hover:text-pm-white'
              )}
            >
              <Icon size={14} className={active ? 'text-pm-orange' : ''} />
              {label}
            </button>
          )
        })}
      </nav>

      {/* Bottom */}
      <div className="border-t border-pm-border px-2 py-2">
        <button
          onClick={() => navigate('/settings')}
          className={clsx(
            'no-drag flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-xs transition-colors',
            pathname === '/settings'
              ? 'bg-pm-surface text-pm-white border border-pm-border'
              : 'text-pm-text hover:bg-pm-surface/60 hover:text-pm-white'
          )}
        >
          <Settings size={14} /> Settings
        </button>
      </div>
    </aside>
  )
}
