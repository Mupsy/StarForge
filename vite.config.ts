import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig(async ({ mode }) => {
  const plugins = [react()]

  // Only load electron plugins when in electron mode
  const isElectron = mode === 'electron' || process.env.ELECTRON === 'true'
  
  if (isElectron) {
    try {
      const electron = (await import('vite-plugin-electron')).default
      const renderer = (await import('vite-plugin-electron-renderer')).default
      plugins.push(
        electron([
          {
            entry: 'electron/main.ts',
            vite: {
              build: {
                outDir: 'dist-electron',
                rollupOptions: {
                  external: ['electron', 'electron-store', '@sentry/electron', 'fs', 'path'],
                  output: {
                    format: 'cjs',
                    entryFileNames: '[name].js'
                  }
                }
              }
            }
          },
          {
            entry: 'electron/preload.ts',
            onstart(options) {
              options.reload()
            },
            vite: {
              build: {
                outDir: 'dist-electron',
                rollupOptions: {
                  external: ['electron'],
                  output: {
                    format: 'cjs',
                    entryFileNames: '[name].js'
                  }
                }
              }
            }
          }
        ]),
        renderer()
      )
    } catch (e) {
      console.log('Electron plugins not available, running in web mode')
    }
  }

  return {
    plugins,
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src')
      }
    },
    define: {
      // Expose Supabase env vars from system to import.meta.env
      'import.meta.env.SUPABASE_URL': JSON.stringify(process.env.SUPABASE_URL),
      'import.meta.env.SUPABASE_ANON_KEY': JSON.stringify(process.env.SUPABASE_ANON_KEY),
    },
    build: {
      outDir: 'dist'
    }
  }
})
