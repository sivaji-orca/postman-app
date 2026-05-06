import { useEffect, useState } from 'react'
import { FolderOpen, Globe, Code2, Activity, Server, RefreshCw, ArrowLeftRight, Loader2 } from 'lucide-react'
import type { WorkspaceCtx } from '../App'

interface Summary {
  collections:  number
  environments: number
  apis:         number
  monitors:     number
  mocks:        number
  lastSync:     string
}

interface Card { label: string; icon: React.ElementType; count: number | '-'; accent: string }

export default function Dashboard({ workspace }: { workspace: WorkspaceCtx }): JSX.Element {
  const [summary, setSummary]   = useState<Summary | null>(null)
  const [loading, setLoading]   = useState(true)
  const [lastSync, setLastSync] = useState<string>('')

  useEffect(() => { load() }, [workspace.id])

  const load = async (): Promise<void> => {
    setLoading(true)
    const [cols, envs, apis, mons, mocks] = await Promise.allSettled([
      window.api.postman.collections(workspace.id),
      window.api.postman.environments(workspace.id),
      window.api.postman.apis(workspace.id),
      window.api.postman.monitors(workspace.id),
      window.api.postman.mocks(workspace.id)
    ])
    const now = new Date().toLocaleTimeString()
    setSummary({
      collections:  cols.status === 'fulfilled' && cols.value.collections  ? cols.value.collections.length  : 0,
      environments: envs.status === 'fulfilled' && envs.value.environments ? envs.value.environments.length : 0,
      apis:         apis.status === 'fulfilled' && apis.value.apis         ? apis.value.apis.length         : 0,
      monitors:     mons.status === 'fulfilled' && mons.value.monitors     ? mons.value.monitors.length     : 0,
      mocks:        mocks.status === 'fulfilled' && mocks.value.mocks      ? mocks.value.mocks.length       : 0,
      lastSync:     now
    })
    setLastSync(now)
    setLoading(false)
  }

  const cards: Card[] = [
    { label: 'Collections',  icon: FolderOpen, count: summary?.collections  ?? '-', accent: '#FF6C37' },
    { label: 'Environments', icon: Globe,       count: summary?.environments ?? '-', accent: '#58A6FF' },
    { label: 'APIs',         icon: Code2,       count: summary?.apis         ?? '-', accent: '#3FB950' },
    { label: 'Monitors',     icon: Activity,    count: summary?.monitors     ?? '-', accent: '#D29922' },
    { label: 'Mocks',        icon: Server,      count: summary?.mocks        ?? '-', accent: '#BC8CFF' }
  ]

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-pm-white">{workspace.name}</h1>
          <p className="text-xs text-pm-text mt-0.5">
            {lastSync ? `Last synced at ${lastSync}` : 'Loading workspace data…'}
          </p>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="no-drag flex items-center gap-2 px-3 py-1.5 rounded-lg bg-pm-surface border border-pm-border text-xs text-pm-text hover:text-pm-white transition-colors disabled:opacity-50"
        >
          {loading ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />}
          Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-5 gap-3">
        {cards.map(({ label, icon: Icon, count, accent }) => (
          <div key={label} className="bg-pm-surface border border-pm-border rounded-xl p-4 flex flex-col gap-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${accent}15`, border: `1px solid ${accent}30` }}>
              <Icon size={15} style={{ color: accent }} />
            </div>
            <div>
              <p className="text-2xl font-bold text-pm-white">{loading ? '—' : count}</p>
              <p className="text-[11px] text-pm-text">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="bg-pm-surface border border-pm-border rounded-xl p-5">
        <h2 className="text-xs font-semibold text-pm-white mb-4 uppercase tracking-wider">Quick Actions</h2>
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: ArrowLeftRight, label: 'Sync all',        href: '/sync'        },
            { icon: Activity,       label: 'Run monitor',     href: '/monitors'    },
            { icon: FolderOpen,     label: 'Import collection',href: '/collections' }
          ].map(({ icon: Icon, label, href }) => (
            <a key={href} href={`#${href}`}
              className="flex items-center gap-2.5 px-4 py-3 rounded-lg bg-pm-panel border border-pm-border text-sm text-pm-text hover:text-pm-white hover:border-pm-orange/30 transition-colors"
            >
              <Icon size={15} className="text-pm-orange" /> {label}
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
