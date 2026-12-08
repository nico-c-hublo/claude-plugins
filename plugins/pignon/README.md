# pignon

A Claude Code mod that shifts to the right model for each prompt, the way a bike changes sprocket (*pignon*), so you don't spend all day on Opus. The routing policy descends from [pi-pignon](https://github.com/nico-c-hublo/pi-pignon).

- **A small decider judges each prompt.** On the first model request of a turn, Haiku (low effort) answers how hard the task is, whether it needs exploring the codebase, and how sure it is. Bare acknowledgements ("yes", "go ahead", "vas-y") keep the current tier without asking anyone. Or the judge is [a model on your Mac](#a-local-decider): then the prompt goes to Claude only.
- **Your session runs on the tier's model and effort.** Every main-loop request of the turn is sent with that tier's model and effort, tool steps included. Subagents keep their own settings.
- **Switching is cache-aware.** Upgrades need confidence ≥ 0.5; downgrades need ≥ 0.85 (≥ 0.7 for the local model, whose probabilities are lower and calibrated) and a 2-prompt cooldown. Leaving the session's own model or effort is not a switch back, so a downgrade from it skips the cooldown. A hard prompt on a session at Opus/high counts as a downgrade: it lowers the effort to medium if it clears the downgrade bar. A change of model drops the prompt cache, so past 60k tokens of context a downgrade to another model is refused, and past 100k an upgrade is too. A change of effort alone keeps the cache and is not held (see [the measurement](#the-judges-against-what-the-turn-took)). When the cache is gone anyway, after a compaction or an idle gap longer than its lifetime, the guards and the cooldown are lifted for the next prompt (see [below](#when-the-cache-is-cold)).
- **It says what routing saves.** When a turn ends, its requests, its duration and its cost at list price go on its decision, against what the session model would have charged, and `/pignon stats` sums them with the turns where the tier fell short (see [below](#what-routing-costs-and-saves)).

| Tier | Model / effort | For |
| --- | --- | --- |
| trivial | haiku / low | mechanical edits, renames, single lookups (moves up to standard when it must explore) |
| standard | sonnet / medium | localized changes, routine features and tests, explaining code |
| hard | opus / medium | multi-step investigations, unclear bugs, cross-cutting design |

The table and thresholds live in [`hooks/policy.ts`](hooks/policy.ts).

## Status: measuring

pignon 0.1.5 is in a measurement phase. It routes, but nobody has yet checked its decisions on real prompts. What is known:

- **Shadow mode is the default and the place to be.** Decisions are shown and logged; nothing is switched.
- **The judges are unproven.** Haiku's confidence is its own estimate. The local model's 0.7 downgrade bar is provisional, and its published accuracy could not be reproduced (see [Limits](#limits)).
- **Training the local model on your prompts did not make it a judge.** Trained on 1,408 prompts labelled by Opus, it picks Opus's tier 61.5% of the time, against 74.6% for Haiku; see [What the training said](#what-the-training-said). Two untrained candidates did no better: vegaml (17.5%) and a classifier on a frozen Qwen3.5-0.8B (64.3%); see [Two judges without training](#two-judges-without-training). Nor did a classifier that reads the conversation, trained on another developer's sessions (57.0%), and giving a classifier trained on this corpus the conversation, or as much of the prompt as Haiku reads, changes nothing; see [A judge that reads the conversation](#a-judge-that-reads-the-conversation). Haiku is the judge to measure.
- **The hybrid judge is simulated, not built.** The stats score it from laya's and Haiku's verdicts; see [The hybrid, simulated](#the-hybrid-simulated).

### Setting up a measurement

1. Build the [local decider](#a-local-decider) (`/pignon setup`). With Haiku alone there is only one judge, so nothing to compare and no hybrid to simulate.
2. Turn on the decision log and the oracle, in `/config` or `settings.json`:

   ```json
   { "pluginConfigs": { "pignon": { "options": { "decider": "laya", "record": "on", "oracle": "on" } } } }
   ```

   The log is what `/pignon stats` reads. Without it, your marks and the oracle's answers are lost when the session ends. The oracle costs about a cent per prompt (see [The oracle](#the-oracle-opus-as-the-reference)). To train a local judge later, add `"corpus": "on"`: the prompts themselves are then kept on this Mac (see [Keeping the prompts](#keeping-the-prompts-to-train-a-local-judge)).
3. Stay in shadow mode (`/pignon shadow`). Haiku's second opinion, the oracle and the hybrid only run there.
4. Check `/pignon`: it should say `decider: laya (running)`, `decision log: on` and `oracle: on (Opus judges each prompt once its turn ends)`.
5. Work as usual, and [mark](#scoring-the-judges) prompts as they come with `/pignon mark` or the [pane](#watching-the-decisions)'s buttons. Mark the ordinary prompts too, not only the surprising ones.
6. Read `/pignon stats` once a week (`/pignon stats 7` for the last week).

### What each question needs

A share measured on *n* prompts is uncertain by about ±1/√*n*: ±18 points at 30, ±10 at 100, ±5 at 400. Two judges whose shares differ by less than that have not been told apart; measure more before deciding.

| Question | Read in `/pignon stats` | Decide |
| --- | --- | --- |
| Can the local model decide alone? | the `laya` and `haiku` lines: `same as opus`, `right … marked`, `too low` | If laya is within the margin of Haiku, laya is enough: it is local and about 50 times faster. If it is clearly below, keep Haiku or look at the hybrid. |
| Is the hybrid worth building? | the `hybrid` line against `laya` and `haiku` | Build it if it beats laya by more than the margin and comes within the margin of Haiku. If laya alone does as well, the hybrid only adds latency. |
| Are the confidence bars right? | each judge's lines by confidence band (aim for 30+ verdicts per band) | If a judge is right as often just below its downgrade bar (0.7 for laya, 0.85 for Haiku) as just above it, lower the bar. If its rate does not rise with confidence, a bar on its confidence is noise. |
| Is it worth going live? | `cost` (`shadow: would have saved`) beside the chosen judge's `too low` and `right` rates | Shadow mode cannot show what a cheaper model would have done, so this is a judgement call. Once the first three questions have answers, run `/pignon live` and watch `under-routed` and `corrected, by the tier the turn ran on` for a while. |

### What shadow mode cannot measure

In shadow mode every turn runs on the session's model, so:

- **The outcome flags describe the session's model.** `too low` on a trivial verdict means the prompt took 8 or more requests on that model, not on Haiku.
- **Corrections only charge judges that agreed with the session.** On an Opus session, only `hard` verdicts are charged with corrections, so the corrected rate says little about trivial or standard verdicts.
- **A mark judges a tier that never ran.** `/pignon mark ok` on `would switch to trivial` says Haiku at low effort would have been enough. That is your guess, not something you saw.
- **The savings assume the same tokens.** `would have saved` prices the session model's tokens at the tier's rates. A cheaper model may spend more of them.
- **The hybrid can only be simulated here.** Haiku's second opinion is only asked in shadow mode, so there is no live record to simulate it on. How often it would call Haiku stays unknown until it is built.

## Commands

| Command | What it does |
| --- | --- |
| `/pignon` | Mode, decider (and whether the local model runs), tier in force, context size and whether the cache is warm, this session's spend and savings, and the routing table |
| `/pignon shadow` | Decide and show, without switching (the default) |
| `/pignon live` | Apply the decisions |
| `/pignon off` | Stop routing |
| `/pignon unpin` | Route again after you picked a model with `/model` or `/effort` |
| `/pignon log` | The last decisions, numbered: who decided (`haiku`, `laya` or `rule`), confidence, latency and reason, and what the turn then did: steps, time, cost |
| `/pignon stats [days]` | Totals from the [decision log](#keeping-a-decision-log) across sessions and projects: agreement by confidence band and by project, latency, fallbacks, what was spent and saved, the turns where the tier fell short |
| `/pignon compare` | How often the local model and Haiku would run the same tier, and the prompts where they differ (see below); then each judge's score this session, as `/pignon stats` gives it |
| `/pignon mark low\|ok\|high [#n]` | Your verdict on the last judged prompt, or on prompt `#n` of `/pignon log`: the tier its line named was too low, right, or too high; or name the tier it deserved (`/pignon mark standard`). See [Scoring the judges](#scoring-the-judges) |
| `/pignon watch` | Open a pane that shows each decision as it is made (see below) |
| `/pignon daemon` | The local model's daemons: every shared daemon of this config dir (pid, version, uptime, time since the last prompt, memory) and the one this session uses. `stop`, `start` and `restart` act on the shared daemon (see [below](#starting-and-stopping-it)) |
| `/pignon setup` | Build the local decider (see below) |

Each routed prompt leaves a dim line in the transcript, e.g. `pignon trivial p=0.95 · 412 ms  👁 would switch to trivial · haiku/low (downgrade opus -> trivial)`, and the status line shows the tier in force. The mode is kept across sessions.

Picking a model or effort by hand (`/model`, `/effort`) pins it: pignon pauses until `/pignon unpin`.

### When the cache is cold

The cache guard exists because a switch drops the cached prefix and the next request pays for all of the context again. Two moments make the guard moot, and pignon lifts it, and the cooldown, for the next prompt:

- **After a compaction.** The conversation was rewritten, so nothing of it is cached. The context size is reset to what the compaction left.
- **After an idle gap longer than the cache's lifetime.** Claude Code asks for a one-hour cache on a Claude subscription within its plan's usage, and a five-minute one on an API key, Bedrock, Vertex or Foundry, or once the subscription is in overage; `FORCE_PROMPT_CACHING_5M`, `CLAUDE_CODE_PROMPT_CACHE_TTL`, the `promptCacheTtl` setting and `ENABLE_PROMPT_CACHING_1H` override that, in this order. A mod can read the overrides but not the login or the overage, and the engine may also keep a cache alive on its own, so by default (*Prompt cache lifetime*, the `cacheTtl` option, on `auto`) pignon takes the override when there is one and otherwise assumes **an hour**: calling the cache cold while it is warm costs a full re-cache of the context, calling it warm while it is cold only forgoes a free switch. On an API key with no override set, choose `5m` (in `/config`, or `"cacheTtl": "5m"` in the same `pluginConfigs` block as `decider`) to get the free switches back; `1h` forces the long lifetime.

The confidence bars still apply. A switch made this way says so in its reason (`upgrade trivial -> hard (cache cold)`), and `/pignon` shows the cache's state and the lifetime it goes by: `cache warm (last request 30 s ago), ttl 1h (assumed)`, `cold (idle 12 min)` or `cold (compacted)`.

## Install

At the prompt of a terminal session:

```
/plugin install pignon --marketplace nico-c-hublo/claude-plugins
```

Answer `y` to add the marketplace, then pick a scope (user scope loads it in every session).

From a shell:

```
claude plugin install pignon --marketplace nico-c-hublo/claude-plugins
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `nico-c-hublo/claude-plugins`, then Add plugin.

It starts in shadow mode, which decides and shows without switching. To judge whether the decisions are good enough to go live, see [Setting up a measurement](#setting-up-a-measurement).

## Watching the decisions

`/pignon watch` opens a pane beside the chat that draws each decision the moment it is made: the time, who decided (`laya`, `haiku` or `rule`), the start of the prompt as the decider read it (the local model reads the first 400 characters), the local model's probability for each tier, how long it took (the mod's clock and the daemon's own), what was done about it, and why. When the local model was chosen but Haiku decided, the pane says why: not running, timed out, an HTTP error, a dropped connection, or an unusable answer. When the turn ends, one more line says what it did: `3 steps · 12 s · $0.012 (session model $0.090)`, in yellow with `under-routed` when the tier fell short (see [below](#what-routing-costs-and-saves)).

Under the newest judged prompt the pane offers your verdict on the tier its line named: `1: too low  2: right  3: too high`, only the ones that apply (nothing is below trivial), numbered in order. Click one, or focus the pane (ctrl+x tab) and press its digit; it does what `/pignon mark` does. With the [oracle](#the-oracle-opus-as-the-reference) on, Opus's answer shows under the decider's once the turn has ended (`opus agrees: …`, `opus differs: …`), and a prompt that the next one corrected says so.

Colour carries the same information at a glance: the first line takes the decider's colour, each tier is green (trivial), yellow (standard) or red (hard) with the tier the local model leans to in bold and the others dimmed, Haiku's second opinion is green when it agrees and yellow when it differs, and the outcome is green for a switch, yellow for a would-switch in shadow mode, and dim for a kept tier. The colours are theme keys, so they follow your theme.

The pane keeps the last 50 decisions in the session's memory (nothing is written to disk unless you turn on [the decision log](#keeping-a-decision-log)) and shows the newest ones that fit, noting how many older ones are hidden. It shows prompt text on your screen, no more than the transcript does, so mind it when sharing your screen. A pane opened by a command is placed at any width; if the surface cannot draw it, the command says why.

## Comparing the two judges

With `laya` chosen and the mode on `shadow` (the default), pignon also asks Haiku about every prompt the local model decided, in the background: the turn does not wait for it, and nothing is switched in shadow mode. The pane shows Haiku's answer under the local model's (`haiku agrees: …`, `haiku differs: …`, `haiku: no answer`, or `haiku: asking...` while it thinks). `/pignon compare` totals it:

```
2 compared: 1 agree (50%), 1 differ. Haiku gave no answer for 1.
Differences (laya → haiku):
  trivial → trivial/explore  “rename bar”
```

"Agree" means the two would run the same tier: a prompt Haiku says is trivial but must explore the codebase would run on standard, so it differs from a local model's plain trivial. With no ground truth, the disagreements are the data: read them and decide which judge was right, which is also how the 0.7 downgrade bar gets tuned.

The cost is one small Haiku call per decided prompt, in shadow mode only. Live mode asks the chosen judge alone, and acknowledgements and prompts Haiku already decided are not compared. The prompt goes to Claude either way, and nowhere else.

## A local decider

For work where a prompt must not go anywhere but to Claude, a small classifier ([laya-conductor](https://huggingface.co/mvilacad/laya-conductor), 421M parameters, Apache 2.0) can judge the prompts instead of Haiku. It runs on your Mac with MLX; about 10 ms per prompt. A copy of the model takes about 930 MiB resident, and macOS charges about 1.3 to 1.5 GB for it (Activity Monitor's figure). By default each session runs its own copy; [a shared daemon](#one-daemon-for-all-sessions) serves every session from one.

1. Install [uv](https://docs.astral.sh/uv/getting-started/installation/).
2. Run `/pignon setup` once. It builds a Python 3.13 environment from [`daemon/requirements.lock`](daemon/requirements.lock) (every file hash-checked, wheels only, so nothing is built from source with unchecked build tools) and downloads the pinned model (about 850 MB, SHA-256 checked) into `$CLAUDE_CONFIG_DIR/pignon/` (`~/.claude/pignon/` by default). These are the only steps that use the network, and no prompt is involved. Running it again rebuilds the environment only when the lock changed (or one of its packages is missing); otherwise it keeps it, so a running decider is not pulled out from under the session.
3. Pick `laya` for *Who judges each prompt*: in `/config` (the pignon row), or in `settings.json`:

   ```json
   { "pluginConfigs": { "pignon": { "options": { "decider": "laya" } } } }
   ```

   The key is `pignon`, or `pignon@inline` under `--plugin-dir`. Then run `/pignon`: it should say `decider: laya (running)`. If it does not, restart the session. Run setup and the session under the same `CLAUDE_CONFIG_DIR`, since the environment and model live there.

What happens then: at session start the mod launches a small daemon (`daemon/pignon_decider/`) as a child process, bound to a Unix socket in a private (`0700`) directory; the mod reaches it over that socket, so there is no TCP port and no proxy in the path. The daemon runs offline (it drops Hub tokens and proxy variables and sets `HF_HUB_OFFLINE=1`), loads only the model whose hashes are pinned in [`checkpoint.py`](daemon/pignon_decider/checkpoint.py), and exits with the session. When it announces itself the mod runs `lsof` on it and stops it if it holds any network socket, or if that cannot be checked; it looks again every 5 minutes, before the next prompt, and stops using the daemon if it now holds one or the check fails (the process itself keeps running until the session ends). Whenever the daemon is missing, slow (1.5 s), failing or stopped, Haiku decides.

What this does not do: no operating-system rule blocks the daemon's network access (`sandbox-exec` is deprecated), so the guarantee rests on the audit of `laya-mlx` 0.6.0, the stripped environment and the socket check. The compiled dependencies (`mlx`, `tokenizers`, `numpy`) were not audited.

### One daemon for all sessions

Set *How the local model runs* to `shared` (the `daemon` option, beside `decider` in `/config`, or `"daemon": "shared"` in the same `settings.json` block). The first session to need the model starts one daemon; every other session with the same `CLAUDE_CONFIG_DIR` uses it. Sessions under another config dir start their own, so work kept in separate config dirs never shares a process. It leaves by itself after 30 minutes without a prompt, so nothing keeps running when you stop working.

- **Started detached.** A child the mod spawns ends with the session, so a shared daemon starts itself through `process.run`: it double-forks, calls `setsid`, closes its standard streams and prints `ready PID` once the model answers (about a second with the model cached). Its errors go to `daemon.log` beside its socket, which holds class names only, never a prompt.
- **One socket, one lock.** The socket lives in `$CLAUDE_CONFIG_DIR/pignon/run-<hash of the mod folder>/`, a directory only you can enter (the daemon refuses one that is not yours or is open to others). A lock held for the daemon's life means two sessions starting at the same moment load the model once. A new version of the mod gets its own directory and daemon; the old one leaves when idle.
- **Checked by every session.** The first time a session reaches a given process, and again every 5 minutes, the mod runs `lsof` on the pid the daemon reports and does not use a process that holds a network socket, or whose sockets cannot be checked.
- **Idle means one slow prompt.** After the daemon has left, the next prompt finds no connection, Haiku decides that one, and the mod starts the daemon again in the background for the prompts after it. A launch that failed is tried again on a prompt at the soonest a minute after it gave up. Asking the daemon for its health (`/pignon daemon` does) is not a prompt: it does not keep the daemon from leaving.
- **What it changes in the guarantees above.** Several sessions share one process, and it outlives the one that started it. Prompts still reach only that process over its Unix socket, and the daemon keeps nothing of them.

#### Starting and stopping it

With the local model as the judge, the status line says where it stands, from the start of the session: `pignon live: standard · sonnet/medium · laya up`. The other states are `laya starting`, `laya down → haiku` (it did not start, or left), `laya stopped → haiku` (stopped by hand) and `laya refused → haiku` (it held a network socket, or its sockets could not be checked).

- `/pignon daemon` lists every shared daemon of this config dir, found with `ps`: pid, version, uptime and memory. Only this version's daemon is asked anything, its health, which is not a prompt and does not reset its idle time; it says how long since the last prompt and when it will leave. A daemon from another mod folder is marked with its version when the folder is one of the plugin cache's versions: another version (the sessions opened before the upgrade keep using it until they restart), or this version from another folder, such as a clone added as a local marketplace.
- `/pignon daemon stop` stops every shared daemon of this config dir, whatever its version, and writes `$CLAUDE_CONFIG_DIR/pignon/shared-stopped`. While that file is there no session starts one: each falls back to Haiku when its connection drops and says `laya stopped → haiku`. The daemon reads the file too, before it loads the model and every second while it serves, so one launched while the stop ran leaves by itself. The stop also removes the run directories of other mod folders whose lock it can take (a daemon holds its lock from before it loads the model, so a directory one is starting in stays). Sessions of a version older than 0.1.7 do not know the file and start theirs again on their next prompt.
- `/pignon daemon start` removes the file and starts this version's daemon, or joins the one running. Other sessions find it on their next prompt (Haiku decides that one).
- `/pignon daemon restart` does both, which also clears out the daemons of older versions. It starts this version's daemon even when one of them outlived the signal, and says which.

With the per-session daemon (the default), each session's copy starts and stops with it, and `stop`, `start` and `restart` only say so.

## Scoring the judges

Agreement says whether two judges see a prompt the same way, not whether either is right. Three sources of labels say that, from free to paid. `/pignon stats` puts them in one table per judge (`laya`, `haiku`, the simulated [`hybrid`](#the-hybrid-simulated), `opus`), and by the judge's confidence, which is what the confidence bars should be tuned on; `/pignon compare` gives the session's share.

- **Outcomes, free and weak.** Once a turn has ended, a trivial verdict is flagged **too low** when the turn ran 8 or more requests, and a hard verdict **too high** when the turn answered in one or two requests, under 1,500 output tokens (thinking included) and within a minute; the minute keeps out a turn that handed the work to a subagent, whose requests the main loop does not count. Each rate is out of the verdicts it can flag, too low out of the trivial ones and too high out of the hard ones, so a judge that says standard a lot gains nothing by it. It holds whichever model ran the turn, so shadow mode measures it too; in live mode it measures the judge and the tier's model together (a Haiku turn that loops is flagged whichever was at fault). A prompt that opens by saying the last answer was wrong (`no, the other file`, `that's not it`, `wait, it still fails`, `revert that`, `non mais`, `pas ça`, `ça marche pas`, …) marks the turn before it as **corrected**, if that turn was routed. A bare `no`, a `no, that's fine` and a `revert commit abc` do not count: the first two answer a question, the last is a task. A judge is charged with a correction only when its tier is the one the turn ran on: in shadow mode, where the session's model ran, that is a judge that agreed with it. The stats also count corrections by that tier, so trivial turns can be set against the rest.
- **Your marks, exact and few.** `/pignon mark low`, `ok` or `high` labels the last judged prompt (`/pignon mark low #12` an earlier one, by its number in `/pignon log`): the tier its line named, `switched to`, `would switch to` or `kept`, was too low, right, or too high. In live mode that is the tier that ran, so a mark speaks of the answer you got, and a verdict a confidence bar or the cache guard set aside is scored against it like any other judge's. `low` on trivial accepts standard and hard, so a judge that said either is scored right; name the tier (`/pignon mark standard`) to be exact. The pane's buttons do the same. A few dozen marks over a week are enough to tell a judge that is right four times in five from one that is right half the time, and whether its confidence means anything: a 0.9 should be right more often than a 0.6. Mark prompts as they come, the ordinary ones too, not only those that surprise you, or the score measures your surprise. Marks reach `/pignon stats` only with the [decision log](#keeping-a-decision-log) on, so turn it on first.
- **The oracle, paid.** See below.

The judges read the first 4,000 characters of the prompt and the tier in force, without the codebase or the conversation; the local model reads only the first 400. A wrong verdict may come from the input as much as from the judge, and the oracle tells the two apart: for the local model the stats also give its agreement on the prompts it read whole (`within its 400 characters`), where its input was Opus's.

### The hybrid, simulated

Laya answers in about 10 ms and Haiku in about half a second; a hybrid would keep most of laya's speed and ask Haiku only where a wrong verdict costs most. The rule: laya decides, and its verdict stands when it keeps the tier or moves up, since a wrong upgrade only costs money. A move below the tier in force needs Haiku, who can also say that the task must explore the codebase, which laya cannot. The move then goes no lower than the more capable of the two verdicts, and does not happen without Haiku's answer.

It is not a decider yet: the stats simulate it. Wherever laya decided and Haiku answered beside it (laya chosen, shadow mode), the `hybrid` line scores what it would have said, on the same outcomes, marks and oracle as the others. If it beats laya and comes close to Haiku, it is worth running; if laya alone does as well, it would only add latency. What the simulation cannot say is how often the hybrid would ask Haiku: in shadow mode the session's model stays in force, so on Opus nearly every verdict is a move down. Only a live hybrid would show that.

### The oracle: Opus as the reference

Set *Score the judges against Opus* to `on` (the `oracle` option, in `/config` or `"oracle": "on"` in the same `pluginConfigs` block as `decider`), with the decision log on, or its answers are lost when the session ends (`/pignon` says so). In shadow mode, Opus at medium effort is then also asked about each judged prompt, with the same system prompt and input as Haiku. It is asked once the turn has ended, so it never competes with the turn for time or rate limit, and nothing is switched. Its verdict goes on the entry and the record, and the stats say how often each judge picks Opus's tier, overall and by confidence. If Haiku agrees with Opus nine times in ten, Haiku is a fair judge of this input and better routing needs more input, not a better judge; if it agrees six times in ten, the judge is the weak part.

It is off by default: each call costs, at list price, about a cent for a typical prompt and at most about nine cents if Opus used its whole 4,096-token allowance, so a hundred prompts a day come to around a dollar. The stats show what it actually cost (`oracle: opus asked 40 times, $0.31 at list price`). It goes to Claude, like every other judge. Live mode and acknowledgements never ask it, and a turn that never ends (the session closed first) is not asked about.

## Keeping a decision log

`/pignon compare` and the pane only see the current session, and forget it when it ends. To judge the local model over days and across projects, set *Keep a decision log* to `on` (the `record` option, in `/config` or `"record": "on"` in the same `pluginConfigs` block as `decider`). It is off by default.

Each decision then adds one JSON line to a file for the session in `$CLAUDE_CONFIG_DIR/pignon/decisions/` (`~/.claude/pignon/decisions/` by default), a folder only you can enter. **No word of a prompt is kept**, only its length; the prompts go to [the corpus](#keeping-the-prompts-to-train-a-local-judge), a separate folder, and only when you ask for it. A line holds:

- when, and the session's working directory;
- who was chosen in the settings and who answered (`laya`, `haiku` or `rule`), and how the local model ran (`session` or `shared`);
- the local model's probability for each tier, its decision and confidence;
- Haiku's opinion, in shadow mode, once it has answered;
- Opus's opinion and what it cost, when the [oracle](#the-oracle-opus-as-the-reference) is on;
- how long each took, the fallback cause when the local model was chosen but Haiku decided;
- what was done (kept, would switch, switched), the tier before and after, the policy's reason, the session's model and the context size;
- once the turn has ended, how many requests it made, why it ended, how long it took, the effort its first request was sent with (`null` when it named none), the API's token counts and the model that answered, and the cost below;
- whether the next prompt was a correction, and your mark (what you said, the tier it was taken against, the tiers it accepts), when there is one.

`/pignon stats` sums the newest 200 session files (`/pignon stats 7` keeps the last 7 days). The numbers below only show the format:

```
412 decisions in 9 sessions, 2026-10-30 to 2026-11-12
decided by: laya 380 · haiku 20 · rule 12

laya vs haiku: 301 compared · 268 agree (89%) · 33 differ · haiku gave no answer for 14
  p < 0.50        52% agree (n=21)
  0.50 to 0.70    61% agree (n=41)
  0.70 to 0.85    88% agree (n=120)
  p ≥ 0.85        97% agree (n=119)
  differences (laya → haiku): trivial → standard 12 · standard → hard 9
  by project:
    work/api                        92% agree (n=120)

judges, scored on outcomes, your marks and the oracle:
  laya   380 verdicts · too low 9% of 80 trivial · too high 21% of 60 hard · corrected 4% of 150 that ran · right 74% of 31 marked · same as opus 71% of 40 (80% of 25 within its 400 characters)
         p < 0.50      too low 20% of 10 trivial · too high 30% of 10 hard · right 40% of 5 marked · same as opus 50% of 4
         0.50 to 0.70  ...
         0.70 to 0.85  ...
         p ≥ 0.85      too low 4% of 25 trivial · too high 10% of 20 hard · right 83% of 6 marked · same as opus 78% of 9
  haiku  321 verdicts · too low 5% of 60 trivial · too high 25% of 70 hard · corrected 3% of 140 that ran · right 82% of 28 marked · same as opus 85% of 40
         ...
  hybrid 301 verdicts · too low 4% of 45 trivial · too high 21% of 60 hard · corrected 3% of 120 that ran · right 80% of 27 marked · same as opus 82% of 38
         ...
  opus    40 verdicts · too low 0% of 8 trivial · too high 10% of 10 hard · corrected 2% of 30 that ran · right 90% of 10 marked
  hybrid: simulated, not run: laya's verdict, except that a move below the tier in force needs Haiku and goes no lower than the more capable of the two
  too low: a trivial verdict whose turn ran 8+ steps · too high: a hard verdict whose turn answered in 2 requests or fewer, under 1,500 output tokens and 60 s · corrected: the next prompt said the answer was wrong
  oracle: opus asked 40 times, $0.31 at list price
corrected, by the tier the turn ran on: 6 of 60 on trivial (10%) · 3 of 90 on standard (3%) · 9 of 230 on hard (4%)

cost (estimated at list price): 180 turns priced
  live:   spent $4.12 · $11.30 on the session model · saved $7.18 (64%)
  shadow: would have saved $3.40 of $9.90
  by tier: trivial 60 turns $0.30 · standard 90 turns $2.10 · hard 30 turns $1.72
under-routed: 7 trivial turns ran 8+ steps · 2 switched turns ended in an error or a refusal

turns, by the effort they ran at (too high counts the deciding judge's hard verdicts):
  low      50 turns · corrected 10% of 50 · $0.420 spent
  medium   120 turns · corrected 3% of 120 · too high 20% of 40 hard · $5.10 spent on 60 priced
  high     90 turns · corrected 4% of 90 · too high 14% of 14 hard · $7.30 spent on 50 priced
  not kept 120 turns · corrected 4% of 120 · too high 30% of 10 hard · $1.20 spent on 20 priced
  not kept: recorded before the effort was kept (0.1.10)
```

The confidence bands are what the bars are tuned against: if a judge stays right (by your marks, or by Opus) below its downgrade bar, the bar is too strict; if it is no more often right at 0.9 than at 0.6, its confidence carries no information and a bar on it is noise. "Agree" means the two judges would run the same tier; see [Scoring the judges](#scoring-the-judges) for what each judge line counts.

The last block counts the turns again, by the effort their first request went out with. A tier's effort can change from one release to the next (hard went from high to medium in 0.1.10), and a turn at a lower effort answers shorter, so a rise in "too high" after an upgrade can be the effort and not the judge. Each line counts the turns that ran at that effort, those the next prompt corrected, the hard verdicts of the judge that decided and how many of them were too high, and what the turns cost at list price; when some of them could not be priced (Fable has no price), the cost is of the priced ones and says `on N priced`. `default` is a turn whose requests named no effort, and `not kept` a record written before 0.1.10, which does not say.

### What routing costs and saves

When a turn ends, its token counts are priced three ways on the same numbers: on the model that answered, on the session's own model, and on the tier's model. Live mode reports what was spent and what the session model would have charged; shadow mode, where the turn ran on the session model, reports what the tier would have cost. The prices are the Claude API's list prices for Haiku 5.5, Sonnet 5.5 and Opus 5.5 ([`hooks/prices.ts`](hooks/prices.ts)); a model with no price there (Fable) leaves the turn unpriced. These are estimates: a cheaper model may spend more tokens on the same task, and a managed account's own prices are not visible to a mod.

The savings are weighed against one quality signal, **under-routed** turns: a prompt judged `trivial` whose turn made 8 or more model requests (a trivial task does not loop that long, whichever model ran it), and a turn that was switched and ended in an error or a refusal. The watch pane and `/pignon log` flag them, and `/pignon stats` counts them. Read them with the savings: a routing that saves a third and under-routes one prompt in fifty is a different proposition from one that under-routes one in five.

Files are rewritten whole on each decision (the engine has no append, and two sessions sharing a file would lose lines), capped at 3,000 decisions each. A file older than 90 days is deleted at each session start, with the log on or off; delete the folder to clear everything. The file also holds your project paths, so mind it when sharing.

## Keeping the prompts, to train a local judge

On the first prompts Opus's verdict could score, laya picked Opus's tier 10 times out of 38, and Haiku 28 times out of 37 (one prompt had no answer from Haiku). Laya's probabilities hardly follow Opus's ranking, so recalibrating them gives no more than always answering `standard`; see [below](#what-the-first-measurement-said). A judge of laya's speed that does better has to be trained on prompts like yours, labelled by Opus. A new classifier on top of laya's model, left as it is, was not enough on 342 such prompts; see [what the corpus said](#what-the-corpus-said). The decision log holds the labels but, by design, not the prompts. The corpus holds the prompts.

Set *Keep the prompts, to train a local judge* to `on` (the `corpus` option, in `/config` or `"corpus": "on"` in the same `pluginConfigs` block as `decider`), with the decision log and the oracle on, in shadow mode, or the prompts get no labels (`/pignon` says so). They are kept all the same, so they can still be labelled later. It is off by default.

- **What is kept.** The text of each judged prompt, up to 32,000 characters (its full length is noted), in its own file `$CLAUDE_CONFIG_DIR/pignon/corpus/<session>-<n>.json`. `session` and `n` are the keys of its line in the decision log, where the tiers, the judges' answers, the oracle's verdict, the turn's outcome and your mark are. A `/clear` starts a new `session`. Like the log, a session keeps its newest 3,000 prompts. Acknowledgements are not kept, nor prompts that were not routed (pignon off or pinned).
- **Where it stays.** In a folder only you can enter, on this Mac; pignon sets its rights again before each prompt it keeps. Nothing reads it but you and a training run on this Mac; pignon sends it nowhere. A file older than 90 days is deleted at each session start, with the corpus on or off, as long as pignon is enabled; delete the folder to clear everything. Prompts hold whatever you typed or pasted, secrets included: mind the folder in backups and when sharing.
- **How much it takes.** At about a cent per oracle label, a few hundred labelled prompts cost a few dollars and some weeks of ordinary work. A few hundred were not enough for a classifier on top of laya's model (see [What the corpus said](#what-the-corpus-said)), so the whole model was trained once the corpus held about a thousand, and checked on prompts it was not trained on: see [Training the judge](#training-the-judge).

### What the first measurement said

On 2026-11-02, 115 decisions were logged, 45 with laya's probabilities and Opus's verdict beside them; on 7, Opus said to keep the tier, which scores nothing, leaving 38. All ran on Opus sessions. Out of 38 (37 for the judges that need Haiku's answer), with a margin of about ±16 points:

| Judge | Picks Opus's tier |
| --- | --- |
| Haiku | 28 of 37 (76%) |
| laya, recalibrated (a temperature and a bias per tier, each prompt scored by a fit on the 37 others) | 21 of 38 (55%) |
| always `standard` | 20 of 38 (53%) |
| the hybrid | 14 of 37 (38%) |
| laya | 10 of 38 (26%) |

Laya said `hard` 26 times, and Opus agreed 4 times. On an Opus session the hybrid's downgrades go no lower than laya's verdict, so it inherits that lean. Haiku's confidence ran from 0.4 to 0.7, its misses spread across that range, so it says nothing of when Haiku is wrong, and it never reaches the 0.85 downgrade bar.

### What the corpus said

On 2026-11-07 the corpus of two config folders, one for work and one personal, held 342 distinct prompts with an absolute verdict from Opus (prompts Opus said to keep at the same tier score nothing): 129 `trivial`, 166 `standard`, 47 `hard`, gathered from 2026-11-03 to 2026-11-07, almost all on Opus sessions. The question was whether laya's model, left as it is, already holds what Opus judges on, so that a new classifier on top of it (cheap to train, as fast as laya) would do. Each prompt was run once through the pinned checkpoint, offline, with the wording laya was fine-tuned on, and the model's internal states were kept at four places: the encoder's mean and its first token, and the decision head's first token and its three option markers. A linear classifier on each was trained and scored by 10-fold cross-validation, its regularisation chosen inside each training fold, so every prompt is scored by a classifier that never saw it. A margin of about ±5 points applies to the shares below.

| Judge | Picks Opus's tier | `hard` found |
| --- | --- | --- |
| Haiku (on the 278 it answered) | 80% | 86% |
| a classifier on the encoder's first token | 65% | 26% |
| the same, weighted so each tier counts equally | 62% | 60% |
| a classifier on the head's first token, weighted | 62% | 64% |
| a classifier on word and letter counts, not laya (on 327 of them, the day before) | 63% | 0% |
| laya, recalibrated | 46 to 58% | 0 to 77% |
| always `standard` | 49% | 0% |
| laya | 45% | 85% |

- **Laya's model adds nothing over counting words.** The best classifier on it does as well as one on word and letter counts, 17 points below Haiku. Haiku and Opus read only the prompt, as laya does: their input is the system prompt, the current tier and the prompt's first 4,000 characters, no earlier message ([`askJudge`](hooks/register.tsx)). The gap is not information they had and laya lacked; laya reads the first 400 characters, and half the prompts are under 60.
- **More prompts do not close it.** Trained on about 75, 150, 230 and 310 prompts, the best classifier picks Opus's tier 59, 61, 64 and 63% of the time: it stops rising at about 230.
- **The misses are between neighbours.** Weighted, it called 34 `trivial` prompts `standard` and 33 `standard` prompts `trivial`; it found 30 of the 47 `hard` prompts by also calling 37 `standard` prompts `hard`.
- **Opus is unsure of its own labels.** It gave a confidence of 0.6 or less on 149 of its 248 verdicts on work prompts (duplicates included), and there are only 11 marks to check it against.

A judge of laya's speed now needs the whole model trained on the corpus, not a classifier on top of it; on a few hundred labels, half of them unsure, it would mostly learn them by heart. Until the corpus holds about a thousand, Haiku stays the judge.

### Training the judge

`training/train_judge.py` fine-tunes laya-conductor on the corpus and scores it against Haiku. It runs on this Mac with the Python of pignon's venv, which already holds laya-mlx and MLX from the daemon's hash-checked lock, and it writes only to `$CLAUDE_CONFIG_DIR/pignon/training/`, a folder only you can enter.

```sh
PY=~/.claude/pignon/venv/bin/python
$PY training/train_judge.py gather --config-dir ~/.claude --config-dir ~/other/.claude-config
$PY training/train_judge.py crossval   # five fine-tunes, calibration, scorecard: about 10 minutes on an M5 Pro
$PY training/train_judge.py final      # only once the scorecard passes
```

- **gather** joins each kept prompt with Opus's verdict and keeps what the model reads at run time: the first 400 characters and the context size. It drops prompts Opus did not answer, follow-ups Opus told to keep their tier, exact duplicates and prompts under 20 characters, and prints how many each filter removed.
- **crossval** deals whole sessions into five groups, so near-identical prompts of one session never sit on both sides. Each run trains on three groups, fits the temperature on the fourth and is scored on the fifth. Every prompt then gets one prediction from a model that never saw it. One more run leaves out the largest project. The scorecard asks for at least Haiku's agreement with Opus on the same prompts, at most 2% of hard prompts sent to the trivial tier, at most 10% sent below Opus's tier, a calibration error of at most 0.10, and at most 5 points lost on the unseen project. `report.json` holds the figures and no prompt text.
- **final** trains on every prompt, then writes a checkpoint with its own `pins.json`. It reloads that checkpoint the way the daemon does (float16, hashes checked), compares it with the trained model and times it. Adopting it is a separate change: its hashes go into `daemon/pignon_decider/checkpoint.py`, and it runs in shadow mode first.

The lower 22 of the encoder's 28 layers stay frozen: their output is computed once, and each run trains the top 6 layers and the decision head. Opus's confidence sets the target's weight (a 0.85 verdict pulls harder than a 0.45 one), and hard prompts, the rarest, weigh about three times a standard one. The question's wording stays the one laya-conductor was trained on, and a check at start-up stops the run if the training forward pass and laya's runtime disagree on a prompt. laya supports one temperature for a choice question, so calibration fits one. `--limit 60 --folds 3 --epochs 1` checks the mechanics in a minute; its scorecard means nothing.

The trained weights stay on this Mac: a model fine-tuned on your prompts can repeat pieces of them.

### What the training said

Two runs, a week apart, on the corpus of two config folders, one for work and one personal. Both failed the scorecard, so no checkpoint was written and **Haiku stays the judge**. Every figure is from prompts the scored model was not trained on, with whole sessions held out.

| Judge | Picks Opus's tier | `hard` found | `hard` sent to trivial | Sent below Opus's tier |
| --- | --- | --- | --- | --- |
| Haiku (on the 1,224 prompts it answered) | 74.6% | 170 of 204 | 2 of 204 | 7.2% |
| a classifier on word and letter n-grams, not laya | 62.6% | 27 of 218 | 3 of 218 | 18.3% |
| laya, every layer trained (2026-11-22) | 61.5% (58.9 to 64.0) | 52 of 218 | 13 of 218 | 19.9% |
| always `standard` | 54.0% | 0 of 218 | 0 of 218 | 15.5% |
| laya, top 6 layers trained with `train_judge.py` (2026-11-15, on 950 prompts) | 37.6% | | 19 of 154 | 25% |

- **2026-11-15, `train_judge.py` as described above.** On 950 prompts from 181 sessions, the trained model picked Opus's tier 37.6% of the time, below the shipped checkpoint (39.5%) and always answering `standard` (52.9%). It never scored above 56% on its own training prompts. That looked like a model that cannot learn the labels; it was a recipe that did not train it.
- **2026-11-22, every layer, a plain classifier.** On 1,408 prompts from 287 sessions (429 `trivial`, 761 `standard`, 218 `hard`), laya's encoder was trained whole, with a new three-way classifier on the mean of its output in place of laya's question and decision head. Started at a learning rate of 3e-5 on all layers, the run falls to always answering `standard`, as on 2026-11-15. With two epochs on the classifier alone (1e-3), then three on every layer at 1e-5, the model learns its training prompts (94 to 99% right) and picks Opus's tier on 61.5% of the held-out ones.
- **It learns the prompts by heart, not the judgement.** It does as well as a classifier on word and letter n-grams, 13 points below Haiku on the prompts both judged (60.8% against 74.6%), and finds a quarter of the `hard` prompts where Haiku finds five in six.
- **More prompts will not close the gap.** The n-gram classifier, trained on about 140, 285, 565, 860 and 1,125 prompts, picks Opus's tier 56.5, 58.4, 60.9, 62.1 and 62.6% of the time: the last 260 prompts added half a point.
- **Half of the labels are unsure.** Opus gave a confidence of 0.55 to 0.65 on 691 of the 1,224 prompts Haiku also judged, and Haiku agrees with it on 67% of those, against 89 to 95% where Opus's confidence is 0.75 or more. A small model trained on such labels learns their noise.
- **What a local judge would have bought is time.** The prompt goes to Claude whoever judges it. In the decision logs Haiku takes 1.5 s to decide (median; 3 s at the 95th percentile) and laya 64 ms.

The second run's script is not in this repository; `train_judge.py` still holds the first recipe.

### Two judges without training

On the same 1,408 prompts, two more candidates were scored with whole sessions held out. Neither is fine-tuned. Both use [vegaml](https://github.com/NandhaKishorM/vegaml) 0.18.0 or its reader, Qwen3.5-0.8B, vetted before install and run offline in their own venv (`~/.cache/pignon-vegaml`, not pignon's).

| Judge | Picks Opus's tier | `hard` found | `hard` sent to trivial | Sent below Opus's tier |
| --- | --- | --- | --- | --- |
| a linear classifier on Qwen3.5-0.8B's internal states (`probe_qwen.py`) | 64.3% (61.7 to 66.7) | 62 of 218 | 11 of 218 | 20.8% |
| vegaml as it ships, asked pignon's own tier criteria (`eval_vegaml.py`) | 17.5% | 217 of 218 | 0 of 218 | 0.2% |

- **vegaml answers `hard` to almost everything**: 1,357 of 1,408 prompts, whatever the order of the options (`diag_order_bias.py`), while its own README example comes out right. Its probabilities hold little signal (`diag_signal.py`: an AUC of 0.70 for `hard`, 0.52 for `standard`), and with a bias per tier fitted on other sessions it picks Opus's tier 55.4% of the time, about always answering `standard`. No confidence bar lets it decide any share of prompts at Haiku's level.
- **A frozen language model knows little more than the words.** The probe reads Qwen's states at layers 12, 18 and 24, averaged over the prompt and at the last token; the feature set, regularisation and weighting are chosen on another fold than the one scored. Every feature set lands between 59.7 and 64.6%. The bar set before the run was 66%; it missed it, 1.7 points above the n-gram classifier. Its probabilities are calibrated (ECE 0.05), and above a bar of about 0.87 it could decide 140 of the 1,224 prompts Haiku judged with the mixed judge level with Haiku (74.8%): about 0.16 s saved per prompt on average, not worth a 3 GB model in pignon.

So the corpus has done its work: turn the `corpus` option off unless you have another use for the prompts. A trained encoder, a zero-shot decision engine and a frozen language model's states all stop at what counting words gives, below Haiku: the limit is the input and the labels, not the model. A local judge at Haiku's level would need an input that says more than the prompt alone (Haiku and Opus do not read the conversation either), or labels Opus is sure of. Haiku itself is then measured against what happened in each turn rather than against Opus's guess: see [The judges against what the turn took](#the-judges-against-what-the-turn-took).

```sh
VPY=~/.cache/pignon-vegaml/bin/python; OUT=$CLAUDE_CONFIG_DIR/pignon/training
$VPY training/eval_vegaml.py --out $OUT run --open     # live view in the terminal, HTML report at the end
$VPY training/probe_qwen.py --out $OUT                 # the probe; `--limit 60` checks the mechanics
python3 training/eval_vegaml.py run --fake             # the live view on a made-up judge, nothing to install
```

### A judge that reads the conversation

Every judge above read the prompt alone. [System1Router's effort classifier](https://huggingface.co/Valkea/System1Router-effort) (a 32M encoder, 130 MB, MIT) reads the prompt and the conversation before it: files in play, tools used, the newest 3,000 characters. It was trained on 2,535 prompts of one developer's Claude Code and OpenCode sessions, labelled by Opus with the effort each turn needed, from `low` to `max`. Its three files were vetted at commit `9c9e326` and run offline with onnxruntime in their own venv (`~/.cache/pignon-s1r`, built from `training/s1r-requirements.lock`).

`eval_s1r.py` finds each prompt of the corpus in the session transcripts by its text and time, replays what came before it into that model's context, and runs the model with the context and without. Of the 1,408 prompts, 1,260 were found and 1,014 had a conversation before them. A linear classifier on the model's five scores is then trained and scored as the probe above, whole sessions held out, against the same 66% bar.

| Scores read | Picks Opus's tier | On the 1,014 with a context |
| --- | --- | --- |
| with the context | 54.8% | 53.2% |
| the prompt alone | 53.8% | 52.3% |
| both (the setting chosen on every fold) | 57.0% (54.4 to 59.6) | 56.2% |
| always `standard` | 54.0% | |

- **As it ships it tells little of Opus's tier.** It finds 14 of the 218 hard prompts and sends 13 to trivial. Its expected effort ranks a hard prompt above another 61% of the time with the context and 64% without. Its own answer, mapped beforehand (`low`: trivial, `medium`: standard, above: hard), picks Opus's tier 47.3% of the time. No confidence bar lets it decide any prompt at Haiku's level.
- **This scores that model, not its recipe.** Its labels are efforts on another developer's work, mostly in English; 394 of this corpus's prompts gave it no context to read (246 open a session, 148 were not found in a transcript). The next run asks that question with this corpus's own labels.
- **It takes 28 ms per prompt** on 4 CPU threads (median), context included.

```sh
SPY=~/.cache/pignon-s1r/bin/python
$SPY training/eval_s1r.py --out $OUT --config-dir ~/.claude --config-dir ~/other/.claude-config   # `--limit 60` checks the mechanics
```

`ngram_context.py` then asks whether that context helps a judge trained on this corpus's own labels. It trains the n-gram classifier of [What the training said](#what-the-training-said) on the same folds with one more input each time, each against a bar set beforehand. First the n-grams of the context: 3 points more on the prompts that have a context.

| N-grams of | All 1,408 | The 1,014 with a context |
| --- | --- | --- |
| the first 400 characters of the prompt | 62.6% | 62.1% |
| the prompt and its context | 62.9% | 62.1% |
| the context alone | 53.6% | 51.7% |
| the first 4,000 characters of the prompt | 62.1% | 61.6% |
| Haiku, where it judged | 74.6% | 75.9% |
| always `standard` | 54.0% | 52.4% |

- **The context adds nothing**: +0.0 points where there is one (-1.9 to +2.0, resampling whole sessions). Alone, it does no better than always answering `standard`.
- **It could hardly have.** Opus labels each prompt from the input Haiku gets, the first 4,000 characters and the tier in force, without the conversation. A label made without the conversation is not predicted better with it. Against Opus's labels, what a local judge lacks is not the conversation.
- **Reading as much of the prompt as Haiku does adds nothing either.** The local model reads 400 characters and Haiku 4,000; 356 of the 1,408 prompts are longer than 400. The same classifier on the first 4,000 characters picks Opus's tier 62.1% of the time, 0.4 point less (-1.6 to +0.7), against a bar of 2 points more set beforehand; on the 356 long prompts, 63.8% against 65.4%. With tiers weighted evenly the longer text does help (59.7% against 54.7%), but that classifier stays below the plain one on 400 characters. Haiku itself is at 69.3% on those long prompts.
- **The tier in force cannot help**: Haiku and Opus are given it, but it is `none` on every line of a shadow-mode log.
- **So against Opus's labels the local judge has no input left to try.** The prompt alone, more of it, and the conversation all stop near 62%.

```sh
$SPY training/ngram_context.py --out $OUT --config-dir ~/.claude --config-dir ~/other/.claude-config
```

### The judges against what the turn took

Agreement with Opus scores a judge against another judge's reading of the prompt. `score_outcomes.py` leaves that aside and scores Haiku, Opus and laya alike against what the decision log kept of each turn, with the two outcomes `/pignon stats` flags: **heavy** (8 or more requests) and **light** (2 requests or fewer, under 1,500 output tokens, within a minute). It reads the logs of both config folders, 2,429 turns that ended with an answer, and compares judges only on the turns all of them gave a tier for.

| Judge (1,744 turns, 23.3% of them heavy) | Sent to trivial / standard / hard | Heavy among its trivial / standard / hard | Light among its hard | Ranks a heavy turn above another (AUC) |
| --- | --- | --- | --- | --- |
| Haiku | 23.1% / 54.2% / 22.6% | 5.0% / 26.6% / 33.9% | 15.2% | 0.644 (0.613 to 0.673) |
| Opus | 23.9% / 60.4% / 15.7% | 4.8% / 25.5% / 42.9% | 8.1% | 0.670 (0.642 to 0.695) |

- **On the costly mistake, Haiku does as well as Opus.** 20 of Haiku's 403 trivial verdicts ran heavy (5.0%), and 20 of Opus's 417 (4.8%). Both send about a quarter of the turns to trivial.
- **Opus is the better judge of `hard`.** It says it less often and is right more often, which is where its small lead in ranking comes from (0.026 of AUC, 0.009 to 0.043). Where the two differ (420 turns), the outcome sides with Opus on 116, with Haiku on 79 and with neither on 225. A wrong `hard` costs money, not quality.
- **laya's tiers say nothing of the turn.** On the 1,188 turns it also answered, 26.5% of its trivial verdicts ran heavy, more than the 23.6% of all turns, and its ranking is below chance (0.449, against 0.652 for Haiku and 0.665 for Opus).
- **No judge sees much.** A third to two fifths of `hard` verdicts ran heavy, and prompt length alone ranks nothing (0.49). How much work a prompt takes is only partly in the prompt.
- **What this cannot say.** In shadow mode every turn ran on the session's model, Opus for most. An outcome tells how much work the task was on that model, not whether Haiku at low effort would have done it. Only live mode shows that.

The same script then replays Haiku's verdicts through live mode's two bars on the 1,798 of those turns that ran on Opus ($706 at list price). It leaves out the cooldown and the [cold-cache](#when-the-cache-is-cold) exceptions.

| Verdicts moved down | Confidence bar | Cache guard | Prompts moved | Of them heavy | Share of the spend they carry |
| --- | --- | --- | --- | --- | --- |
| trivial (today's rules) | 0.85 | on | 14 (0.8%) | 1 | 0.4% |
| trivial | none | on | 71 (3.9%) | 5 | 2.3% |
| trivial and standard | 0.70 | on | 85 (4.7%) | 10 | 4.0% |
| trivial | 0.85 | off | 79 (4.4%) | 2 | 1.4% |
| trivial | 0.70 | off | 259 (14.4%) | 12 | 6.0% |

- **As it is set, live mode would move almost nothing**: 14 prompts of 1,798, carrying 0.4% of the spend, of which a downgrade saves only a part.
- **The cache guard is the tighter of the two bars.** Three prompts in four arrive with more than 60,000 tokens of context (24.4% are within it). The guard is there for a reason: a change of model pays for all of the context again, twice if the next prompt moves back.
- **Haiku's confidence rarely reaches 0.85**: on 86 of its 616 trivial verdicts, and on none of its standard ones, so a session on Opus is never moved to standard. Below 0.70, 9% of its trivial verdicts ran heavy; from 0.70 up, 4.5%.
- **So the saving is bounded by when prompts arrive, not by the judge.** With the guard on and no confidence bar at all, trivial verdicts carry 2.3% of the spend.
- **The guard was wrong about effort.** It treated a change of effort like a change of model. In Claude Code a change of effort keeps the cache: on the transcripts of both config folders (`training/effort_cache.py`, Claude Code 2.1.318 to 2.1.332, all on Opus 5.5), the 11 requests that followed a change of effort read 99% of their prompt from the cache (median; the lowest 63%, a prompt with 20,000 new tokens), like the 16,417 that followed no change; the 6 that followed a change of model read 15 to 29%, but for one. The API's [per-message effort](https://platform.claude.com/docs/en/build-with-claude/effort-per-message) is made for this, and System1Router measured the same on Sonnet 5.5 and Opus 5.5, for `/effort` and for a mod's `turn.step`. Those 11 changes were made with `/effort`. pignon's own way, a rewrite of the request in `turn.step`, was measured apart with `training/effort_probe.sh` on Claude Code 2.1.332 and Opus 5.5, the session's effort left at medium: the request after medium to low read 53,727 of its 53,749 prompt tokens from the cache, and the one after low to high 53,763 of 53,785; the transcript confirms each request carried the new level. `hooks/policy.ts` no longer holds a move that changes the effort alone. Every tier names its own model, so today that is one move: a hard prompt on a session at Opus/high, lowered to medium.

```sh
python3 training/score_outcomes.py --config-dir ~/.claude --config-dir ~/other/.claude-config
```

## Limits

- Each new prompt waits for one decision before the turn starts: a Haiku call (5 s timeout) or the local model (about 10 ms, 1.5 s timeout). On failure the current model stays.
- Haiku's confidence is its own estimate. The local model's is a probability, but it is soft (top probabilities of 0.5 to 0.85 on clear prompts), the 0.7 downgrade bar is provisional, and the claimed 87% routing accuracy could not be reproduced: the training data is private. Compare the two in shadow mode on your own prompts, and [score them](#scoring-the-judges).
- The outcome flags and corrections are heuristics: a trivial task can loop on a flaky test, a hard question can have a short answer, and a correction can open with words the pattern does not know. Read them as rates over many turns, beside your marks and the oracle, not as verdicts on one.
- The local model cannot say whether a task needs exploring the codebase, so a trivial prompt that does is not moved up to standard.
- By default one local daemon runs per session, about 1.3 to 1.5 GB each (930 MiB resident): ten open sessions cost ten copies. Choose the [shared daemon](#one-daemon-for-all-sessions) to run one copy for all of them.
- `/model` keeps showing the session's model; the routed one is in the status line and the log.
- The costs are estimates at list price (see [above](#what-routing-costs-and-saves)): a cheaper model may use more tokens, a managed account may pay other prices, and the cache write is priced at the 5-minute premium.
- Whether the cache is still warm after an idle gap is inferred, not observed: the engine reads the real lifetime back from each response and may renew the cache itself, and tells neither to a mod. The default assumes an hour, the safe side (see [above](#when-the-cache-is-cold)).

## Requirements

- Claude Code with function-hook mods (built and tested on 2.1.314).
- For the local decider: an Apple silicon Mac on macOS 14 or later, and `uv`.

## Tests

`claude plugin test plugins/pignon` runs the mod's tests against a mocked engine. The daemon's own tests are standard-library `unittest` (`cd daemon && python3 -m unittest discover -s tests -t .`); the opt-in smoke test against the real model is described at the top of `daemon/tests/test_smoke_mlx.py`. The training data side has its own (`cd training && python3 -m unittest discover -s tests -t .`), also standard-library only. The mod has been started in a live session (setup and the daemon launch worked), but its routing decisions on real prompts have not been reviewed yet.
