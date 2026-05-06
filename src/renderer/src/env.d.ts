/// <reference types="vite/client" />

// ── Postman types ─────────────────────────────────────────────────────────────

export interface PMWorkspace {
  id:          string
  name:        string
  type:        string
  description: string
}

export interface PMCollection {
  id:          string
  uid:         string
  name:        string
  updatedAt:   string
  isPublic:    boolean
}

export interface PMCollectionDetail {
  info:  { _postman_id: string; name: string; description?: string; schema: string }
  item:  PMItem[]
  auth?: unknown
}

export interface PMItem {
  id?:      string
  name:     string
  item?:    PMItem[]
  request?: { method: string; url: unknown; description?: string }
  response?: unknown[]
}

export interface PMEnvironment {
  id:        string
  uid:       string
  name:      string
  updatedAt: string
  isPublic:  boolean
}

export interface PMEnvVariable {
  key:     string
  value:   string
  enabled: boolean
  type:    'secret' | 'default'
}

export interface PMApi {
  id:          string
  name:        string
  summary:     string
  description: string
  createdAt:   string
  updatedAt:   string
}

export interface PMMonitor {
  id:           string
  uid:          string
  name:         string
  collectionUid: string
  lastRun:      { finishedAt: string; status: string; stats: { assertions: { failed: number; total: number }; requests: { failed: number; total: number } } } | null
  schedule:     { cron: string; timezone: string; nextRun: string }
}

export interface PMMonitorRunResult {
  id:    string
  name:  string
  stats: { assertions: { failed: number; total: number }; requests: { failed: number; total: number } }
  executions: { id: string; item: { id: string; name: string }; response: { status: number; responseTime: number } }[]
}

export interface PMMock {
  id:          string
  uid:         string
  name:        string
  collectionUid: string
  mockUrl:     string
  isPublic:    boolean
  createdAt:   string
}

export interface SyncLink {
  localPath:     string
  collectionUid: string
  type:          'collection' | 'environment'
}

export interface SyncFileEntry {
  name:          string
  fullPath:      string
  type:          'collection' | 'environment'
  link?:         SyncLink
  mtime?:        string
  status?:       'synced' | 'modified' | 'unlinked'
}

// ── API interface ─────────────────────────────────────────────────────────────

interface AuthApi {
  saveKey:       (key: string)                => Promise<{ success: boolean }>
  getKey:        ()                           => Promise<{ hasKey: boolean; maskedKey: string }>
  clearKey:      ()                           => Promise<{ success: boolean }>
  testKey:       ()                           => Promise<{ success: boolean; user?: unknown; error?: string }>
  saveWorkspace: (id: string, name: string)   => Promise<{ success: boolean }>
  getWorkspace:  ()                           => Promise<{ id: string; name: string }>
}

interface PostmanApi {
  me:                 ()                                                    => Promise<{ success: boolean; user?: unknown; error?: string }>
  workspaces:         ()                                                    => Promise<{ success: boolean; workspaces?: PMWorkspace[]; error?: string }>
  workspace:          (id: string)                                          => Promise<{ success: boolean; workspace?: PMWorkspace; error?: string }>
  collections:        (workspaceId?: string)                                => Promise<{ success: boolean; collections?: PMCollection[]; error?: string }>
  collection:         (uid: string)                                         => Promise<{ success: boolean; collection?: { info: PMCollectionDetail['info']; item: PMItem[] }; error?: string }>
  createCollection:   (body: unknown, workspaceId?: string)                 => Promise<{ success: boolean; collection?: { id: string; uid: string; name: string }; error?: string }>
  updateCollection:   (uid: string, body: unknown)                          => Promise<{ success: boolean; error?: string }>
  deleteCollection:   (uid: string)                                         => Promise<{ success: boolean; error?: string }>
  forkCollection:     (uid: string, label: string, wsId: string)            => Promise<{ success: boolean; error?: string }>
  environments:       (workspaceId?: string)                                => Promise<{ success: boolean; environments?: PMEnvironment[]; error?: string }>
  environment:        (uid: string)                                         => Promise<{ success: boolean; environment?: { id: string; name: string; values: PMEnvVariable[] }; error?: string }>
  createEnvironment:  (body: unknown, workspaceId?: string)                 => Promise<{ success: boolean; environment?: { id: string; uid: string; name: string }; error?: string }>
  updateEnvironment:  (uid: string, body: unknown)                          => Promise<{ success: boolean; error?: string }>
  deleteEnvironment:  (uid: string)                                         => Promise<{ success: boolean; error?: string }>
  apis:               (workspaceId?: string)                                => Promise<{ success: boolean; apis?: PMApi[]; error?: string }>
  createApi:          (body: unknown, workspaceId?: string)                 => Promise<{ success: boolean; api?: PMApi; error?: string }>
  deleteApi:          (id: string)                                          => Promise<{ success: boolean; error?: string }>
  monitors:           (workspaceId?: string)                                => Promise<{ success: boolean; monitors?: PMMonitor[]; error?: string }>
  runMonitor:         (id: string)                                          => Promise<{ success: boolean; run?: PMMonitorRunResult; error?: string }>
  createMonitor:      (body: unknown, workspaceId?: string)                 => Promise<{ success: boolean; monitor?: PMMonitor; error?: string }>
  deleteMonitor:      (id: string)                                          => Promise<{ success: boolean; error?: string }>
  mocks:              (workspaceId?: string)                                => Promise<{ success: boolean; mocks?: PMMock[]; error?: string }>
  createMock:         (body: unknown, workspaceId?: string)                 => Promise<{ success: boolean; mock?: PMMock; error?: string }>
  publishMock:        (id: string)                                          => Promise<{ success: boolean; error?: string }>
  unpublishMock:      (id: string)                                          => Promise<{ success: boolean; error?: string }>
  deleteMock:         (id: string)                                          => Promise<{ success: boolean; error?: string }>
}

interface SyncApiInterface {
  getWatchFolders:   ()                                                                    => Promise<string[]>
  pickFolder:        ()                                                                    => Promise<{ canceled: boolean; path: string | null }>
  addWatchFolder:    (path: string)                                                        => Promise<{ success: boolean }>
  removeWatchFolder: (path: string)                                                        => Promise<{ success: boolean }>
  scanFolder:        (path: string)                                                        => Promise<{ success: boolean; files: SyncFileEntry[]; error?: string }>
  readFile:          (path: string)                                                        => Promise<{ success: boolean; content?: string; mtime?: string; error?: string }>
  writeFile:         (path: string, content: string)                                       => Promise<{ success: boolean; error?: string }>
  pickSaveFile:      (defaultName: string)                                                 => Promise<{ canceled: boolean; path: string | null }>
  pickOpenFile:      ()                                                                    => Promise<{ canceled: boolean; path: string | null }>
  getLinks:          ()                                                                    => Promise<SyncLink[]>
  linkFile:          (localPath: string, uid: string, type: 'collection'|'environment')   => Promise<{ success: boolean }>
  unlinkFile:        (localPath: string)                                                   => Promise<{ success: boolean }>
  getFileStat:       (path: string)                                                        => Promise<{ success: boolean; exists: boolean; mtime: string | null }>
}

interface Api {
  minimize: () => void
  maximize: () => void
  close:    () => void
  auth:     AuthApi
  postman:  PostmanApi
  sync:     SyncApiInterface
}

declare global {
  interface Window { api: Api }
}
