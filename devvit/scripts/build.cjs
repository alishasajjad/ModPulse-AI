const esbuild = require('esbuild')
const path = require('path')
const fs = require('fs')

const watch = process.argv.includes('--watch')
const outdir = path.join(__dirname, '..', 'dist', 'server')
const entry = path.join(__dirname, '..', 'src', 'server', 'index.js')

fs.mkdirSync(outdir, { recursive: true })

const ctx = {
  entryPoints: [entry],
  bundle: true,
  platform: 'node',
  target: 'node18',
  format: 'cjs',
  outfile: path.join(outdir, 'index.cjs'),
  external: [],
  sourcemap: true,
  logLevel: 'info',
}

const run = async () => {
  if (watch) {
    const w = await esbuild.context(ctx)
    await w.watch()
    console.log('[devvit] Watching server bundle…')
  } else {
    await esbuild.build(ctx)
    console.log('[devvit] Server bundle → dist/server/index.cjs')
  }
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
