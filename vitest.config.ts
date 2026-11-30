import { fileURLToPath } from 'node:url'

import { defineConfig } from 'vitest/config'

function stub(file: string): string {
  return fileURLToPath(new URL(`test/stubs/${file}`, import.meta.url))
}

export default defineConfig({
  test: {
    environment: 'node',
    /* Алиасы действуют только на то, что Vite обрабатывает сам: пакет `nuxt` по умолчанию вынесен во внешние зависимости
       и грузится Node'ом напрямую. Портативная часть сервера (`nuxt/server`) инлайнится, чтобы её импорты виртуальных
       модулей сборки прошли через алиасы ниже. */
    server: { deps: { inline: [/[\\/]nuxt[\\/]dist[\\/]server[\\/]/u] } },
  },
  resolve: {
    alias: {
      /* Эти два модуля живут только внутри собранного сервера Nuxt (send-mail.ts → `nuxt/server`). */
      'nuxt/internal/server-runtime-config': stub('server-runtime-config.ts'),
      'nuxt/internal/server-app-config': stub('server-app-config.ts'),
    },
  },
})
