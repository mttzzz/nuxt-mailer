import * as nuxt_schema from 'nuxt/schema';

interface ModuleOptions {
    host?: string;
    port?: number;
}
declare const _default: nuxt_schema.NuxtModule<ModuleOptions, ModuleOptions, false>;

declare module 'nuxt/schema' {
    interface RuntimeConfig {
        mailer: {
            host: string;
            port: number;
        };
    }
}

export { _default as default };
export type { ModuleOptions };
