import { useEffect, useState, useCallback } from 'react'
import {
  ArrowLeftRight, FolderPlus, RefreshCw, Upload, Download, Link, Unlink,
  Loader2, CheckCircle2, AlertCircle, MinusCircle, X
} from 'lucide-react'
import clsx from 'clsx'
import type { WorkspaceCtx } from '../App'
import type { PMCollection, SyncLink } from '../env.d'

interface LocalFile {
  name:          string
  fullPath:      string
  type:          'collection' | 'environment'
  link?:         SyncLink
  mtime?:        string
  status:        'synced' | 'modified' | 'unlinked'
}

interface MatchModalProps {
  file:        LocalFile
  collections: PMCollection[]
  onMatch:     (uid: string) => void
  onClose:     () => void
}

function MatchModal({ file, collections, onMatch, onClose }: MatchModalProps): JSX.Element {
  const [search, setSearch] = useState('')
  const filtered = collections.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()))
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-pm-panel border border-pm-border rounded-2xl p-6 w-96 space-y-4 max-h-[70vh] flex flex-col">
        <div className="flex items-center justify-between shrink-0">
          <h3 className="text-sm font-semibold text-pm-white">Match to collection</h3>
          <button onClick={onClose} className="no-drag text-pm-muted hover:text-pm-white"><X size={16} /></button>
        </div>
        <p className="text-xs text-pm-muted truncate shrink-0">{file.name}</p>
        <input autoFocus value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search collections…"
          className="w-full bg-pm-bg border border-pm-border rounded-lg px-3 py-2 text-sm text-pm-white placeholder-pm-muted focus:outline-none focus:border-pm-orange/50 shrink-0" />
        <div className="flex-1 overflow-y-auto space-y-1">
          {filtered.map((c) => (
            <button key={c.uid} onClick={() => onMatch(c.uid)}
              className="no-drag w-full text-left px-3 py-2 rounded-lg bg-pm-bg border border-pm-border hover:border-pm-orange/30 text-xs text-pm-text hover:text-pm-white transition-colors">
              {c.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Sync({ workspace }: { workspace: WorkspaceCtx }): JSX.Element {
  const [folders,     setFolders]     = useState<string[]>([])
  const [files,       setFiles]       = useState<LocalFile[]>([])
  const [collections, setCollections] = useState<PMCollection[]>([])
  const [loading,     setLoading]     = useState(false)
  const [matching,    setMatching]    = useState<LocalFile | null>(null)
  const [pushing,     setPushing]     = useState<string | null>(null)
  const [pulling,     setPulling]     = useState<string | null>(null)

  useEffect(() => {
    window.api.postman.collections(workspace.id).then((r) => {
      if (r.success && r.collections) setCollections(r.collections)
    })
    load()
  }, [workspace.id])

  const load = useCallback(async (): Promise<void> => {
    setLoading(true)
    const [foldersRaw, links] = await Promise.all([
      window.api.sync.getWatchFolders(),
      window.api.sync.getLinks()
    ])
    setFolders(foldersRaw)
    const allFiles: LocalFile[] = []
    for (const folder of foldersRaw) {
      const res = await window.api.sync.scanFolder(folder)
      if (res.success) {
        for (const f of res.files) {
          const link = links.find((l) => l.localPath === f.fullPath)
          const stat = await window.api.sync.getFileStat(f.fullPath)
          allFiles.push({
            ...f,
            link,
            mtime:  stat.mtime ?? undefined,
            status: link ? 'synced' : 'unlinked'
          })
        }
      }
    }
    setFiles(allFiles)
    setLoading(false)
  }, [])

  const addFolder = async (): Promise<void> => {
    const res = await window.api.sync.pickFolder()
    if (res.canceled || !res.path) return
    await window.api.sync.addWatchFolder(res.path)
    await load()
  }

  const removeFolder = async (path: string): Promise<void> => {
    await window.api.sync.removeWatchFolder(path)
    await load()
  }

  const push = async (file: LocalFile): Promise<void> => {
    if (!file.link) return
    setPushing(file.fullPath)
    const fileRes = await window.api.sync.readFile(file.fullPath)
    if (!fileRes.success || !fileRes.content) { setPushing(null); return }
    const json = JSON.parse(fileRes.content)
    if (file.link.type === 'collection') {
      await window.api.postman.updateCollection(file.link.collectionUid, json)
    } else {
      await window.api.postman.updateEnvironment(file.link.collectionUid, json)
    }
    setPushing(null)
  }

  const pull = async (file: LocalFile): Promise<void> => {
    if (!file.link) return
    setPulling(file.fullPath)
    let data: unknown
    if (file.link.type === 'collection') {
      const res = await window.api.postman.collection(file.link.collectionUid)
      data = res.collection
    } else {
      const res = await window.api.postman.environment(file.link.collectionUid)
      data = res.environment
    }
    if (data) await window.api.sync.writeFile(file.fullPath, JSON.stringify(data, null, 2))
    setPulling(null)
  }

  const handleMatch = async (file: LocalFile, uid: string): Promise<void> => {
    await window.api.sync.linkFile(file.fullPath, uid, file.type)
    setMatching(null)
    await load()
  }

  const unlink = async (file: LocalFile): Promise<void> => {
    await window.api.sync.unlinkFile(file.fullPath)
    await load()
  }

  const statusIcon = (s: LocalFile['status']): JSX.Element => {
    if (s === 'synced')   return <CheckCircle2 size={13} className="text-pm-green" />
    if (s === 'modified') return <AlertCircle  size={13} className="text-pm-yellow" />
    return <MinusCircle size={13} className="text-pm-muted" />
  }

  return (
    <div className="h-full flex flex-col overflow-hidden animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-pm-border shrink-0">
        <div className="flex items-center gap-2">
          <ArrowLeftRight size={16} className="text-pm-orange" />
          <h2 className="text-sm font-semibold text-pm-white">Local ↔ Postman Sync</h2>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={addFolder} className="no-drag flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-pm-surface border border-pm-border text-xs text-pm-text hover:text-pm-white">
            <FolderPlus size={13} /> Add Folder
          </button>
          <button onClick={load} disabled={loading} className="no-drag flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-pm-surface border border-pm-border text-xs text-pm-text hover:text-pm-white disabled:opacity-50">
            {loading ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />} Refresh
          </button>
        </div>
      </div>

      {/* Watch folders chips */}
      {folders.length > 0 && (
        <div className="flex flex-wrap gap-2 px-6 py-2 border-b border-pm-border shrink-0">
          {folders.map((f) => (
            <div key={f} className="flex items-center gap-1.5 bg-pm-surface border border-pm-border rounded-full px-3 py-1 text-[11px] text-pm-text">
              <span className="font-mono max-w-48 truncate">{f}</span>
              <button onClick={() => removeFolder(f)} className="no-drag hover:text-pm-red transition-colors"><X size={10} /></button>
            </div>
          ))}
        </div>
      )}

      {/* Table */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex justify-center py-16"><Loader2 size={24} className="text-pm-muted animate-spin" /></div>
        ) : files.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-pm-muted gap-3">
            <ArrowLeftRight size={36} />
            <p className="text-sm">No watch folders yet. Click "Add Folder" to start.</p>
          </div>
        ) : (
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-pm-bar border-b border-pm-border">
              <tr>
                {['Status','Local File','Matched Collection','Last Modified','Actions'].map((h) => (
                  <th key={h} className="text-left px-4 py-2.5 text-[10px] text-pm-muted uppercase tracking-wider font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {files.map((file) => {
                const col = file.link ? collections.find((c) => c.uid === file.link!.collectionUid) : null
                return (
                  <tr key={file.fullPath} className="border-b border-pm-border hover:bg-pm-surface/40 transition-colors">
                    <td className="px-4 py-3">{statusIcon(file.status)}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-pm-white truncate max-w-48">{file.name}</p>
                      <p className={clsx('text-[10px] mt-0.5', file.type === 'collection' ? 'text-pm-orange' : 'text-pm-blue')}>{file.type}</p>
                    </td>
                    <td className="px-4 py-3">
                      {col ? (
                        <span className="text-pm-text">{col.name}</span>
                      ) : file.link ? (
                        <span className="font-mono text-pm-muted text-[10px]">{file.link.collectionUid}</span>
                      ) : (
                        <span className="text-pm-muted italic">Unlinked</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-pm-muted">
                      {file.mtime ? new Date(file.mtime).toLocaleString() : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        {file.link ? (
                          <>
                            <button onClick={() => push(file)} disabled={pushing === file.fullPath}
                              className="no-drag flex items-center gap-1 px-2 py-1 rounded bg-pm-surface border border-pm-border text-[10px] text-pm-text hover:text-pm-white disabled:opacity-50">
                              {pushing === file.fullPath ? <Loader2 size={10} className="animate-spin" /> : <Upload size={10} />} Push
                            </button>
                            <button onClick={() => pull(file)} disabled={pulling === file.fullPath}
                              className="no-drag flex items-center gap-1 px-2 py-1 rounded bg-pm-surface border border-pm-border text-[10px] text-pm-text hover:text-pm-white disabled:opacity-50">
                              {pulling === file.fullPath ? <Loader2 size={10} className="animate-spin" /> : <Download size={10} />} Pull
                            </button>
                            <button onClick={() => unlink(file)}
                              className="no-drag flex items-center gap-1 px-2 py-1 rounded bg-pm-red/10 border border-pm-red/20 text-[10px] text-pm-red hover:bg-pm-red/20">
                              <Unlink size={10} /> Unlink
                            </button>
                          </>
                        ) : (
                          <button onClick={() => setMatching(file)}
                            className="no-drag flex items-center gap-1 px-2 py-1 rounded bg-pm-orange/10 border border-pm-orange/20 text-[10px] text-pm-orange hover:bg-pm-orange/20">
                            <Link size={10} /> Match
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {matching && (
        <MatchModal
          file={matching}
          collections={collections}
          onMatch={(uid) => handleMatch(matching, uid)}
          onClose={() => setMatching(null)}
        />
      )}
    </div>
  )
}
