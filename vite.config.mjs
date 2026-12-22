import { defineConfig } from 'vite';
import { resolve } from 'node:path';

const external = [/^react(\/.*)?$/, /^react-dom(\/.*)?$/, /^@emotion\//];

export default defineConfig({
  esbuild: { jsx: 'automatic', jsxImportSource: '@emotion/react' },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: true,
    minify: false,
    lib: {
      entry: {
        index: resolve(import.meta.dirname, 'src/index.ts'),
        api: resolve(import.meta.dirname, 'src/api/index.ts'),
        runtime: resolve(import.meta.dirname, 'src/runtime/index.ts'),
      },
      formats: ['es', 'cjs'],
      fileName: (format, entryName) => `${entryName}.${format === 'es' ? 'js' : 'cjs'}`,
    },
    rollupOptions: {
      external,
      output: { exports: 'named' },
    },
  },
});
