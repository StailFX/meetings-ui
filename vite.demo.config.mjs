import { defineConfig } from 'vite';

export default defineConfig({
  root: 'demo',
  esbuild: { jsx: 'automatic', jsxImportSource: '@emotion/react' },
});
