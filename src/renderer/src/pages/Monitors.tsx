import { useEffect, useState } from 'react'
import { Activity, Play, Plus, Trash2, Loader2, CheckCircle2, XCircle, X } from 'lucide-react'
import clsx from 'clsx'
import type { WorkspaceCtx } from '../App'
import type { PMMonitor, PMMonitorRunResult } from '../env.d'

export default function Monitors({ workspace }: { workspace: WorkspaceCtx }): JSX.Element {
  const [monitors, setMonitors] = useState<PMMonitor[]>([])
  const [loading,  setLoading]  = useState(true)
  const [running,  setRunning]  = useState<string | null>(null)
  const [result,   setResult]   = useState<{ id: string; run: PMMonitorRunResult } | null>(null)
  const [showNew,  setShowNew]  = useState(false)
  const [form,     setForm]     = useState({ name: '', collectionUid: '', schedule: '0 */6 * * *' })
  const [creating, setCreating] = useState(false)

  useEffect(() => { load() }, [workspace.id])

  const load = async (): Promise<void> => {
    setLoading(true)
    const res = await window.api.postman.monitors(workspace.id)
    if (res.success && res.monitors) setMonitors(res.monitors)
    setLoading(false)
  }

  const run = async (id: string): Promise<void> => {
    setRunning(id)
    const res = await window.api.postman.runMonitor(id)
    if (res.success && res.run) setResult({ id, run: res.run })
    setRunning(null)
  }

  const del = async (id: string, name: string): Promise<void> => {
    if (!confirm(`Delete monitor "${name}"?`)) return
    await window.api.postman.deleteMonitor(id)
    if (result?.id === id) setResult(null)
    await load()
  }

  const create = async (): Promise<void> => {
    if (!form.name.trim()) return
    setCreating(true)
    const body = { monitor: { name: form.name, collection: { id: form.collectionUid }, schedule: { cron: form.schedule } } }
    await window.api.postman.createMonitor(body, workspace.id)
    setShowNew(false); setForm({ name: '', collectionUid: '', schedule: '0 */6 * * *' }); await load()
    setCreating(false)
  }

  return (
    <div className="h-full overflow-y-auto p-6 animate-fade-in space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-pm-white">Monitors</h2>
        <button onClick={() => setShowNew(true)}
          className="no-drag flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-pm-surface border border-pm-border text-xs text-pm-text hover:text-pm-white">
          <Plus size={13} /> New Monitor
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 size={24} className="text-pm-muted animate-spin" /></div>
      ) : monitors.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-pm-muted gap-2">
          <Activity size={36} /><p className="text-sm">No monitors found in this workspace</p>
        </div>
      ) : (
        <div className="space-y-3">
          {monitors.map((m) => {
            const lastRun  = m.lastRun
            const pass     = lastRun?.status === 'passed'
            const myResult = result?.id === m.uid ? result.run : null
            return (
              <div key={m.uid} className="bg-pm-surface border border-pm-border rounded-xl p-4">
                <div className="flex items-center gap-3">
                  <div className={clsx('w-2 h-2 rounded-full shrink-0', !lastRun ? 'bg-pm-muted' : pass ? 'bg-pm-green' : 'bg-pm-red')} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-pm-white">{m.name}</p>
                    <p className="text-[10px] text-pm-muted mt-0.5">
                      {lastRun ? `Last run ${new Date(lastRun.finishedAt).toLocaleString()} · ${lastRun.status}` : 'Never run'}
                      {m.schedule?.nextRun && ` · Next: ${new Date(m.schedule.nextRun).toLocaleString()}`}
                    </p>
                  </div>
                  <button onClick={() => run(m.uid)} disabled={running === m.uid}
                    className="no-drag flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-pm-orange/10 border border-pm-orange/20 text-xs text-pm-orange hover:bg-pm-orange/20 disabled:opacity-50 transition-colors">
                    {running === m.uid ? <Loader2 size={12} className="animate-spin" /> : <Play size={12} />} Run
                  </button>
                  <button onClick={() => del(m.uid, m.name)}
                    className="no-drag w-8 h-8 flex items-center justify-center rounded-lg hover:bg-pm-red/20 text-pm-muted hover:text-pm-red transition-colors">
                    <Trash2 size={13} />
                  </button>
                </div>
                {myResult && (
                  <div className="mt-3 p-3 bg-pm-panel rounded-lg border border-pm-border text-xs space-y-1">
                    <p className="text-pm-muted font-semibold uppercase tracking-wider text-[10px]">Last Run Result</p>
                    <div className="flex gap-4">
                      <span className="flex items-center gap-1"><CheckCircle2 size={12} className="text-pm-green" /> {myResult.stats?.requests?.total ?? 0} requests</span>
                      <span className="flex items-center gap-1"><XCircle size={12} className="text-pm-red" /> {myResult.stats?.requests?.failed ?? 0} failed</span>
                      <span className="flex items-center gap-1"><CheckCircle2 size={12} className="text-pm-green" /> {myResult.stats?.assertions?.total ?? 0} assertions</span>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {showNew && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-pm-panel border border-pm-border rounded-2xl p-6 w-96 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-pm-white">New Monitor</h3>
              <button onClick={() => setShowNew(false)} className="no-drag text-pm-muted hover:text-pm-white"><X size={16} /></button>
            </div>
            <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Monitor name *"
              className="w-full bg-pm-bg border border-pm-border rounded-lg px-3 py-2 text-sm text-pm-white placeholder-pm-muted focus:outline-none focus:border-pm-orange/50" />
            <input value={form.collectionUid} onChange={(e) => setForm((f) => ({ ...f, collectionUid: e.target.value }))} placeholder="Collection UID"
              className="w-full bg-pm-bg border border-pm-border rounded-lg px-3 py-2 text-sm text-pm-white placeholder-pm-muted focus:outline-none focus:border-pm-orange/50" />
            <div>
              <label className="text-[10px] text-pm-muted uppercase tracking-wider block mb-1">Cron schedule</label>
              <input value={form.schedule} onChange={(e) => setForm((f) => ({ ...f, schedule: e.target.value }))}
                className="w-full bg-pm-bg border border-pm-border rounded-lg px-3 py-2 text-sm text-pm-white font-mono focus:outline-none focus:border-pm-orange/50" />
            </div>
            <button onClick={create} disabled={!form.name.trim() || creating}
              className="no-drag w-full py-2 rounded-xl bg-pm-orange text-white font-semibold text-sm hover:opacity-90 disabled:opacity-40">
              {creating ? 'Creating…' : 'Create Monitor'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
