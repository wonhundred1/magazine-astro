/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** AdSense client id, e.g. ca-pub-1164265543802641. Empty = ads disabled. */
  readonly PUBLIC_ADSENSE_CLIENT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
