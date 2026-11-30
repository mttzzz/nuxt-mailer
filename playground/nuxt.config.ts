export default defineNuxtConfig({
  modules: ['../src/module'],
  /* Нативный Nitro v3: слой совместимости с Nitro v2 выключен — модуль на нём не держится. */
  nitroLegacy: false,
  mailer: {},
  devtools: { enabled: false },
})
