import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
// Production builds are served from https://davidchick.com/GroceryPrices/
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? '/GroceryPrices/' : '/',
}))
