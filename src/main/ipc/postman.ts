import type { IpcMain } from 'electron'
import { createPostmanClient } from '../api/postmanClient'

function ok(data: unknown)  { return { success: true,  ...( typeof data === 'object' && data ? data : { data }) } }
function err(e: unknown)    { return { success: false, error: (e as Error).message } }

export function registerPostmanHandlers(ipcMain: IpcMain): void {
  const pm = () => createPostmanClient()

  // ── Me ────────────────────────────────────────────────────────────────────
  ipcMain.handle('postman:me', async () => {
    try { return ok((await pm().get('/me')).data) } catch (e) { return err(e) }
  })

  // ── Workspaces ────────────────────────────────────────────────────────────
  ipcMain.handle('postman:workspaces', async () => {
    try { return ok((await pm().get('/workspaces')).data) } catch (e) { return err(e) }
  })

  ipcMain.handle('postman:workspace', async (_e, id: string) => {
    try { return ok((await pm().get(`/workspaces/${id}`)).data) } catch (e) { return err(e) }
  })

  // ── Collections ───────────────────────────────────────────────────────────
  ipcMain.handle('postman:collections', async (_e, workspaceId?: string) => {
    try {
      const params = workspaceId ? { workspace: workspaceId } : {}
      return ok((await pm().get('/collections', { params })).data)
    } catch (e) { return err(e) }
  })

  ipcMain.handle('postman:collection', async (_e, uid: string) => {
    try { return ok((await pm().get(`/collections/${uid}`)).data) } catch (e) { return err(e) }
  })

  ipcMain.handle('postman:createCollection', async (_e, body: unknown, workspaceId?: string) => {
    try {
      const params = workspaceId ? { workspace: workspaceId } : {}
      return ok((await pm().post('/collections', body, { params })).data)
    } catch (e) { return err(e) }
  })

  ipcMain.handle('postman:updateCollection', async (_e, uid: string, body: unknown) => {
    try { return ok((await pm().put(`/collections/${uid}`, body)).data) } catch (e) { return err(e) }
  })

  ipcMain.handle('postman:deleteCollection', async (_e, uid: string) => {
    try { return ok((await pm().delete(`/collections/${uid}`)).data) } catch (e) { return err(e) }
  })

  ipcMain.handle('postman:forkCollection', async (_e, uid: string, label: string, workspaceId: string) => {
    try {
      return ok((await pm().post(`/collections/${uid}/forks`, { label, workspace: { id: workspaceId, type: 'personal' } })).data)
    } catch (e) { return err(e) }
  })

  // ── Environments ──────────────────────────────────────────────────────────
  ipcMain.handle('postman:environments', async (_e, workspaceId?: string) => {
    try {
      const params = workspaceId ? { workspace: workspaceId } : {}
      return ok((await pm().get('/environments', { params })).data)
    } catch (e) { return err(e) }
  })

  ipcMain.handle('postman:environment', async (_e, uid: string) => {
    try { return ok((await pm().get(`/environments/${uid}`)).data) } catch (e) { return err(e) }
  })

  ipcMain.handle('postman:createEnvironment', async (_e, body: unknown, workspaceId?: string) => {
    try {
      const params = workspaceId ? { workspace: workspaceId } : {}
      return ok((await pm().post('/environments', body, { params })).data)
    } catch (e) { return err(e) }
  })

  ipcMain.handle('postman:updateEnvironment', async (_e, uid: string, body: unknown) => {
    try { return ok((await pm().put(`/environments/${uid}`, body)).data) } catch (e) { return err(e) }
  })

  ipcMain.handle('postman:deleteEnvironment', async (_e, uid: string) => {
    try { return ok((await pm().delete(`/environments/${uid}`)).data) } catch (e) { return err(e) }
  })

  // ── APIs ──────────────────────────────────────────────────────────────────
  ipcMain.handle('postman:apis', async (_e, workspaceId?: string) => {
    try {
      const params = workspaceId ? { workspace: workspaceId } : {}
      return ok((await pm().get('/apis', { params })).data)
    } catch (e) { return err(e) }
  })

  ipcMain.handle('postman:createApi', async (_e, body: unknown, workspaceId?: string) => {
    try {
      const params = workspaceId ? { workspace: workspaceId } : {}
      return ok((await pm().post('/apis', body, { params })).data)
    } catch (e) { return err(e) }
  })

  ipcMain.handle('postman:deleteApi', async (_e, id: string) => {
    try { return ok((await pm().delete(`/apis/${id}`)).data) } catch (e) { return err(e) }
  })

  // ── Monitors ──────────────────────────────────────────────────────────────
  ipcMain.handle('postman:monitors', async (_e, workspaceId?: string) => {
    try {
      const params = workspaceId ? { workspace: workspaceId } : {}
      return ok((await pm().get('/monitors', { params })).data)
    } catch (e) { return err(e) }
  })

  ipcMain.handle('postman:runMonitor', async (_e, id: string) => {
    try { return ok((await pm().post(`/monitors/${id}/run`)).data) } catch (e) { return err(e) }
  })

  ipcMain.handle('postman:createMonitor', async (_e, body: unknown, workspaceId?: string) => {
    try {
      const params = workspaceId ? { workspace: workspaceId } : {}
      return ok((await pm().post('/monitors', body, { params })).data)
    } catch (e) { return err(e) }
  })

  ipcMain.handle('postman:deleteMonitor', async (_e, id: string) => {
    try { return ok((await pm().delete(`/monitors/${id}`)).data) } catch (e) { return err(e) }
  })

  // ── Mocks ─────────────────────────────────────────────────────────────────
  ipcMain.handle('postman:mocks', async (_e, workspaceId?: string) => {
    try {
      const params = workspaceId ? { workspace: workspaceId } : {}
      return ok((await pm().get('/mocks', { params })).data)
    } catch (e) { return err(e) }
  })

  ipcMain.handle('postman:createMock', async (_e, body: unknown, workspaceId?: string) => {
    try {
      const params = workspaceId ? { workspace: workspaceId } : {}
      return ok((await pm().post('/mocks', body, { params })).data)
    } catch (e) { return err(e) }
  })

  ipcMain.handle('postman:publishMock', async (_e, id: string) => {
    try { return ok((await pm().post(`/mocks/${id}/publish`)).data) } catch (e) { return err(e) }
  })

  ipcMain.handle('postman:unpublishMock', async (_e, id: string) => {
    try { return ok((await pm().delete(`/mocks/${id}/unpublish`)).data) } catch (e) { return err(e) }
  })

  ipcMain.handle('postman:deleteMock', async (_e, id: string) => {
    try { return ok((await pm().delete(`/mocks/${id}`)).data) } catch (e) { return err(e) }
  })
}
