import axios, { AxiosInstance } from 'axios'
import Store from 'electron-store'

const store = new Store<{ postmanApiKey: string }>()

export function createPostmanClient(): AxiosInstance {
  const key = store.get('postmanApiKey', '') as string
  return axios.create({
    baseURL: 'https://api.getpostman.com',
    timeout: 20_000,
    headers: {
      'X-API-Key':    key,
      'Content-Type': 'application/json'
    }
  })
}
