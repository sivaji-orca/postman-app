import { useEffect, useState, useCallback } from 'react'
import { Globe, Plus, Trash2, Eye, EyeOff, Loader2, X, Download, Upload, Save } from 'lucide-react'
import clsx from 'clsx'
import type { WorkspaceCtx } from '../App'
import type { PMEnvironment, PMEnvVariable } from '../env.d'

function KeyValueEditor({
  vars, onChange
}: {
  vars: PMEnvVariable[]
  onChange: (vars: PMEnvVariable[]) => void
}): JSX.Element {
  const [showSecrets, setShowSecrets] = useState<Record<number, boolean>>({})

  const update = (idx: number, field: keyof PMEnvVariable, value: string | boolean): void => {
    const next = vars.map((v, i) => i === idx ? { ...v, [field]: value } : v)
    onChange(next)
  }
  const remove = (idx: number): void => onChange(vars.filter((_, i) => i !== idx))
  const add    = (): void => onChange([...vars, { key: '', value: '', enabled: true, type: 'default' }])

  return (
    <div className="space-y-1">
      <div className="grid grid-cols-[1fr_1fr_100px_28px] gap-1 px-2 py-1 text-[10px] text-pm-muted uppercase tracking-wider">
        <span>Key</span><span>Value</span><span>Type</span><span />
      </div>
      {vars.map((v, i) => (
        <div key={i} className="grid grid-cols-[1fr_1fr_100px_28px] gap-1 items-center">
          <input value={v.key} onChange={(e) => update(i, 'key', e.target.value)}
            className="bg-pm-bg border border-pm-border rounded px-2 py-1.5 text-xs text-pm-white placeholder-pm-muted focus:outline-none focus:border-pm-orange/50" placeholder="key" />
          <div className="relative">
            <input type={v.type === 'secret' && !showSecrets[i] ? 'password' : 'text'}
              value={v.value} onChange={(e) => update(i, 'value', e.target.value)}
              className="w-full bg-pm-bg border border-pm-border rounded px-2 py-1.5 pr-7 text-xs text-pm-white placeholder-pm-muted focus:outline-none focus:border-pm-orange/50" placeholder="value" />
            {v.type === 'secret' && (
              <button onClick={() => setShowSecrets((s) => ({ ...s, [i]: !s[i] }))}
                className="no-drag absolute right-2 top-1/2 -translate-y-1/2 text-pm-muted hover:text-pm-white">
                {showSecrets[i] ? <EyeOff size={11} /> : <Eye size={11} />}
              </button>
            )}
          </div>
          <select value={v.type} onChange={(e) => update(i, 'type', e.target.value as 'default'|'secret')}
            className="bg-pm-bg border border-pm-border rounded px-2 py-1.5 text-xs text-pm-text focus:outline-none">
            <option value="default">Default</option>
            <option value="secret">Secret</option>
          </select>
          <button onClick={() => remove(i)} className="no-drag w-7 h-7 flex items-center justify-center rounded hover:bg-pm-red/20 text-pm-muted hover:text-pm-red transition-colors">
            <X size={12} />
          </button>
        </div>
      ))}
      <button onClick={add} className="no-drag flex items-center gap-1 text-xs text-pm-text hover:text-pm-orange transition-colors mt-1">
        <Plus size={12} /> Add variable
      </button>
    </div>
  )
}

