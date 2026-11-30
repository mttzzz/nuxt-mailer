import { fileURLToPath } from 'node:url'

import { $fetch, setup } from '@nuxt/test-utils/e2e'
import { afterAll, describe, expect, it } from 'vitest'

import { startFakeSmtp } from '../helpers/fake-smtp'

/*
 * `sendMail` в собранном сервере Nitro v3 (fixture `basic`): модуль кладёт его в авто-импорты сервера, обработчик зовёт
 * без импорта, а адрес gateway приходит из runtime-конфига (`NUXT_MAILER_HOST` / `NUXT_MAILER_PORT`). Gateway —
 * поддельный SMTP из unit-тестов, настоящее письмо не уходит никуда. Сам nodemailer собирается в бандл сервера вместе с
 * модулем: если он на Nitro v3 не собирается или не стартует, падает этот тест.
 */
const smtp = await startFakeSmtp()

await setup({
  rootDir: fileURLToPath(new URL('../fixtures/basic', import.meta.url)),
  env: { NUXT_MAILER_HOST: '127.0.0.1', NUXT_MAILER_PORT: String(smtp.port) },
})

afterAll(async () => {
  await smtp.close()
})

describe('sendMail в собранном сервере Nitro v3', () => {
  it('авто-импорт: письмо доходит до gateway из runtime-конфига — конверт, тело, messageId', async () => {
    const { messageId } = await $fetch<{ messageId: string }>('/api/send', {
      method: 'POST',
      body: { to: 'b@y.com' },
    })

    expect(messageId).toBeTruthy()
    expect(smtp.messages).toHaveLength(1)
    const [message] = smtp.messages
    expect(message?.from).toBe('robot@example.com')
    expect(message?.to).toEqual(['b@y.com'])
    expect(message?.raw).toContain('Subject: =?UTF-8?')
    expect(message?.raw).toContain('<p>123456</p>')
  })
})
