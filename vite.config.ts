import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { aiApi } from './server/vite-plugin'

export default defineConfig({
  plugins: [react(), aiApi()],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
})
