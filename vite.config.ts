import { defineConfig } from 'vitest/config';
export default defineConfig({
  base: './',
  build: { chunkSizeWarningLimit: 1500 },
  // Arbeitskopien und Bauergebnisse im Ordner sollen das laufende Spiel nicht neu laden
  server: { port: 5190, watch: { ignored: ['**/.claude/**', '**/dist/**', '**/e2e-bilder/**'] } },
  test: { include: ['tests/**/*.test.ts'] },
});
