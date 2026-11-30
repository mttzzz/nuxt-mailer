import { fileURLToPath } from 'node:url'

import { loadNuxt } from '@nuxt/kit'
import { describe, expect, it } from 'vitest'

/*
 * Что setup модуля кладёт в настоящий Nuxt (`loadNuxt` поднимает конфиг и запускает setup без сборки): runtime-конфиг
 * gateway и отказ на хосте с Nitro v2. Авто-импорт `sendMail` в сервер и письмо в собранном сервере проверяет
 * e2e/send-mail.test.ts, сам `sendMail` — send-mail.test.ts и send-mail.smtp.test.ts.
 */
const FIXTURE = fileURLToPath(new URL('fixtures/basic', import.meta.url))

function loadFixture(overrides: Record<string, unknown> = {}) {
  return loadNuxt({ cwd: FIXTURE, overrides: { devtools: { enabled: false }, telemetry: false, ...overrides } })
}

describe('модуль: runtime-конфиг gateway', { timeout: 60_000 }, () => {
  it('без опций — generic-дефолты: 127.0.0.1:587', async () => {
    const nuxt = await loadFixture()
    try {
      expect(nuxt.options.runtimeConfig.mailer).toEqual({ host: '127.0.0.1', port: 587 })
    } finally {
      await nuxt.close()
    }
  })

  it('опции модуля host и port попадают в runtime-конфиг', async () => {
    const nuxt = await loadFixture({ mailer: { host: 'gw.internal', port: 2525 } })
    try {
      expect(nuxt.options.runtimeConfig.mailer).toEqual({ host: 'gw.internal', port: 2525 })
    } finally {
      await nuxt.close()
    }
  })
})

describe('модуль: хост на Nitro v2', { timeout: 60_000 }, () => {
  it('setup падает и объясняет, что делать, а не молча остаётся без sendMail', async () => {
    await expect(loadFixture({ _nitroMajor: 2 })).rejects.toThrow(/только на Nitro v3.*`nitro`.*0\.2\.x/u)
  })
})
