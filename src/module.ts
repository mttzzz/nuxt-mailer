import { addServerImports, createResolver, defineNuxtModule, getNitroVersion } from '@nuxt/kit'
import type { Nuxt } from 'nuxt/schema'

export interface ModuleOptions {
  /* SMTP-хост mailer-gateway. По умолчанию внутрикластерный ClusterIP.
     Оверрайд рантайм-энвой NUXT_MAILER_HOST. */
  host?: string
  /* SMTP-порт gateway (по умолчанию 587). Оверрайд NUXT_MAILER_PORT. */
  port?: number
}

/* Generic-дефолты (модуль публичный, без внутренней инфры). Реальный gateway-host каждый проект
   задаёт через NUXT_MAILER_HOST в своём окружении. */
const DEFAULT_HOST = '127.0.0.1'
const DEFAULT_PORT = 587

/* 1.x работает только на Nitro v3 (Nuxt 4.7+ с `nitro` в dependencies проекта или Nuxt 5). Хост на Nitro v2
   (`nitropack`) останавливает сборку здесь, а не молча остаётся без `sendMail` (Nuxt по умолчанию лишь отключает модуль с
   несовместимой `meta.compatibility` и пишет предупреждение). Мажор Nitro Nuxt берёт из package.json проекта: `nitro` —
   v3, `nitropack` — v2. Проверка здесь, а не `meta.compatibility.nitro`: Nuxt < 5 сверяет это поле с версией
   `nitropack`, если проект его видит (`@nuxt/kit`, compatibility.ts: «a nuxt <5 host always builds with nitropack»), и
   на хосте с Nitro v3 даёт ложный отказ (проверено на Nuxt 4.7.0: «currently using 2.14.0»). */
function assertNitroV3(nuxt: Nuxt): void {
  if (getNitroVersion(nuxt) === 3) {
    return
  }
  throw new Error(
    '[@mttzzz/nuxt-mailer] версия 1.x работает только на Nitro v3: добавьте `nitro` в dependencies проекта ' +
      '(Nuxt выбирает сервер по package.json: `nitro` — Nitro v3, `nitropack` — Nitro v2). ' +
      'На Nitro v2 оставайтесь на 0.2.x.',
  )
}

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: '@mttzzz/nuxt-mailer',
    configKey: 'mailer',
    /* Серверный код модуля — только `nuxt/server` (send-mail.ts), поэтому `server: 'nuxt'`: слой совместимости Nitro v2
       его не трогает. */
    compatibility: { nuxt: '>=4.7.0', server: 'nuxt' },
  },
  defaults: {},
  setup(opts, nuxt) {
    assertNitroV3(nuxt)
    const resolver = createResolver(import.meta.url)

    /* Server-only runtimeConfig.mailer — host/port оверрайдятся NUXT_MAILER_HOST / NUXT_MAILER_PORT
       (Nuxt мапит env только на объявленные ключи, поэтому объявляем их с дефолтами). */
    const existing = (nuxt.options.runtimeConfig.mailer ?? {}) as { host?: string; port?: number }
    nuxt.options.runtimeConfig.mailer = {
      host: opts.host ?? existing.host ?? DEFAULT_HOST,
      port: opts.port ?? existing.port ?? DEFAULT_PORT,
    }

    /* Авто-импорт sendMail в серверном контексте всех проектов: единый путь отправки. */
    addServerImports([{ name: 'sendMail', from: { nuxt: resolver.resolve('./runtime/server/send-mail') } }])
  },
})

declare module 'nuxt/schema' {
  interface RuntimeConfig {
    mailer: { host: string; port: number }
  }
}
