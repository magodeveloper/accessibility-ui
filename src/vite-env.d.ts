/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_GATEWAY_URL: string;
  readonly VITE_GATEWAY_URL: string;
  readonly VITE_ENCRYPTION_KEY: string;
  readonly VITE_NODE_ENV: string;
  readonly VITE_DEBUG: string;
  readonly VITE_APP_VERSION: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
