import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Sidebar      from './components/layout/Sidebar'
import TitleBar     from './components/layout/TitleBar'
import Setup        from './pages/Setup'
import Dashboard    from './pages/Dashboard'
import Collections  from './pages/Collections'
import Environments from './pages/Environments'
import Apis         from './pages/Apis'
import Monitors     from './pages/Monitors'
import Mocks        from './pages/Mocks'
import Sync         from './pages/Sync'
import Settings     from './pages/Settings'

export interface WorkspaceCtx { id: string; name: string }

export default function App(): JSX.Element {
  const [hasKey,    setHasKey]    = useState<boolean | null>(null)
  const [workspace, setWorkspace] = useState<WorkspaceCtx>({ id: '', name: '' })

  useEffect(() => {
    Promise.all([window.api.auth.getKey(), window.api.auth.getWorkspace()]).then(([k, ws]) => {
      setHasKey(k.hasKey)
      setWorkspace(ws)
    })
  }, [])

  const handleConnected = (ws: WorkspaceCtx): void => {
    setHasKey(true); setWorkspace(ws)
  }

  if (hasKey === null) return (
    <div className="h-screen w-screen bg-pm-bg flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-pm-orange border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <HashRouter>
      <div className="h-screen w-screen flex flex-col bg-pm-bg overflow-hidden">
        <TitleBar />
        {!hasKey || !workspace.id ? (
          <Setup onConnected={handleConnected} />
        ) : (
          <div className="flex flex-1 overflow-hidden">
            <Sidebar workspace={workspace} />
            <main className="flex-1 overflow-hidden bg-pm-bg">
              <Routes>
                <Route path="/"            element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard"   element={<Dashboard   workspace={workspace} />} />
                <Route path="/collections" element={<Collections workspace={workspace} />} />
                <Route path="/environments"element={<Environments workspace={workspace} />} />
                <Route path="/apis"        element={<Apis        workspace={workspace} />} />
                <Route path="/monitors"    element={<Monitors    workspace={workspace} />} />
                <Route path="/mocks"       element={<Mocks       workspace={workspace} />} />
                <Route path="/sync"        element={<Sync        workspace={workspace} />} />
                <Route path="/settings"    element={<Settings    onDisconnected={() => { setHasKey(false); setWorkspace({ id: '', name: '' }) }} onWorkspaceChanged={setWorkspace} />} />
                <Route path="*"            element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </main>
          </div>
        )}
      </div>
    </HashRouter>
  )
}
