import { useEffect, useState } from 'react'
import { Server, Plus, Trash2, Loader2, Copy, Globe, EyeOff, X } from 'lucide-react'
import clsx from 'clsx'
import type { WorkspaceCtx } from '../App'
import type { PMMock } from '../env.d'

export default function Mocks({ workspace }: { workspace: WorkspaceCtx }): JSX.Element {
  const [mocks,    setMocks]    = useState<PMMock[]>([])
  const [loading,  setLoading]  = useState(true)
  const [toggling, setToggling] = useState<string | null>(null)
  const [copied,   setCopied]   = useState<string | null>(null)
  const [showNew,  setShowNew]  = useState(false)
  const [form,     setForm]     = useState({ name: '', collectionUid: '' })
  const [creating, setCreating] = useState(false)

  useEffect(() => { load() }, [workspace.id])

  const load = async (): Promise<void> => {
    setLoading(true)
    const res = await window.api.postman.mocks(workspace.id)
    if (res.success && res.mocks) setMocks(res.mocks)
    setLoading(false)
  }

  const copy = (url: string, id: string): void => {
    navigator.clipboard.writeText(url)
    setCopied(id)
    setTimeout(() => setCopied(null), 1500)
  }

  const toggle = async (mock: PMMock): Promise<void> => {
    setToggling(mock.uid)
    if (mock.isPublic) {
      await window.api.postman.unpublishMock(mock.uid)
    } else {
      await window.api.postman.publishMock(mock.uid)
    }
    await load(); setToggling(null)
  }

  const del = async (mock: PMMock): Promise<void> => {
    if (!confirm(`Delete mock "${mock.name}"?`)) return
    await window.api.postman.deleteMock(mock.uid)
    await load()
  }

  const create = async (): Promise<void> => {
    if (!form.name.trim()) return
    setCreating(true)
    const body = { mock: { name: form.name, collection: { id: form.collectionUid } } }
    await window.api.postman.createMock(body, workspace.id)
    setShowNew(false); setForm({ name: '', collectionUid: '' }); await load()
    setCreating(false)
  }

  return (
    <div className="h-full overflow-y-auto p-6 animate-fade-in space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-pm-white">Mock Servers</h2>
        <button onClick={() => setShowNew(true)}
          className="no-drag flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-pm-surface border border-pm-border text-xs text-pm-text hover:text-pm-white">
          <Plus size={13} /> New Mock
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 size={24} className="text-pm-muted animate-spin" /></div>
      ) : mocks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-pm-muted gap-2">
          <Server size={36} /><p className="text-sm">No mock servers in this workspace</p>
        </div>
      ) : (
        <div className="space-y-3">
          {mocks.map((mock) => (
            <div key={mock.uid} className="bg-pm-surface border border-pm-border rounded-xl p-4 flex items-center gap-3">
              <div className={clsx('w-2 h-2 rounded-full shrink-0', mock.isPublic ? 'bg-pm-green' : 'bg-pm-muted')} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-pm-white">{mock.name}</p>
                <p className="text-[10px] text-pm-muted font-mono truncate mt-0.5">{mock.mockUrl}</p>
              </div>
              <span className={clsx('text-[10px] font-semibold px-2 py-0.5 rounded-full', mock.isPublic ? 'bg-pm-green/10 text-pm-green' : 'bg-pm-muted/20 text-pm-muted')}>
                {mock.isPublic ? 'Published' : 'Unpublished'}
              </span>
              <button onClick={() => copy(mock.mockUrl, mock.uid)}
                className="no-drag w-8 h-8 flex items-center justify-center rounded-lg hover:bg-pm-surface text-pm-muted hover:text-pm-white transition-colors">
                {copied === mock.uid ? <span className="text-[10px] text-pm-green">Copied</span> : <Copy size={13} />}
              </button>
              <button onClick={() => toggle(mock)} disabled={toggling === mock.uid}
                className="no-drag w-8 h-8 flex items-center justify-center rounded-lg hover:bg-pm-surface text-pm-muted hover:text-pm-orange transition-colors">
                {toggling === mock.uid ? <Loader2 size={13} className="animate-spin" /> : mock.isPublic ? <EyeOff size={13} /> : <Globe size={13} />}
              </button>
              <button onClick={() => del(mock)}
                className="no-drag w-8 h-8 flex items-center justify-center rounded-lg hover:bg-pm-red/20 text-pm-muted hover:text-pm-red transition-colors">
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      )}

      {showNew && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-pm-panel border border-pm-border rounded-2xl p-6 w-96 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-pm-white">New Mock Server</h3>
              <button onClick={() => setShowNew(false)} className="no-drag text-pm-muted hover:text-pm-white"><X size={16} /></button>
            </div>
            <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Mock name *"
              className="w-full bg-pm-bg border border-pm-border rounded-lg px-3 py-2 text-sm text-pm-white placeholder-pm-muted focus:outline-none focus:border-pm-orange/50" />
            <input value={form.collectionUid} onChange={(e) => setForm((f) => ({ ...f, collectionUid: e.target.value }))} placeholder="Collection UID"
              className="w-full bg-pm-bg border border-pm-border rounded-lg px-3 py-2 text-sm text-pm-white placeholder-pm-muted focus:outline-none focus:border-pm-orange/50" />
            <button onClick={create} disabled={!form.name.trim() || creating}
              className="no-drag w-full py-2 rounded-xl bg-pm-orange text-white font-semibold text-sm hover:opacity-90 disabled:opacity-40">
              {creating ? 'Creating…' : 'Create Mock'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
