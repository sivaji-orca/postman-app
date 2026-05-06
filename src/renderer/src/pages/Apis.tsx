import { useEffect, useState } from 'react'
import { Code2, Plus, Trash2, Loader2, X } from 'lucide-react'
import clsx from 'clsx'
import type { WorkspaceCtx } from '../App'
import type { PMApi } from '../env.d'

export default function Apis({ workspace }: { workspace: WorkspaceCtx }): JSX.Element {
  const [apis,     setApis]     = useState<PMApi[]>([])
  const [selected, setSelected] = useState<PMApi | null>(null)
  const [loading,  setLoading]  = useState(true)
  const [showNew,  setShowNew]  = useState(false)
  const [form,     setForm]     = useState({ name: '', summary: '', description: '' })
  const [creating, setCreating] = useState(false)

  useEffect(() => { load() }, [workspace.id])

  const load = async (): Promise<void> => {
    setLoading(true)
    const res = await window.api.postman.apis(workspace.id)
    if (res.success && res.apis) setApis(res.apis)
    setLoading(false)
  }

  const create = async (): Promise<void> => {
    if (!form.name.trim()) return
    setCreating(true)
    await window.api.postman.createApi({ api: form }, workspace.id)
    setShowNew(false); setForm({ name: '', summary: '', description: '' }); await load()
    setCreating(false)
  }

  const deleteApi = async (api: PMApi): Promise<void> => {
    if (!confirm(`Delete "${api.name}"?`)) return
    await window.api.postman.deleteApi(api.id)
    if (selected?.id === api.id) setSelected(null)
    await load()
  }

  return (
    <div className="h-full flex overflow-hidden animate-fade-in">
      {/* List */}
      <div className="w-72 flex flex-col border-r border-pm-border bg-pm-sidebar">
        <div className="flex items-center justify-between px-4 py-3 border-b border-pm-border">
          <h2 className="text-sm font-semibold text-pm-white">APIs</h2>
          <button onClick={() => setShowNew(true)} className="no-drag text-pm-text hover:text-pm-orange transition-colors"><Plus size={16} /></button>
        </div>
        {loading ? (
          <div className="flex-1 flex items-center justify-center"><Loader2 size={18} className="text-pm-muted animate-spin" /></div>
        ) : apis.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-pm-muted gap-2">
            <Code2 size={28} /><p className="text-xs">No APIs found</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto py-1">
            {apis.map((api) => (
              <button key={api.id} onClick={() => setSelected(api)}
                className={clsx('no-drag w-full text-left px-4 py-2.5 text-xs transition-colors border-l-2', selected?.id === api.id ? 'bg-pm-surface text-pm-white border-pm-orange' : 'text-pm-text hover:bg-pm-surface/50 border-transparent')}>
                <p className="font-medium truncate">{api.name}</p>
                {api.summary && <p className="text-pm-muted text-[10px] truncate mt-0.5">{api.summary}</p>}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Detail */}
      <div className="flex-1 overflow-y-auto p-6">
        {!selected ? (
          <div className="h-full flex flex-col items-center justify-center text-pm-muted gap-2">
            <Code2 size={36} /><p className="text-sm">Select an API to view details</p>
          </div>
        ) : (
          <div className="space-y-4 max-w-2xl animate-fade-in">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-base font-semibold text-pm-white">{selected.name}</h2>
                {selected.summary && <p className="text-sm text-pm-text mt-1">{selected.summary}</p>}
              </div>
              <button onClick={() => deleteApi(selected)}
                className="no-drag flex items-center gap-1 px-3 py-1.5 rounded-lg bg-pm-red/10 border border-pm-red/20 text-xs text-pm-red hover:bg-pm-red/20">
                <Trash2 size={12} /> Delete
              </button>
            </div>
            {selected.description && (
              <div className="bg-pm-surface border border-pm-border rounded-xl p-4">
                <p className="text-xs text-pm-muted font-semibold uppercase tracking-wider mb-2">Description</p>
                <p className="text-sm text-pm-text whitespace-pre-wrap">{selected.description}</p>
              </div>
            )}
            <div className="bg-pm-surface border border-pm-border rounded-xl p-4 grid grid-cols-2 gap-3">
              <div>
                <p className="text-[10px] text-pm-muted uppercase tracking-wider">ID</p>
                <p className="text-xs text-pm-white font-mono mt-1">{selected.id}</p>
              </div>
              <div>
                <p className="text-[10px] text-pm-muted uppercase tracking-wider">Created</p>
                <p className="text-xs text-pm-white mt-1">{selected.createdAt ? new Date(selected.createdAt).toLocaleDateString() : '—'}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {showNew && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-pm-panel border border-pm-border rounded-2xl p-6 w-96 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-pm-white">New API</h3>
              <button onClick={() => setShowNew(false)} className="no-drag text-pm-muted hover:text-pm-white"><X size={16} /></button>
            </div>
            {(['name','summary','description'] as const).map((field) => (
              field === 'description'
                ? <textarea key={field} value={form[field]} onChange={(e) => setForm((f) => ({ ...f, [field]: e.target.value }))} placeholder="Description (optional)" rows={3}
                    className="w-full bg-pm-bg border border-pm-border rounded-lg px-3 py-2 text-sm text-pm-white placeholder-pm-muted focus:outline-none focus:border-pm-orange/50 resize-none" />
                : <input key={field} value={form[field]} onChange={(e) => setForm((f) => ({ ...f, [field]: e.target.value }))} placeholder={field === 'name' ? 'API name *' : 'Summary (optional)'}
                    className="w-full bg-pm-bg border border-pm-border rounded-lg px-3 py-2 text-sm text-pm-white placeholder-pm-muted focus:outline-none focus:border-pm-orange/50" />
            ))}
            <button onClick={create} disabled={!form.name.trim() || creating}
              className="no-drag w-full py-2 rounded-xl bg-pm-orange text-white font-semibold text-sm hover:opacity-90 disabled:opacity-40">
              {creating ? 'Creating…' : 'Create API'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
