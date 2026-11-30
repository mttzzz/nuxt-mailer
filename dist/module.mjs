import { defineNuxtModule, createResolver, addServerImports, getNitroVersion } from '@nuxt/kit';

const DEFAULT_HOST = "127.0.0.1";
const DEFAULT_PORT = 587;
function assertNitroV3(nuxt) {
  if (getNitroVersion(nuxt) === 3) {
    return;
  }
  throw new Error(
    "[@mttzzz/nuxt-mailer] \u0432\u0435\u0440\u0441\u0438\u044F 1.x \u0440\u0430\u0431\u043E\u0442\u0430\u0435\u0442 \u0442\u043E\u043B\u044C\u043A\u043E \u043D\u0430 Nitro v3: \u0434\u043E\u0431\u0430\u0432\u044C\u0442\u0435 `nitro` \u0432 dependencies \u043F\u0440\u043E\u0435\u043A\u0442\u0430 (Nuxt \u0432\u044B\u0431\u0438\u0440\u0430\u0435\u0442 \u0441\u0435\u0440\u0432\u0435\u0440 \u043F\u043E package.json: `nitro` \u2014 Nitro v3, `nitropack` \u2014 Nitro v2). \u041D\u0430 Nitro v2 \u043E\u0441\u0442\u0430\u0432\u0430\u0439\u0442\u0435\u0441\u044C \u043D\u0430 0.2.x."
  );
}
const module$1 = defineNuxtModule({
  meta: {
    name: "@mttzzz/nuxt-mailer",
    configKey: "mailer",
    /* Серверный код модуля — только `nuxt/server` (send-mail.ts), поэтому `server: 'nuxt'`: слой совместимости Nitro v2
       его не трогает. */
    compatibility: { nuxt: ">=4.7.0", server: "nuxt" }
  },
  defaults: {},
  setup(opts, nuxt) {
    assertNitroV3(nuxt);
    const resolver = createResolver(import.meta.url);
    const existing = nuxt.options.runtimeConfig.mailer ?? {};
    nuxt.options.runtimeConfig.mailer = {
      host: opts.host ?? existing.host ?? DEFAULT_HOST,
      port: opts.port ?? existing.port ?? DEFAULT_PORT
    };
    addServerImports([{ name: "sendMail", from: { nuxt: resolver.resolve("./runtime/server/send-mail") } }]);
  }
});

export { module$1 as default };
