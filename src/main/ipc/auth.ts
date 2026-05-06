import type { IpcMain } from 'electron'
import Store from 'electron-store'
import { createPostmanClient } from '../api/postmanClient'

interface AuthSchema {
  postmanApiKey:       string
  postmanWorkspaceId:  string
  postmanWorkspaceName: string
}

const store = new Store<AuthSchema>({
  defaults: { postmanApiKey: '', postmanWorkspaceId: '', postmanWorkspaceName: '' }
})

export function registerAuthHandlers(ipcMain: IpcMain): void {

  ipcMain.handle('postman:saveKey', (_e, key: string) => {
    store.set('postmanApiKey', key)
    return { success: true }
  })

  ipcMain.handle('postman:getKey', () => {
    const key = store.get('postmanApiKey', '')
    return { hasKey: !!key, maskedKey: key ? `${key.slice(0, 8)}${'•'.repeat(Math.min(key.length - 8, 24))}` : '' }
  })

  ipcMain.handle('postman:clearKey', () => {
    store.set('postmanApiKey', '')
    store.set('postmanWorkspaceId', '')
    store.set('postmanWorkspaceName', '')
    return { success: true }
  })

  ipcMain.handle('postman:saveWorkspace', (_e, id: string, name: string) => {
    store.set('postmanWorkspaceId', id)
    store.set('postmanWorkspaceName', name)
    return { success: true }
  })

  ipcMain.handle('postman:getWorkspace', () => ({
    id:   store.get('postmanWorkspaceId', ''),
    name: store.get('postmanWorkspaceName', '')
  }))

  ipcMain.handle('postman:testKey', async () => {
    try {
      const res = await createPostmanClient().get('/me')
      return { success: true, user: res.data.user }
    } catch (err: unknown) {
      return { success: false, error: (err as Error).message }
    }
  })
}
