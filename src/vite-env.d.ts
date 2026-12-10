/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SQUARE_APP_ID?: string;
  readonly VITE_SQUARE_LOCATION_ID?: string;
  readonly VITE_SQUARE_ENV?: "sandbox" | "production";
  readonly VITE_WORKER_SUBMIT_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare const __BUILD_SHA__: string;
declare const __BUILD_TIME__: string;
