/// <reference types="vite/client" />

declare module '*.svg' {
  const content: any;
  export default content;
}

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_APP_NAME?: string;
  readonly VITE_APP_TAGLINE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

