import { expect, test } from 'claude-code/testing'

import { fileHref, linkPaths } from '../hooks/paths'

const paths = (text: string) => linkPaths(text, '/repo').filter(p => p.href !== null).map(p => [p.text, p.href])

test('paths with a folder and an extension, rooted paths, and a file at a line are links', async () => {
  expect(paths('src/app.ts:12:3 - error TS2304')).toEqual([['src/app.ts', 'file:///repo/src/app.ts']])
  expect(paths('wrote /tmp/out/report')).toEqual([['/tmp/out/report', 'file:///tmp/out/report']])
  expect(paths('at ./lib/x.js and ../up/y.md.')).toEqual([
    ['./lib/x.js', 'file:///repo/lib/x.js'],
    ['../up/y.md', 'file:///up/y.md'],
  ])
  expect(paths('main.go:40: undefined: foo')).toEqual([['main.go', 'file:///repo/main.go']])
})

test('URLs, flags, fractions, words with a slash and home paths are not', async () => {
  expect(paths('see https://example.com/a.ts')).toEqual([])
  expect(paths('--out=dist/a.js KEY=lib/b.js')).toEqual([])
  expect(paths('1/2 done, and/or later')).toEqual([])
  expect(paths('~/notes/a.md')).toEqual([])
  expect(paths('package.json')).toEqual([])
})

test('the pieces join back to the text', async () => {
  const text = 'M  src/a.ts, R  docs/b.md -> docs/c.md'
  expect(linkPaths(text, '/r').map(p => p.text).join('')).toBe(text)
})

test('a path with spaces or odd characters is encoded', async () => {
  expect(fileHref('a b/c#d.ts', '/my repo')).toBe('file:///my%20repo/a%20b/c#d.ts')
})
