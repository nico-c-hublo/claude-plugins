# claude-plugins

## Coding standards

### Comments

Code is self-describing: names carry intent, small functions name the steps, types describe the shapes. A comment that restates the code or labels a section becomes a name instead: rename or extract until the code reads on its own.

A comment earns its place by saying *why*, which the code cannot: a constraint from outside (an API limit, a platform quirk, a measured number), a trade-off that was weighed, an invariant that holds somewhere other than where it is used. Keep it to a line or two, above the code it explains. The story of a change belongs in its commit message.

Shebangs and tool directives (`eslint-disable`, `@ts-expect-error`, `noqa`, `shellcheck`) are configuration, outside this rule.
