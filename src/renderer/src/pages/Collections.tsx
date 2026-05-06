import { useEffect, useState } from 'react'
import { ChevronRight, ChevronDown, Folder, FileJson, Loader2, Plus, Pencil, Trash2, Download, Upload, GitFork, X } from 'lucide-react'
import clsx from 'clsx'
import type { WorkspaceCtx } from '../App'
import type { PMCollection, PMItem } from '../env.d'

function CollectionTree({ items, depth = 0 }: { items: PMItem[]; depth?: number }): JSX.Element {
  const [open, setOpen] = useState<Record<string, boolean>>({})
  return (
    <div>
      {items.map((item, i) => {
        const hasChildren = !!item.item?.length
        const key = `${item.id ?? item.name}-${i}`
        return (
          <div key={key}>
            <div
              className={clsx('flex items-center gap-1.5 px-2 py-1 rounded cursor-pointer hover:bg-pm-surface/60 text-xs', depth > 0 && 'ml-4')}
              onClick={() => hasChildren && setOpen((o) => ({ ...o, [key]: !o[key] }))}
            >
              {hasChildren
                ? (open[key] ? <ChevronDown size={12} className="text-pm-muted" /> : <ChevronRight size={12} className="text-pm-muted" />)
                : <span className="w-3" />
              }
              {hasChildren
                ? <Folder size={13} className="text-pm-orange shrink-0" />
                : <FileJson size={13} className="text-pm-blue shrink-0" />
              }
              <span className={hasChildren ? 'text-pm-white' : 'text-pm-text'}>{item.name}</span>
              {!hasChildren && item.request && (
                <span className="ml-auto text-[9px] font-bold px-1 rounded" style={{ color: '#3FB950', background: 'rgba(63,185,80,0.1)' }}>
                  {(item.request as { method: string }).method}
                </span>
              )}
            </div>
            {hasChildren && open[key] && (
              <CollectionTree items={item.item!} depth={depth + 1} />
            )}
          </div>
        )
      })}
    </div>
  )
}

