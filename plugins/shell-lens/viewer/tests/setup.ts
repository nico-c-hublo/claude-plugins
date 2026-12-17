// React's development build warns about keys: card.tsx writes lists as Claude Code's JSX takes them.
process.env.NODE_ENV = 'production'
await import('../src/globals')

export {}
