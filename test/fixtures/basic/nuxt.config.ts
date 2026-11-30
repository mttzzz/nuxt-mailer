import MyModule from '../../../src/module'

/* Нативный Nitro v3: слой совместимости с Nitro v2 выключен — модуль на нём не держится. Пресет `node-server` задан явно:
   e2e (`@nuxt/test-utils`) запускает собранный сервер Node'ом, а при сборке под Bun (`bun --bun run test`) Nitro выбрал бы
   пресет `bun` и сервер не стартовал бы. */
export default defineNuxtConfig({
  modules: [MyModule],
  nitroLegacy: false,
  nitro: { preset: 'node-server' },
  ssr: false,
  compatibilityDate: '2025-10-25',
})
