// Builds viewer.js, committed: Claude Code installs no dependencies for a plugin, so the bundle
// carries Ink and React. CI rebuilds it and fails when the committed one differs.
import { join } from 'node:path'

const here = import.meta.dir
// The bundle names each module by its path from the current folder: the same folder each time,
// wherever the build is started, keeps it the same.
process.chdir(join(here, '..'))

// Ink imports React DevTools only under DEV=true, once it finds them installed; a bundle inlines
// that import, so it gets an empty module in their place.
const noDevtools: Bun.BunPlugin = {
  name: 'no-devtools',
  setup(build) {
    build.onResolve({ filter: /^react-devtools-core$/ }, () => ({ path: 'react-devtools-core', namespace: 'stub' }))
    build.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export default {}', loader: 'js' }))
  },
}

const result = await Bun.build({
  entrypoints: [join(here, 'src/main.ts')],
  root: join(here, '..'),
  target: 'node',
  format: 'esm',
  // card.tsx's JSX is written against Claude Code's globals; the plugin's tsconfig says so through
  // a file Claude Code writes and git ignores, so the build says it again.
  jsx: { runtime: 'classic', factory: 'h', fragment: 'Fragment' },
  define: { 'process.env.NODE_ENV': '"production"' },
  // Drops React's development build; names and whitespace stay, so the bundle can be read.
  minify: { syntax: true },
  plugins: [noDevtools],
  banner: '// Built by plugins/shell-lens/viewer/build.ts from viewer/src and hooks/card.tsx: do not edit.',
})

if (!result.success) {
  for (const log of result.logs) console.error(log)
  process.exit(1)
}
await Bun.write(join(here, 'viewer.js'), result.outputs[0]!)
