> **Архив. Заменён на [@mttzzz/nuxt-stack](https://github.com/mttzzz/nuxt-stack).** Новых версий не будет, выпущенные теги продолжают ставиться.
>
> `sendMail` → `createMailer(() => gatewayTransport(…))` из `@mttzzz/nuxt-stack/mail`. Автоимпорта там нет, настройки передаёт проект.

# @mttzzz/nuxt-mailer

Nuxt module (Nuxt 4.7+, Nitro v3 only): единый путь отправки email через SMTP-gateway `mailer.pushka.biz`.

## Установка

```
bun add github:mttzzz/nuxt-mailer#main
```

`nuxt.config.ts`:

```ts
export default defineNuxtConfig({ modules: ['@mttzzz/nuxt-mailer'] })
```

### Требования (с 1.0.0)

Версия 1.x работает только на **Nitro v3**: Nuxt ≥ 4.7 с `nitro` в `dependencies` проекта (или Nuxt 5, где Nitro v3 — штатный
сервер). Nuxt выбирает сервер по `package.json` проекта: `nitro` — Nitro v3, `nitropack` — Nitro v2. На хосте с Nitro v2
`setup` модуля бросает ошибку с этим объяснением — модуль не остаётся молча без `sendMail`. На Nuxt < 4.7 модуль
отключает сам Nuxt с предупреждением о несовместимости (ошибкой оно становится с
`experimental.enforceModuleCompatibility: true`). Для Nitro v2 оставайтесь на 0.2.x (`github:mttzzz/nuxt-mailer#v0.2.0`).

Серверный код модуля — один файл на портативном `nuxt/server` (`useRuntimeConfig`), без `nitropack/runtime`, `#imports`
и слоя совместимости `nitroLegacy`; в `meta.compatibility` заявлено `nuxt: '>=4.7.0'` и `server: 'nuxt'`.

### Миграция с 0.x

От проекта модуль не требует ничего, кроме новой версии: ключ конфига `mailer`, переменные окружения, авто-импорт
`sendMail` и импорт `@mttzzz/nuxt-mailer/server` прежние. Внутри `sendMail` читает конфиг через `useRuntimeConfig` из
`nuxt/server` (в 0.x — `nitropack/runtime`), `nitropack` из devDependencies ушёл. Тип `runtimeConfig.mailer`
(`{ host: string; port: number }`) объявлен в `nuxt/schema`.

## Использование (server)

`sendMail` авто-импортится в серверном контексте (его регистрирует `addServerImports`), а явный импорт — из подпути
`@mttzzz/nuxt-mailer/server`:

```ts
import { sendMail } from '@mttzzz/nuxt-mailer/server' // можно и без импорта

const { messageId } = await sendMail({ from, to, subject, html, text })
```

Бросает на ошибке отправки. Gateway сам роутит по провайдерам (приоритет+квоты), штампует
from домена провайдера и трекает доставку.

## Отмена отправки

`signal` (`AbortSignal`, nodemailer ≥ 10.5) отменяет отправку: письмо, ещё стоящее в очереди пула, снимается с очереди,
а соединение, по которому оно уже уходит, закрывается — зависший gateway не держит сокет до таймаутов nodemailer
(2 минуты на соединение, 10 минут тишины). Отправка падает ошибкой с `code: 'EABORT'` и `name: 'AbortError'`,
причина сигнала лежит в `cause` (у `AbortSignal.timeout()` это `TimeoutError`):

```ts
try {
  await sendMail({ from, to, subject, html, signal: AbortSignal.timeout(20_000) })
} catch (error) {
  if (error instanceof Error && 'code' in error && error.code === 'EABORT') {
    // gateway не ответил за 20 секунд
  }
}
```

Отмена не доказывает, что gateway письмо не принял: сигнал мог сработать уже после DATA, и повтор отправки тогда даст
второе письмо (доставка at-least-once).

## Конфиг

Хост/порт SMTP-gateway из окружения (дефолты generic):

- `NUXT_MAILER_HOST` — адрес gateway (дефолт `127.0.0.1`; задайте свой в env проекта);
- `NUXT_MAILER_PORT` — порт (дефолт `587`).

Те же значения задаются опциями модуля (`mailer: { host, port }` в `nuxt.config.ts`); переменные окружения перекрывают
их. Nitro v3 приводит значение переменной к типу дефолта, поэтому порт — число, а не строка.

## Разработка

```
bun install
bun run prepare:types   # .nuxt модуля и playground: без них не работают lint и typecheck
bun run lint && bun run fmt:check && bun run test:types && bun run test
bun run build           # пересобрать dist/
```

`dist/` лежит в git: потребитель берёт пакет с GitHub, а `prepack` для такой зависимости не запускается. Поменяли
`src/` — пересоберите и закоммитьте `dist/`. CI (`.github/workflows/ci.yml`) падает, если `dist/` не совпадает со
сборкой из `src/`.

Сервер playground и фикстур — Nitro v3: `nitro` (точная версия, RC выходят с датой в патче) лежит в `devDependencies`
корня (его видят фикстуры без своего `package.json`) и в `dependencies` playground, а `nitroLegacy: false` в их
`nuxt.config.ts` проверяет, что модуль не опирается на слой совместимости с Nitro v2. Unit-тесты берут настоящий
`nuxt/server`: заглушены только виртуальные модули конфига (`vitest.config.ts`, `test/stubs/`). Письмо в собранном
сервере проверяет `test/e2e/send-mail.test.ts`: fixture `basic` собирается Nitro v3, а gateway — поддельный SMTP из
`test/helpers/fake-smtp.ts`.
