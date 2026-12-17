import { Box } from 'ink'
import { createElement, type ReactNode } from 'react'

// card.tsx's JSX compiles to bare h() and Fragment calls against globals Claude Code provides,
// and it may not declare or import them: the viewer provides the same two.
Object.assign(globalThis, {
  h: createElement,
  Fragment: ({ children }: { children?: ReactNode }) => createElement(Box, { flexDirection: 'column' }, children),
})
