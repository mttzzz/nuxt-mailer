import { defineEventHandler, readBody } from 'nuxt/server'

/* `sendMail` — без импорта: в авто-импорты сервера его кладёт сам модуль (`addServerImports`). */
export default defineEventHandler(async (event) => {
  const { to } = await readBody<{ to: string }>(event)
  return await sendMail({ from: 'robot@example.com', to, subject: 'Код входа', text: '123456', html: '<p>123456</p>' })
})
