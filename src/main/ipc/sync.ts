import type { IpcMain, Dialog } from 'electron'
import Store from 'electron-store'
import * as fs from 'fs/promises'
import * as path from 'path'

interface SyncLink { localPath: string; collectionUid: string; type: 'collection' | 'environment' }
interface SyncSchema { watchFolders: string[]; links: SyncLink[] }

const store = new Store<SyncSchema>({ defaults: { watchFolders: [], links: [] } })

export function registerSyncHandlers(ipcMain: IpcMain, dialog: Dialog): void {

  ipcMain.handle('sync:getWatchFolders', () => store.get('watchFolders', []))

  ipcMain.handle('sync:pickFolder', async () => {
    const res = await dialog.showOpenDialog({ properties: ['openDirectory'], title: 'Select folder to watch' })
    return res.canceled ? { canceled: true, path: null } : { canceled: false, path: res.filePaths[0] }
  })

  ipcMain.handle('sync:addWatchFolder', (_e, folderPath: string) => {
    const folders = store.get('watchFolders', [])
    if (!folders.includes(folderPath)) store.set('watchFolders', [...folders, folderPath])
    return { success: true }
  })

  ipcMain.handle('sync:removeWatchFolder', (_e, folderPath: string) => {
    store.set('watchFolders', store.get('watchFolders', []).filter((f) => f !== folderPath))
    return { success: true }
  })

  ipcMain.handle('sync:scanFolder', async (_e, folderPath: string) => {
    try {
      const entries = await fs.readdir(folderPath, { withFileTypes: true })
      const files: { name: string; fullPath: string; type: 'collection' | 'environment' | 'other' }[] = []
      for (const entry of entries) {
        if (!entry.isFile()) continue
        const fullPath = path.join(folderPath, entry.name)
        const type = entry.name.endsWith('.postman_collection.json') ? 'collection'
          : entry.name.endsWith('.postman_environment.json') ? 'environment' : 'other'
        if (type !== 'other') files.push({ name: entry.name, fullPath, type })
      }
      return { success: true, files }
    } catch (e) { return { success: false, error: (e as Error).message, files: [] } }
  })

  ipcMain.handle('sync:readFile', async (_e, filePath: string) => {
    try {
      const content = await fs.readFile(filePath, 'utf8')
      const stat    = await fs.stat(filePath)
      return { success: true, content, mtime: stat.mtime.toISOString() }
    } catch (e) { return { success: false, error: (e as Error).message } }
  })

  ipcMain.handle('sync:writeFile', async (_e, filePath: string, content: string) => {
    try {
      await fs.writeFile(filePath, content, 'utf8')
      return { success: true }
    } catch (e) { return { success: false, error: (e as Error).message } }
  })

  ipcMain.handle('sync:pickSaveFile', async (_e, defaultName: string) => {
    const res = await dialog.showSaveDialog({
      defaultPath: defaultName,
      filters: [{ name: 'JSON', extensions: ['json'] }]
    })
    return res.canceled ? { canceled: true, path: null } : { canceled: false, path: res.filePath }
  })

  ipcMain.handle('sync:pickOpenFile', async () => {
    const res = await dialog.showOpenDialog({
      filters: [{ name: 'JSON', extensions: ['json'] }],
      properties: ['openFile']
    })
    return res.canceled ? { canceled: true, path: null } : { canceled: false, path: res.filePaths[0] }
  })

  ipcMain.handle('sync:getLinks', () => store.get('links', []))

  ipcMain.handle('sync:linkFile', (_e, localPath: string, collectionUid: string, type: SyncLink['type']) => {
    const links = store.get('links', []).filter((l) => l.localPath !== localPath)
    store.set('links', [...links, { localPath, collectionUid, type }])
    return { success: true }
  })

  ipcMain.handle('sync:unlinkFile', (_e, localPath: string) => {
    store.set('links', store.get('links', []).filter((l) => l.localPath !== localPath))
    return { success: true }
  })

  ipcMain.handle('sync:getFileStat', async (_e, filePath: string) => {
    try {
      const stat = await fs.stat(filePath)
      return { success: true, mtime: stat.mtime.toISOString(), exists: true }
    } catch { return { success: true, exists: false, mtime: null } }
  })
}
