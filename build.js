import { build } from 'esbuild'
import { cp } from 'node:fs/promises'
await cp('public', 'dist', { recursive: true })
await build({
  entryPoints: ['src/app.tsx'],
  bundle: true,
  outdir: 'dist',
  minify: true,
  jsx: 'automatic',
})
