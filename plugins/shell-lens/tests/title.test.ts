import { expect, test } from 'claude-code/testing'

import type { BashCall } from '../types'
import { commandTitle, titleOf, titleParts } from '../hooks/title'

const REPO = '/Users/me/monorepo/work3'

const call = (command: string, description = '', cwd?: string): BashCall => ({
  id: 'toolu_1',
  agentId: null,
  description,
  command,
  ...(cwd === undefined ? {} : { cwd }),
  startedAt: 0,
  endedAt: null,
  status: 'ok',
  exitCode: null,
  stdout: '',
  stderr: '',
  note: '',
  backgroundPath: null,
  ai: null,
})

test('the description is the title, as written', () => {
  expect(titleParts(call(`cd ${REPO}/apps\nnpm test`, 'Run the tests'), REPO)).toEqual({ dir: null, text: 'Run the tests' })
})

test('without one, a cd on its own line to the session folder is skipped and not named', () => {
  const command = `cd ${REPO}\ngit grep -n "class Unexpected" -- apps/nest | head -80\necho done`
  expect(commandTitle(command, REPO)).toEqual({ dir: null, text: 'git grep -n "class Unexpected" -- apps/nest | head -80' })
})

test('a cd joined by && or ; is skipped the same way, a trailing slash or ./ included', () => {
  expect(commandTitle(`cd ${REPO}/ && git status`, REPO)).toEqual({ dir: null, text: 'git status' })
  expect(commandTitle(`cd ${REPO}/.; git status`, REPO)).toEqual({ dir: null, text: 'git status' })
  expect(commandTitle(`cd ${REPO} && \\\n  git status`, REPO)).toEqual({ dir: null, text: 'git status' })
})

test('a comment after the cd, on its line or the next, is stepped over too; Windows line ends as well', () => {
  expect(commandTitle(`cd ${REPO} # the repo\ngit status`, REPO)).toEqual({ dir: null, text: 'git status' })
  expect(commandTitle(`cd ${REPO}\n# what changed\n\ngit status`, REPO)).toEqual({ dir: null, text: 'git status' })
  expect(commandTitle(`cd ${REPO}\r\ngit status\r\nls`, REPO)).toEqual({ dir: null, text: 'git status' })
  expect(commandTitle(`cd ${REPO}\n# nothing to run`, REPO)).toEqual({ dir: null, text: '# nothing to run' })
})

test('without a cd, the title is the first command line, past blank lines and comments', () => {
  expect(commandTitle('\n# list the sources\nls src', REPO)).toEqual({ dir: null, text: 'ls src' })
})

test('a cd into another folder names it: relative under the session folder, absolute elsewhere', () => {
  expect(commandTitle(`cd ${REPO}/apps/front && npm test`, REPO)).toEqual({ dir: 'apps/front', text: 'npm test' })
  expect(commandTitle('cd apps/front\nnpm test', REPO)).toEqual({ dir: 'apps/front', text: 'npm test' })
  expect(commandTitle('cd /Users/me/monorepo/work4 && git log', REPO)).toEqual({ dir: '/Users/me/monorepo/work4', text: 'git log' })
  expect(commandTitle('cd .. && ls', REPO)).toEqual({ dir: '/Users/me/monorepo', text: 'ls' })
})

test('several leading cds are followed one after the other', () => {
  expect(commandTitle(`cd ${REPO} && cd apps\ncd front; npm test`, REPO)).toEqual({ dir: 'apps/front', text: 'npm test' })
  expect(commandTitle(`cd apps && cd ${REPO}\nls`, REPO)).toEqual({ dir: null, text: 'ls' })
})

test('a quoted target is read without its quotes', () => {
  expect(commandTitle(`cd "${REPO}/My Docs" && ls`, REPO)).toEqual({ dir: 'My Docs', text: 'ls' })
  expect(commandTitle(`cd '${REPO}' && ls`, REPO)).toEqual({ dir: null, text: 'ls' })
})

test('a target only the shell can expand is shown as written', () => {
  expect(commandTitle('cd "$(git rev-parse --show-toplevel)" && ls', REPO)).toEqual({ dir: '"$(git rev-parse --show-toplevel)"', text: 'ls' })
  expect(commandTitle('cd $HOME/src && ls', REPO)).toEqual({ dir: '$HOME/src', text: 'ls' })
  expect(commandTitle('cd ~ && ls', REPO)).toEqual({ dir: '~', text: 'ls' })
  expect(commandTitle('cd; ls', REPO)).toEqual({ dir: '~', text: 'ls' })
  expect(commandTitle('cd ~/src && cd app && ls', REPO)).toEqual({ dir: '~/src/app', text: 'ls' })
})

test('a command that is only a cd, or a cd the title cannot step over, keeps its first line', () => {
  expect(commandTitle(`cd ${REPO}`, REPO)).toEqual({ dir: null, text: `cd ${REPO}` })
  expect(commandTitle(`cd ${REPO}\n\n`, REPO)).toEqual({ dir: null, text: `cd ${REPO}` })
  expect(commandTitle('cd app || exit 1\nls', REPO)).toEqual({ dir: null, text: 'cd app || exit 1' })
  expect(commandTitle('cd -P app && ls', REPO)).toEqual({ dir: null, text: 'cd -P app && ls' })
  expect(commandTitle('cd app 2>/dev/null && ls', REPO)).toEqual({ dir: null, text: 'cd app 2>/dev/null && ls' })
})

test('only a leading cd is skipped: one later in the command stays in the title', () => {
  expect(commandTitle('git fetch && cd app && ls', REPO)).toEqual({ dir: null, text: 'git fetch && cd app && ls' })
  expect(commandTitle('cdk deploy', REPO)).toEqual({ dir: null, text: 'cdk deploy' })
})

test('a call is read against the folder it ran in, the session folder only when it kept none', () => {
  const command = `cd ${REPO}/apps && npm test`
  expect(titleParts(call(command, '', `${REPO}/apps`), REPO)).toEqual({ dir: null, text: 'npm test' })
  expect(titleParts(call(command, '', REPO), '/elsewhere')).toEqual({ dir: 'apps', text: 'npm test' })
  expect(titleParts(call(command), REPO)).toEqual({ dir: 'apps', text: 'npm test' })
})

test('the title as one string puts the folder first, as a prompt does', () => {
  expect(titleOf(call(`cd ${REPO}/apps/front && npm test`), REPO)).toBe('apps/front $ npm test')
  expect(titleOf(call(`cd ${REPO}\nnpm test`), REPO)).toBe('npm test')
})
