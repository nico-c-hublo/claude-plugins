# claude-plugins

[![Sphinx: comprehension-checked](https://img.shields.io/badge/Sphinx-comprehension--checked-6f42c1)](#comprehension-checked-with-sphinx)

Claude Code plugins (mods and skills) by nico-c-hublo, published as one marketplace: route each prompt to the right model, vet plugins and MCP servers for malware before installing them, watch every shell command Claude runs, and name sessions after their topic. Each plugin lives in its own folder under `plugins/`, with a README of its own.

| Plugin | What it does |
| --- | --- |
| [session-shepherd](plugins/session-shepherd) | Names each session after its topic, offers to go back to a session of the same name, and labels the herdr workspace or tmux window. |
| [pignon](plugins/pignon) | Routes each prompt to the right Claude model and effort level (Haiku, Sonnet or Opus), with a cache-aware switching policy. |
| [vetting](plugins/vetting) | Vets a plugin, extension, mod, agent skill, MCP server or package for malware and data leakage before you install it, without running any of it. |
| [shell-lens](plugins/shell-lens) | A live pane of every shell command Claude and its subagents run: each step explained in plain words, and its output as the terminal would show it. |

## Install

At the prompt of a terminal session, with the plugin's name:

```
/plugin install <plugin> --marketplace nico-c-hublo/claude-plugins
```

Answer `y` to add the marketplace, then pick a scope (user scope loads it in every session). Once the marketplace is added, `/plugin` lists every plugin in it.

From a shell:

```
claude plugin install <plugin> --marketplace nico-c-hublo/claude-plugins
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `nico-c-hublo/claude-plugins`, then Add plugin.

## Working on a plugin

Add your clone as a local marketplace once, and install from it:

```
claude plugin marketplace add <path to this clone>
claude plugin install <plugin>@nico-c
```

A plugin installed this way is read from the clone itself: edit it, run `/reload-plugins`, and the session runs the new code, with no reinstall or version bump.

Check a plugin from its folder:

```
claude plugin validate plugins/<plugin>
claude plugin test plugins/<plugin>
```

## Comprehension-checked with Sphinx

Every push to this repository, on any branch, passes through [Sphinx](https://github.com/parthh01/sphinx): before Git sends the change, its author answers questions about what it does, and the push goes through only on correct answers. The policy is in [`.sphinxconfig`](.sphinxconfig). A pushed commit that passed carries a `sphinx/understanding` status on GitHub, such as "Sphinx stamped · 2 questions, 2 first try", and each pull request shows a **Sphinx** check with the result for its latest commit.
