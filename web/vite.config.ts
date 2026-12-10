import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Amplify sets these two for the dev server and for every build. Both are
// safe in browser code; they are inlined here because Vite only exposes
// VITE_-prefixed variables on its own.
const env = (name: string) => JSON.stringify(process.env[name] ?? '');

export default defineConfig({
  plugins: [react()],
  // `aws amplifygen3 local run` passes the port it trusts as PORT.
  server: {
    fs: { allow: ['..'] },
    ...(process.env.PORT ? { port: Number(process.env.PORT), strictPort: true } : {}),
  },
  define: {
    'import.meta.env.AMPLIFY_BACKEND_URL': env('AMPLIFY_BACKEND_URL'),
    'import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY': env('AMPLIFY_BACKEND_PUBLISHABLE_KEY'),
  },
});
