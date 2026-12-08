import { expect, test } from 'claude-code/testing'
import type { ConfigRow } from 'claude-code'

import { openedText, settingsText, subcommand } from '../hooks/command'

const row = (fields: Partial<ConfigRow> & Pick<ConfigRow, 'key' | 'label' | 'kind' | 'value'>): ConfigRow => ({
  provider: { plugin: 'shell-lens', tier: 'user' },
  isLocked: false,
  ...fields,
})

test('the arguments it takes, in any case and spacing; anything else is unknown', () => {
  expect(subcommand('')).toBe('')
  expect(subcommand('  Full ')).toBe('full')
  expect(subcommand('close')).toBe('close')
  expect(subcommand('settings')).toBe('settings')
  expect(subcommand('help')).toBe('help')
  expect(subcommand('hide')).toBeNull()
  expect(subcommand('full now')).toBeNull()
})

test("settings list each option's value with the /config line that changes it", () => {
  const text = settingsText([
    row({ key: 'theme', label: 'Theme', kind: 'choice', value: 'dark', provider: { plugin: 'engine', tier: 'core' } }),
    row({ key: 'shell-lens.openAtStart', label: 'Open the pane at start', kind: 'boolean', value: true }),
    row({ key: 'shell-lens.explain', label: 'Model explanation', kind: 'choice', value: 'complex', options: ['complex', 'always', 'off'] }),
    row({ key: 'shell-lens.outputLines', label: 'Output lines', kind: 'choice', value: '15', isLocked: true }),
  ])
  expect(text.split('\n')).toEqual([
    'shell-lens options. Change one in /config, or type the line under it:',
    'Open the pane at start: on',
    '  /config shell-lens.openAtStart=false',
    'Model explanation: complex',
    '  /config shell-lens.explain=complex|always|off',
    'Output lines: 15 (set by your organization)',
  ])
})

test('settings of a plugin loaded from its folder are found under its inline name', () => {
  const text = settingsText([
    row({ key: 'shell-lens.transcript', label: 'Tool runs in the transcript', kind: 'choice', value: 'inline', options: ['compact', 'unfold', 'inline'], provider: { plugin: 'shell-lens@inline', tier: 'user' } }),
  ])
  expect(text).toMatch(/Tool runs in the transcript: inline\n {2}\/config shell-lens\.transcript=compact\|unfold\|inline/)
})

test('with no row of its own, settings point to /plugin', () => {
  expect(settingsText([])).toMatch(/set them with \/plugin/)
})

test('a pane opened but not drawn says why', () => {
  expect(openedText(false, { isPlaced: false, reason: 'no-surface: none attached' })).toBe('Bash pane opened, not shown yet: no-surface: none attached')
})