export default function Collections({ workspace }: { workspace: WorkspaceCtx }): JSX.Element {
  const [cols,         setCols]         = useState<PMCollection[]>([])
  const [selected,     setSelected]     = useState<PMCollection | null>(null)
  const [detail,       setDetail]       = useState<{ info: { name: string; description?: string }; item: PMItem[] } | null>(null)
  const [loading,      setLoading]      = useState(true)
  const [detailLoad,   setDetailLoad]   = useState(false)
  const [showNew,      setShowNew]      = useState(false)
  const [newName,      setNewName]      = useState('')
  const [newDesc,      setNewDesc]      = useState('')
  const [creating,     setCreating]     = useState(false)
  const [editingName,  setEditingName]  = useState(false)
  const [editName,     setEditName]     = useState('')
  const [error,        setError]        = useState('')

  useEffect(() => { load() }, [workspace.id])

  const load = async (): Promise<void> => {
    setLoading(true)
    const res = await window.api.postman.collections(workspace.id)
    if (res.success && res.collections) setCols(res.collections)
    setLoading(false)
  }

  const selectCollection = async (col: PMCollection): Promise<void> => {
    setSelected(col); setDetail(null); setDetailLoad(true)
    const res = await window.api.postman.collection(col.uid)
    if (res.success && res.collection) setDetail(res.collection as { info: { name: string; description?: string }; item: PMItem[] })
    setDetailLoad(false)
  }

  const create = async (): Promise<void> => {
    if (!newName.trim()) return
    setCreating(true)
    const body = { collection: { info: { name: newName.trim(), description: newDesc, schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json' }, item: [] } }
    const res = await window.api.postman.createCollection(body, workspace.id)
    if (res.success) { await load(); setShowNew(false); setNewName(''); setNewDesc('') }
    else setError(res.error ?? 'Failed to create')
    setCreating(false)
  }

  const deleteCol = async (): Promise<void> => {
    if (!selected || !confirm(`Delete "${selected.name}"?`)) return
    await window.api.postman.deleteCollection(selected.uid)
    setSelected(null); setDetail(null); await load()
  }

  const saveEditName = async (): Promise<void> => {
    if (!selected || !detail) return
    const body = { collection: { info: { ...detail.info, name: editName }, item: detail.item } }
    await window.api.postman.updateCollection(selected.uid, body)
    setEditingName(false)
    await load()
  }

  const exportCol = async (): Promise<void> => {
    if (!detail) return
    const res = await window.api.sync.pickSaveFile(`${detail.info.name}.postman_collection.json`)
    if (res.canceled || !res.path) return
    await window.api.sync.writeFile(res.path, JSON.stringify({ info: detail.info, item: detail.item }, null, 2))
  }

  const importCol = async (): Promise<void> => {
    if (!selected) return
    const res = await window.api.sync.pickOpenFile()
    if (res.canceled || !res.path) return
    const fileRes = await window.api.sync.readFile(res.path)
    if (!fileRes.success || !fileRes.content) return
    await window.api.postman.updateCollection(selected.uid, JSON.parse(fileRes.content))
    selectCollection(selected)
  }

  const forkCol = async (): Promise<void> => {
    if (!selected) return
    const label = prompt('Fork label:')
    if (!label) return
    await window.api.postman.forkCollection(selected.uid, label, workspace.id)
    await load()
  }

  return (
    <div className="h-full flex overflow-hidden animate-fade-in">
      {/* Left list */}
      <div className="w-64 flex flex-col border-r border-pm-border bg-pm-sidebar">
        <div className="flex items-center justify-between px-4 py-3 border-b border-pm-border">
          <h2 className="text-sm font-semibold text-pm-white">Collections</h2>
          <button onClick={() => setShowNew(true)} className="no-drag text-pm-text hover:text-pm-orange transition-colors"><Plus size={16} /></button>
        </div>
        {loading ? (
          <div className="flex-1 flex items-center justify-center"><Loader2 size={18} className="text-pm-muted animate-spin" /></div>
        ) : (
          <div className="flex-1 overflow-y-auto py-1">
            {cols.map((col) => (
              <button
                key={col.uid}
                onClick={() => selectCollection(col)}
                className={clsx('no-drag w-full text-left px-4 py-2.5 text-xs transition-colors', selected?.uid === col.uid ? 'bg-pm-surface text-pm-white border-l-2 border-pm-orange' : 'text-pm-text hover:bg-pm-surface/50 border-l-2 border-transparent')}
              >
                <p className="font-medium truncate">{col.name}</p>
                <p className="text-pm-muted text-[10px]">{col.updatedAt ? new Date(col.updatedAt).toLocaleDateString() : ''}</p>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Detail */}
      <div className="flex-1 overflow-y-auto p-5">
        {!selected && (
          <div className="h-full flex flex-col items-center justify-center text-pm-muted gap-2">
            <FileJson size={32} /><p className="text-sm">Select a collection</p>
          </div>
        )}
        {selected && detailLoad && (
          <div className="flex items-center justify-center h-40"><Loader2 size={20} className="text-pm-muted animate-spin" /></div>
        )}
        {selected && detail && !detailLoad && (
          <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {editingName ? (
                  <input autoFocus value={editName} onChange={(e) => setEditName(e.target.value)}
                    onBlur={saveEditName} onKeyDown={(e) => e.key === 'Enter' && saveEditName()}
                    className="bg-pm-bg border border-pm-orange/40 rounded px-2 py-1 text-sm text-pm-white focus:outline-none"
                  />
                ) : (
                  <h2 className="text-base font-semibold text-pm-white">{detail.info.name}</h2>
                )}
                <button onClick={() => { setEditingName(true); setEditName(detail.info.name) }} className="no-drag text-pm-muted hover:text-pm-orange"><Pencil size={13} /></button>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={exportCol} className="no-drag flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-pm-surface border border-pm-border text-xs text-pm-text hover:text-pm-white transition-colors"><Download size={12} /> Export</button>
                <button onClick={importCol} className="no-drag flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-pm-surface border border-pm-border text-xs text-pm-text hover:text-pm-white transition-colors"><Upload size={12} /> Import</button>
                <button onClick={forkCol}   className="no-drag flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-pm-surface border border-pm-border text-xs text-pm-text hover:text-pm-white transition-colors"><GitFork size={12} /> Fork</button>
                <button onClick={deleteCol} className="no-drag flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-pm-red/10 border border-pm-red/20 text-xs text-pm-red hover:bg-pm-red/20 transition-colors"><Trash2 size={12} /> Delete</button>
              </div>
            </div>
            {detail.info.description && <p className="text-xs text-pm-text">{detail.info.description}</p>}
            {/* Tree */}
            <div className="bg-pm-surface border border-pm-border rounded-xl overflow-hidden">
              <div className="px-4 py-2.5 border-b border-pm-border">
                <p className="text-xs font-semibold text-pm-muted uppercase tracking-wider">Requests & Folders</p>
              </div>
              <div className="p-2 max-h-96 overflow-y-auto">
                {detail.item.length === 0
                  ? <p className="text-xs text-pm-muted px-4 py-4">No items</p>
                  : <CollectionTree items={detail.item} />
                }
              </div>
            </div>
          </div>
        )}
      </div>

      {/* New collection modal */}
      {showNew && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-pm-panel border border-pm-border rounded-2xl p-6 w-96 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-pm-white">New Collection</h3>
              <button onClick={() => setShowNew(false)} className="no-drag text-pm-muted hover:text-pm-white"><X size={16} /></button>
            </div>
            <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Collection name"
              className="w-full bg-pm-bg border border-pm-border rounded-lg px-3 py-2 text-sm text-pm-white placeholder-pm-muted focus:outline-none focus:border-pm-orange/50" />
            <textarea value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Description (optional)" rows={2}
              className="w-full bg-pm-bg border border-pm-border rounded-lg px-3 py-2 text-sm text-pm-white placeholder-pm-muted focus:outline-none focus:border-pm-orange/50 resize-none" />
            {error && <p className="text-xs text-pm-red">{error}</p>}
            <button onClick={create} disabled={!newName.trim() || creating}
              className="no-drag w-full py-2 rounded-xl bg-pm-orange text-white font-semibold text-sm hover:opacity-90 disabled:opacity-40">
              {creating ? 'Creating…' : 'Create Collection'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
