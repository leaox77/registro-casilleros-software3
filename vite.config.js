import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    // Reporte en formato JUnit XML (el mismo que genera JUnit en Java)
    reporters: ['default', 'junit'],
    outputFile: { junit: 'reports/junit.xml' },
    coverage: { include: ['src/modulos/**'], reporter: ['text', 'html'] },
  },
})
