import { contextBridge, ipcRenderer } from 'electron'

const api = {
  minimize: () => ipcRenderer.send('window:minimize'),
  maximize: () => ipcRenderer.send('window:maximize'),
  close:    () => ipcRenderer.send('window:close'),

  auth: {
    saveKey:       (key: string)                      => ipcRenderer.invoke('postman:saveKey', key),
    getKey:        ()                                 => ipcRenderer.invoke('postman:getKey'),
    clearKey:      ()                                 => ipcRenderer.invoke('postman:clearKey'),
    testKey:       ()                                 => ipcRenderer.invoke('postman:testKey'),
    saveWorkspace: (id: string, name: string)         => ipcRenderer.invoke('postman:saveWorkspace', id, name),
    getWorkspace:  ()                                 => ipcRenderer.invoke('postman:getWorkspace')
  },

  postman: {
    me:                  ()                                         => ipcRenderer.invoke('postman:me'),
    workspaces:          ()                                         => ipcRenderer.invoke('postman:workspaces'),
    workspace:           (id: string)                               => ipcRenderer.invoke('postman:workspace', id),
    collections:         (workspaceId?: string)                     => ipcRenderer.invoke('postman:collections', workspaceId),
    collection:          (uid: string)                              => ipcRenderer.invoke('postman:collection', uid),
    createCollection:    (body: unknown, workspaceId?: string)      => ipcRenderer.invoke('postman:createCollection', body, workspaceId),
    updateCollection:    (uid: string, body: unknown)               => ipcRenderer.invoke('postman:updateCollection', uid, body),
    deleteCollection:    (uid: string)                              => ipcRenderer.invoke('postman:deleteCollection', uid),
    forkCollection:      (uid: string, label: string, wsId: string) => ipcRenderer.invoke('postman:forkCollection', uid, label, wsId),
    environments:        (workspaceId?: string)                     => ipcRenderer.invoke('postman:environments', workspaceId),
    environment:         (uid: string)                              => ipcRenderer.invoke('postman:environment', uid),
    createEnvironment:   (body: unknown, workspaceId?: string)      => ipcRenderer.invoke('postman:createEnvironment', body, workspaceId),
    updateEnvironment:   (uid: string, body: unknown)               => ipcRenderer.invoke('postman:updateEnvironment', uid, body),
    deleteEnvironment:   (uid: string)                              => ipcRenderer.invoke('postman:deleteEnvironment', uid),
    apis:                (workspaceId?: string)                     => ipcRenderer.invoke('postman:apis', workspaceId),
    createApi:           (body: unknown, workspaceId?: string)      => ipcRenderer.invoke('postman:createApi', body, workspaceId),
    deleteApi:           (id: string)                               => ipcRenderer.invoke('postman:deleteApi', id),
    monitors:            (workspaceId?: string)                     => ipcRenderer.invoke('postman:monitors', workspaceId),
    runMonitor:          (id: string)                               => ipcRenderer.invoke('postman:runMonitor', id),
    createMonitor:       (body: unknown, workspaceId?: string)      => ipcRenderer.invoke('postman:createMonitor', body, workspaceId),
    deleteMonitor:       (id: string)                               => ipcRenderer.invoke('postman:deleteMonitor', id),
    mocks:               (workspaceId?: string)                     => ipcRenderer.invoke('postman:mocks', workspaceId),
    createMock:          (body: unknown, workspaceId?: string)      => ipcRenderer.invoke('postman:createMock', body, workspaceId),
    publishMock:         (id: string)                               => ipcRenderer.invoke('postman:publishMock', id),
    unpublishMock:       (id: string)                               => ipcRenderer.invoke('postman:unpublishMock', id),
    deleteMock:          (id: string)                               => ipcRenderer.invoke('postman:deleteMock', id)
  },

  sync: {
    getWatchFolders:  ()                                                        => ipcRenderer.invoke('sync:getWatchFolders'),
    pickFolder:       ()                                                        => ipcRenderer.invoke('sync:pickFolder'),
    addWatchFolder:   (path: string)                                            => ipcRenderer.invoke('sync:addWatchFolder', path),
    removeWatchFolder:(path: string)                                            => ipcRenderer.invoke('sync:removeWatchFolder', path),
    scanFolder:       (path: string)                                            => ipcRenderer.invoke('sync:scanFolder', path),
    readFile:         (path: string)                                            => ipcRenderer.invoke('sync:readFile', path),
    writeFile:        (path: string, content: string)                           => ipcRenderer.invoke('sync:writeFile', path, content),
    pickSaveFile:     (defaultName: string)                                     => ipcRenderer.invoke('sync:pickSaveFile', defaultName),
    pickOpenFile:     ()                                                        => ipcRenderer.invoke('sync:pickOpenFile'),
    getLinks:         ()                                                        => ipcRenderer.invoke('sync:getLinks'),
    linkFile:         (localPath: string, uid: string, type: 'collection'|'environment') => ipcRenderer.invoke('sync:linkFile', localPath, uid, type),
    unlinkFile:       (localPath: string)                                       => ipcRenderer.invoke('sync:unlinkFile', localPath),
    getFileStat:      (path: string)                                            => ipcRenderer.invoke('sync:getFileStat', path)
  }
}

if (process.contextIsolated) {
  contextBridge.exposeInMainWorld('api', api)
} else {
  // @ts-ignore
  window.api = api
}
