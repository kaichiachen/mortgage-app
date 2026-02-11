import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    tailwindcss(),
  ],
  // 關鍵修改：
  // 1. command === 'build' (要上傳 GitHub 時): 使用 '/mortgage-app/'
  // 2. command === 'serve' (本地開發時): 強制使用 '/' 根目錄
  base: command === 'build' ? '/mortgage-app/' : '/',
}))
