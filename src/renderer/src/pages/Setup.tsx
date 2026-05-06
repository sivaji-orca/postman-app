import { useState } from 'react'
import { Send, Eye, EyeOff, Loader2, ChevronRight, Check } from 'lucide-react'
import type { WorkspaceCtx } from '../App'
import type { PMWorkspace } from '../env.d'

interface Props { onConnected: (ws: WorkspaceCtx) => void }

export default function Setup({ onConnected }: Props): JSX.Element {
  const [apiKey,      setApiKey]      = useState('')
  const [showKey,     setShowKey]     = useState(false)
  const [step,        setStep]        = useState<'key' | 'workspace'>('key')
  const [loading,     setLoading]     = useState(false)
  const [error,       setError]       = useState('')
  const [workspaces,  setWorkspaces]  = useState<PMWorkspace[]>([])
  const [selected,    setSelected]    = useState<string>('')

  const handleConnect = async (): Promise<void> => {
    if (!apiKey.trim()) return
    setLoading(true); setError('')
    await window.api.auth.saveKey(apiKey.trim())
    const res = await window.api.auth.testKey()
    if (!res.success) {
      setError(res.error ?? 'Invalid API key')
      await window.api.auth.clearKey()
      setLoading(false)
      return
    }
    const wsRes = await window.api.postman.workspaces()
    if (!wsRes.success || !wsRes.workspaces) {
      setError(wsRes.error ?? 'Could not fetch workspaces')
      setLoading(false)
      return
    }
    setWorkspaces(wsRes.workspaces)
    if (wsRes.workspaces.length > 0) setSelected(wsRes.workspaces[0].id)
    setStep('workspace')
    setLoading(false)
  }

  const handleSelectWorkspace = async (): Promise<void> => {
    const ws = workspaces.find((w) => w.id === selected)
    if (!ws) return
    await window.api.auth.saveWorkspace(ws.id, ws.name)
    onConnected({ id: ws.id, name: ws.name })
  }

  return (
    <div className="flex-1 flex items-center justify-center bg-pm-bg animate-fade-in">
      <div className="w-full max-w-md bg-pm-surface border border-pm-border rounded-2xl p-8">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-pm-orange/10 border border-pm-orange/20 flex items-center justify-center mb-4">
            <Send size={24} className="text-pm-orange" />
          </div>
          <h1 className="text-xl font-semibold text-pm-white">Postman Manager</h1>
          <p className="text-sm text-pm-text mt-1 text-center">
            {step === 'key' ? 'Enter your Postman API key to connect' : 'Choose your active workspace'}
          </p>
        </div>

        {step === 'key' && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-pm-muted mb-1.5 font-medium">Postman API Key</label>
              <div className="relative">
                <input
                  type={showKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleConnect()}
                  placeholder="PMAK-..."
                  className="w-full bg-pm-bg border border-pm-border rounded-lg px-3 py-2.5 pr-10 text-sm text-pm-white placeholder-pm-muted focus:outline-none focus:border-pm-orange/50"
                />
                <button
                  onClick={() => setShowKey((v) => !v)}
                  className="no-drag absolute right-3 top-1/2 -translate-y-1/2 text-pm-muted hover:text-pm-white transition-colors"
                >
                  {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              <p className="text-[10px] text-pm-muted mt-1">
                Get your key from postman.com → Settings → API Keys
              </p>
            </div>

            {error && <p className="text-xs text-pm-red bg-pm-red/10 border border-pm-red/20 rounded-lg px-3 py-2">{error}</p>}

            <button
              onClick={handleConnect}
              disabled={!apiKey.trim() || loading}
              className="no-drag w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-pm-orange text-white font-semibold text-sm hover:opacity-90 disabled:opacity-40 transition-opacity"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <><Send size={14} /> Connect</>}
            </button>
          </div>
        )}

        {step === 'workspace' && (
          <div className="space-y-4">
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {workspaces.map((ws) => (
                <button
                  key={ws.id}
                  onClick={() => setSelected(ws.id)}
                  className={`no-drag w-full flex items-center gap-3 px-3 py-2.5 rounded-lg border text-left transition-colors ${
                    selected === ws.id
                      ? 'border-pm-orange/40 bg-pm-orange/10 text-pm-white'
                      : 'border-pm-border bg-pm-bg text-pm-text hover:border-pm-orange/30'
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{ws.name}</p>
                    <p className="text-[10px] text-pm-muted capitalize">{ws.type}</p>
                  </div>
                  {selected === ws.id && <Check size={14} className="text-pm-orange shrink-0" />}
                </button>
              ))}
            </div>

            <button
              onClick={handleSelectWorkspace}
              disabled={!selected}
              className="no-drag w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-pm-orange text-white font-semibold text-sm hover:opacity-90 disabled:opacity-40 transition-opacity"
            >
              <ChevronRight size={16} /> Continue
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
