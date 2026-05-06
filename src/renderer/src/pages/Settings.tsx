import { useState, useEffect } from 'react'
import { Eye, EyeOff, Loader2, AlertTriangle, RefreshCw, Trash2 } from 'lucide-react'
import type { WorkspaceCtx } from '../App'
import type { PMWorkspace } from '../env.d'

interface Props {
  onDisconnected:     () => void
  onWorkspaceChanged: (ws: WorkspaceCtx) => void
}

export default function Settings({ onDisconnected, onWorkspaceChanged }: Props): JSX.Element {
  const [maskedKey,   setMaskedKey]   = useState('')
  const [newKey,      setNewKey]      = useState('')
  const [showNewKey,  setShowNewKey]  = useState(false)
  const [workspace,   setWorkspace]   = useState<WorkspaceCtx>({ id: '', name: '' })
  const [workspaces,  setWorkspaces]  = useState<PMWorkspace[]>([])
  const [loadingWs,   setLoadingWs]   = useState(false)
  const [saving,      setSaving]      = useState(false)
  const [error,       setError]       = useState('')
  const [success,     setSuccess]     = useState('')

  useEffect(() => {
    window.api.auth.getKey().then((k) => setMaskedKey(k.maskedKey))
    window.api.auth.getWorkspace().then((ws) => setWorkspace(ws))
  }, [])

  const loadWorkspaces = async (): Promise<void> => {
    setLoadingWs(true)
    const res = await window.api.postman.workspaces()
    if (res.success && res.workspaces) setWorkspaces(res.workspaces)
    setLoadingWs(false)
  }

  const saveKey = async (): Promise<void> => {
    if (!newKey.trim()) return
    setSaving(true); setError('')
    await window.api.auth.saveKey(newKey.trim())
    const res = await window.api.auth.testKey()
    if (!res.success) {
      setError(res.error ?? 'Invalid API key'); await window.api.auth.clearKey(); setSaving(false); return
    }
    setMaskedKey(newKey.slice(0, 8) + '•'.repeat(Math.min(newKey.length - 8, 24)))
    setNewKey(''); setSuccess('API key updated'); setTimeout(() => setSuccess(''), 3000)
    setSaving(false)
  }

  const saveWorkspace = async (id: string, name: string): Promise<void> => {
    await window.api.auth.saveWorkspace(id, name)
    setWorkspace({ id, name })
    onWorkspaceChanged({ id, name })
    setSuccess('Workspace updated'); setTimeout(() => setSuccess(''), 3000)
  }

  const disconnect = async (): Promise<void> => {
    if (!confirm('Disconnect and clear all data?')) return
    await window.api.auth.clearKey()
    onDisconnected()
  }

  return (
    <div className="h-full overflow-y-auto p-6 animate-fade-in space-y-6 max-w-xl">
      <h2 className="text-lg font-semibold text-pm-white">Settings</h2>

      {success && <p className="text-xs text-pm-green bg-pm-green/10 border border-pm-green/20 rounded-lg px-3 py-2">{success}</p>}

      {/* Current key */}
      <div className="bg-pm-surface border border-pm-border rounded-xl p-5 space-y-4">
        <h3 className="text-xs font-semibold text-pm-white uppercase tracking-wider">API Key</h3>
        <div className="flex items-center gap-3 bg-pm-bg border border-pm-border rounded-lg px-3 py-2">
          <span className="flex-1 font-mono text-xs text-pm-text truncate">{maskedKey || '—'}</span>
        </div>
        <div>
          <label className="text-[10px] text-pm-muted uppercase tracking-wider block mb-1.5">Update API Key</label>
          <div className="relative">
            <input type={showNewKey ? 'text' : 'password'} value={newKey} onChange={(e) => setNewKey(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && saveKey()}
              placeholder="Paste new key here…"
              className="w-full bg-pm-bg border border-pm-border rounded-lg px-3 py-2 pr-9 text-sm text-pm-white placeholder-pm-muted focus:outline-none focus:border-pm-orange/50" />
            <button onClick={() => setShowNewKey((v) => !v)} className="no-drag absolute right-2.5 top-1/2 -translate-y-1/2 text-pm-muted hover:text-pm-white">
              {showNewKey ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
          {error && <p className="text-xs text-pm-red mt-1">{error}</p>}
        </div>
        <button onClick={saveKey} disabled={!newKey.trim() || saving}
          className="no-drag flex items-center gap-2 px-4 py-2 rounded-lg bg-pm-orange text-white text-sm font-semibold hover:opacity-90 disabled:opacity-40">
          {saving ? <Loader2 size={14} className="animate-spin" /> : null} Update Key
        </button>
      </div>

      {/* Workspace */}
      <div className="bg-pm-surface border border-pm-border rounded-xl p-5 space-y-4">
        <h3 className="text-xs font-semibold text-pm-white uppercase tracking-wider">Active Workspace</h3>
        <p className="text-sm text-pm-text">{workspace.name || '—'}</p>
        <button onClick={loadWorkspaces} disabled={loadingWs}
          className="no-drag flex items-center gap-2 px-3 py-1.5 rounded-lg bg-pm-panel border border-pm-border text-xs text-pm-text hover:text-pm-white">
          {loadingWs ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />} Load workspaces
        </button>
        {workspaces.length > 0 && (
          <div className="space-y-1 max-h-48 overflow-y-auto">
            {workspaces.map((ws) => (
              <button key={ws.id} onClick={() => saveWorkspace(ws.id, ws.name)}
                className={`no-drag w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors ${workspace.id === ws.id ? 'border-pm-orange/30 bg-pm-orange/10 text-pm-white' : 'border-pm-border bg-pm-bg text-pm-text hover:border-pm-orange/20'}`}>
                {ws.name} <span className="text-pm-muted capitalize ml-1">({ws.type})</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Danger */}
      <div className="bg-pm-surface border border-pm-red/20 rounded-xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <AlertTriangle size={14} className="text-pm-red" />
          <h3 className="text-xs font-semibold text-pm-red uppercase tracking-wider">Danger Zone</h3>
        </div>
        <p className="text-xs text-pm-text">Disconnect and clear all stored data including API key and workspace.</p>
        <button onClick={disconnect}
          className="no-drag flex items-center gap-2 px-4 py-2 rounded-lg bg-pm-red/10 border border-pm-red/20 text-xs text-pm-red font-semibold hover:bg-pm-red/20">
          <Trash2 size={13} /> Disconnect Account
        </button>
      </div>
    </div>
  )
}
