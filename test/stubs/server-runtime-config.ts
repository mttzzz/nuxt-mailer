/*
 * Заглушка `nuxt/internal/server-runtime-config` для unit-тестов `send-mail.ts` (подключена через vitest.config.ts):
 * настоящий `nuxt/server` берёт runtime-конфиг у виртуального модуля сборки сервера, которого вне сборки нет.
 * `useRuntimeConfig` из `nuxt/server` в тестах настоящий — подменён только источник конфига. Тест, которому нужен свой
 * хост и порт gateway, подменяет модуль целиком (`vi.doMock`, см. send-mail.smtp.test.ts).
 */
export function useRuntimeConfig() {
  return { mailer: { host: 'gw-host', port: 587 } }
}
