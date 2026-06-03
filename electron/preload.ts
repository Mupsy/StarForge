import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {

  minimize: () => ipcRenderer.invoke('window:minimize'),
  maximize: () => ipcRenderer.invoke('window:maximize'),
  close: () => ipcRenderer.invoke('window:close'),
  isMaximized: () => ipcRenderer.invoke('window:isMaximized'),
  
  setAutoLaunch: (enabled: boolean) => ipcRenderer.invoke('settings:setAutoLaunch', enabled),
  getAutoLaunch: () => ipcRenderer.invoke('settings:getAutoLaunch'),
  
  showNotification: (title: string, body: string) => 
    ipcRenderer.invoke('notification:show', { title, body }),
  
  flashTray: () => ipcRenderer.invoke('tray:flash'),
  
  saveFile: (data: string, defaultName: string, filters?: { name: string; extensions: string[] }[]) =>
    ipcRenderer.invoke('dialog:saveFile', { data, defaultName, filters }),
  
  getStore: (key: string) => ipcRenderer.invoke('store:get', key),
  setStore: (key: string, value: unknown) => ipcRenderer.invoke('store:set', key, value),
  
  getVersion: () => ipcRenderer.invoke('app:getVersion'),
  getPlatform: () => ipcRenderer.invoke('app:getPlatform'),
  
  onSettingsChanged: (callback: (settings: Record<string, unknown>) => void) => {
    ipcRenderer.on('settings-changed', (_, settings) => callback(settings))
  }
})

declare global {
  interface Window {
    electronAPI: {
      minimize: () => Promise<void>
      maximize: () => Promise<void>
      close: () => Promise<void>
      isMaximized: () => Promise<boolean>
      setAutoLaunch: (enabled: boolean) => Promise<boolean>
      getAutoLaunch: () => Promise<boolean>
      showNotification: (title: string, body: string) => Promise<boolean>
      flashTray: () => Promise<boolean>
      saveFile: (data: string, defaultName: string, filters?: { name: string; extensions: string[] }[]) => Promise<{ success: boolean; path?: string }>
      getStore: (key: string) => Promise<unknown>
      setStore: (key: string, value: unknown) => Promise<boolean>
      getVersion: () => Promise<string>
      getPlatform: () => Promise<string>
      onSettingsChanged: (callback: (settings: Record<string, unknown>) => void) => void
    }
  }
}