export default function Environments({ workspace }: { workspace: WorkspaceCtx }): JSX.Element {
  const [envs,       setEnvs]       = useState<PMEnvironment[]>([])
  const [selected,   setSelected]   = useState<PMEnvironment | null>(null)
  const [vars,       setVars]       = useState<PMEnvVariable[]>([])
  const [loading,    setLoading]    = useState(true)
  const [detailLoad, setDetailLoad] = useState(false)
  const [saving,     setSaving]     = useState(false)
  const [showNew,    setShowNew]    = useState(false)
  const [newName,    setNewName]    = useState('')

  useEffect(() => { load() }, [workspace.id])

  const load = async (): Promise<void> => {
    setLoading(true)
    const res = await window.api.postman.environments(workspace.id)
    if (res.success && res.environments) setEnvs(res.environments)
    setLoading(false)
  }

  const selectEnv = useCallback(async (env: PMEnvironment): Promise<void> => {
    setSelected(env); setVars([]); setDetailLoad(true)
    const res = await window.api.postman.environment(env.uid)
    if (res.success && res.environment) setVars(res.environment.values ?? [])
    setDetailLoad(false)
  }, [])

  const save = async (): Promise<void> => {
    if (!selected) return
    setSaving(true)
    const body = { environment: { name: selected.name, values: vars } }
    await window.api.postman.updateEnvironment(selected.uid, body)
    setSaving(false)
  }

  const createEnv = async (): Promise<void> => {
    if (!newName.trim()) return
    const body = { environment: { name: newName.trim(), values: [] } }
    await window.api.postman.createEnvironment(body, workspace.id)
    setShowNew(false); setNewName(''); await load()
  }

  const deleteEnv = async (): Promise<void> => {
    if (!selected || !confirm(`Delete "${selected.name}"?`)) return
    await window.api.postman.deleteEnvironment(selected.uid)
    setSelected(null); setVars([]); await load()
  }

  const exportEnv = async (): Promise<void> => {
    if (!selected) return
    const res = await window.api.sync.pickSaveFile(`${selected.name}.postman_environment.json`)
    if (res.canceled || !res.path) return
    const body = { id: selected.uid, name: selected.name, values: vars, _postman_variable_scope: 'environment' }
    await window.api.sync.writeFile(res.path, JSON.stringify(body, null, 2))
  }

  const importEnv = async (): Promise<void> => {
    if (!selected) return
    const res = await window.api.sync.pickOpenFile()
    if (res.canceled || !res.path) return
    const fileRes = await window.api.sync.readFile(res.path)
    if (!fileRes.success || !fileRes.content) return
    const parsed = JSON.parse(fileRes.content)
    setVars(parsed.values ?? [])
  }

  return (
    <div className="h-full flex overflow-hidden animate-fade-in">
      {/* Left list */}
      <div className="w-64 flex flex-col border-r border-pm-border bg-pm-sidebar">
        <div className="flex items-center justify-between px-4 py-3 border-b border-pm-border">
          <h2 className="text-sm font-semibold text-pm-white">Environments</h2>
          <button onClick={() => setShowNew(true)} className="no-drag text-pm-text hover:text-pm-orange transition-colors"><Plus size={16} /></button>
        </div>
        {loading ? (
          <div className="flex-1 flex items-center justify-center"><Loader2 size={18} className="text-pm-muted animate-spin" /></div>
        ) : (
          <div className="flex-1 overflow-y-auto py-1">
            {envs.map((env) => (
              <button key={env.uid} onClick={() => selectEnv(env)}
                className={clsx('no-drag w-full text-left px-4 py-2.5 text-xs transition-colors', selected?.uid === env.uid ? 'bg-pm-surface text-pm-white border-l-2 border-pm-orange' : 'text-pm-text hover:bg-pm-surface/50 border-l-2 border-transparent')}>
                <p className="font-medium truncate">{env.name}</p>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Detail */}
      <div className="flex-1 overflow-y-auto p-5">
        {!selected && (
          <div className="h-full flex flex-col items-center justify-center text-pm-muted gap-2">
            <Globe size={32} /><p className="text-sm">Select an environment</p>
          </div>
        )}
        {selected && detailLoad && (
          <div className="flex items-center justify-center h-40"><Loader2 size={20} className="text-pm-muted animate-spin" /></div>
        )}
        {selected && !detailLoad && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-pm-white">{selected.name}</h2>
              <div className="flex items-center gap-2">
                <button onClick={exportEnv} className="no-drag flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-pm-surface border border-pm-border text-xs text-pm-text hover:text-pm-white"><Download size={12}/> Export</button>
                <button onClick={importEnv} className="no-drag flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-pm-surface border border-pm-border text-xs text-pm-text hover:text-pm-white"><Upload size={12}/> Import</button>
                <button onClick={deleteEnv} className="no-drag flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-pm-red/10 border border-pm-red/20 text-xs text-pm-red hover:bg-pm-red/20"><Trash2 size={12}/> Delete</button>
              </div>
            </div>
            <div className="bg-pm-surface border border-pm-border rounded-xl p-4">
              <KeyValueEditor vars={vars} onChange={setVars} />
            </div>
            <button onClick={save} disabled={saving}
              className="no-drag flex items-center gap-2 px-4 py-2 rounded-xl bg-pm-orange text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50">
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Save Changes
            </button>
          </div>
        )}
      </div>

      {/* New modal */}
      {showNew && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-pm-panel border border-pm-border rounded-2xl p-6 w-80 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-pm-white">New Environment</h3>
              <button onClick={() => setShowNew(false)} className="no-drag text-pm-muted hover:text-pm-white"><X size={16} /></button>
            </div>
            <input autoFocus value={newName} onChange={(e) => setNewName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && createEnv()}
              placeholder="Environment name"
              className="w-full bg-pm-bg border border-pm-border rounded-lg px-3 py-2 text-sm text-pm-white placeholder-pm-muted focus:outline-none focus:border-pm-orange/50" />
            <button onClick={createEnv} disabled={!newName.trim()}
              className="no-drag w-full py-2 rounded-xl bg-pm-orange text-white font-semibold text-sm hover:opacity-90 disabled:opacity-40">
              Create
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
