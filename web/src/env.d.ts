/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Set by Amplify for the dev server and every build; inlined by vite.config.ts. Empty when there is no backend. */
  readonly AMPLIFY_BACKEND_URL: string;
  readonly AMPLIFY_BACKEND_PUBLISHABLE_KEY: string;
}
