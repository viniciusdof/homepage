/// <reference types="astro/client" />

// `wrangler types` runs with --include-runtime=false (see package.json "cf-typegen") so that
// worker-configuration.d.ts only ships the binding-derived `Env` interface. The full runtime
// types declare a global `interface Element` (Cloudflare's HTMLRewriter API) that merges with
// and corrupts lib.dom's `Element`/`ParentNode.append` typing across the whole project. This
// module augmentation restores just the `env` export we actually need from `cloudflare:workers`.
declare module "cloudflare:workers" {
  export const env: Env;
}
