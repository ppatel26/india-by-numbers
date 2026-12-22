import { createRequire } from 'node:module'

const args = process.argv.slice(2)
if (args.includes('--help')) {
  console.log('pnpm editorial [pilot ID ...] | packet <public chart slug>')
  process.exit(0)
}

// Use the same module loader as the site tests (including import.meta.glob).
const { createServer } = await import(createRequire(import.meta.resolve('vitest')).resolve('vite'))
const server = await createServer({
  resolve: { alias: { '~': process.cwd() + '/src' } },
  server: { middlewareMode: true, watch: null, hmr: false },
  appType: 'custom', optimizeDeps: { noDiscovery: true },
})
try {
  const { run } = await server.ssrLoadModule('/pipeline/editorial/build.ts')
  await run(args)
} finally {
  await server.close()
}
