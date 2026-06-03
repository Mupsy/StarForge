import { app, BrowserWindow, ipcMain, Tray, Menu, Notification, dialog, nativeImage } from 'electron'
import path from 'path'
import Store from 'electron-store'
import * as Sentry from '@sentry/electron/main'
import 'dotenv/config'

if (process.env.VITE_SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.VITE_SENTRY_DSN,
    environment: process.env.NODE_ENV || 'development',
    tracesSampleRate: 1.0,
  })
  console.log('[Sentry] Initialized in main process')
}

const store = new Store({
  defaults: {
    autoLaunch: false,
    notifications: true,
    theme: 'dark',
    location: null
  }
})

let mainWindow: BrowserWindow | null = null
let tray: Tray | null = null
let trayTooltip = 'StarForge - Astronomie'

const DIST = path.join(__dirname, '../dist')
const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 768,
    frame: false,
    titleBarStyle: 'hidden',
    backgroundColor: '#0a0a0f',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    },
    icon: path.join(__dirname, '../public/icon.png')
  })

  if (VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(VITE_DEV_SERVER_URL)
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(DIST, 'index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

function createTray() {
  const iconPath = VITE_DEV_SERVER_URL 
    ? path.join(__dirname, '../public/icon.png')
    : path.join(DIST, 'icon.png')
  
  let icon = nativeImage.createFromPath(iconPath)
  icon = icon.resize({ width: 16, height: 16 })
  
  tray = new Tray(icon)
  
  const contextMenu = Menu.buildFromTemplate([
    { 
      label: 'Ouvrir StarForge', 
      click: () => mainWindow?.show() 
    },
    { type: 'separator' },
    { 
      label: 'Notifications', 
      type: 'checkbox', 
      checked: store.get('notifications') as boolean,
      click: (item) => {
        store.set('notifications', item.checked)
        mainWindow?.webContents.send('settings-changed', { notifications: item.checked })
      }
    },
    { type: 'separator' },
    { 
      label: 'Quitter', 
      click: () => {
        app.quit()
      }
    }
  ])
  
  tray.setToolTip('StarForge - Astronomie')
  trayTooltip = 'StarForge - Astronomie'
  tray.setContextMenu(contextMenu)
  
  tray.on('click', () => {
    mainWindow?.show()
  })
}

ipcMain.handle('window:minimize', () => mainWindow?.minimize())
ipcMain.handle('window:maximize', () => {
  if (mainWindow?.isMaximized()) {
    mainWindow.unmaximize()
  } else {
    mainWindow?.maximize()
  }
})
ipcMain.handle('window:close', () => mainWindow?.close())
ipcMain.handle('window:isMaximized', () => mainWindow?.isMaximized())

ipcMain.handle('settings:setAutoLaunch', (_, enabled: boolean) => {
  app.setLoginItemSettings({
    openAtLogin: enabled,
    path: app.getPath('exe')
  })
  store.set('autoLaunch', enabled)
  return enabled
})

ipcMain.handle('settings:getAutoLaunch', () => {
  return store.get('autoLaunch')
})

ipcMain.handle('notification:show', (_, { title, body }: { title: string; body: string }) => {
  if (store.get('notifications')) {
    new Notification({ title, body }).show()
    return true
  }
  return false
})

ipcMain.handle('tray:flash', () => {
  if (tray) {
    tray.setToolTip('StarForge - Test Tray!')
    setTimeout(() => {
      tray?.setToolTip(trayTooltip)
    }, 2000)
    return true
  }
  return false
})

ipcMain.handle('dialog:saveFile', async (_, { data, defaultName, filters }: { data: string; defaultName: string; filters?: { name: string; extensions: string[] }[] }) => {
  const result = await dialog.showSaveDialog(mainWindow!, {
    defaultPath: defaultName,
    filters: filters || [
      { name: 'JSON', extensions: ['json'] },
      { name: 'Tous les fichiers', extensions: ['*'] }
    ]
  })
  
  if (!result.canceled && result.filePath) {
    const fs = await import('fs')
    fs.writeFileSync(result.filePath, data, 'utf-8')
    return { success: true, path: result.filePath }
  }
  return { success: false }
})

ipcMain.handle('store:get', (_, key: string) => store.get(key))
ipcMain.handle('store:set', (_, key: string, value: unknown) => {
  store.set(key, value)
  return true
})

ipcMain.handle('app:getVersion', () => app.getVersion())
ipcMain.handle('app:getPlatform', () => process.platform)

app.whenReady().then(() => {
  createWindow()
  createTray()
  
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
