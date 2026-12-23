import { resolve } from 'path'
import { defineConfig } from 'vite'

export default defineConfig({
  base: '/wedding-site/',
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        dresscode: resolve(import.meta.dirname, 'dresscode.html'),
        rsvp: resolve(import.meta.dirname, 'rsvp.html'),
      },
    },
  },
})
