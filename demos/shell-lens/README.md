# shell-lens demo

Records the promo video from a real Claude Code session, with this checkout of shell-lens (`plugins/shell-lens`) loaded. It lives outside the plugin folder so that installs do not copy it.

```
./make-video.sh            # record every scene, then assemble
./make-video.sh --assemble # assemble again from the recordings in out/
```

Needs `vhs`, `ffmpeg` and a logged-in `claude`. It writes, in `out/`:

- `shell-lens.mp4`: the full cut (about a minute): title, the pane, inline mode, install line.
- `shell-lens.gif`: the same, 1200 px wide. Copy it to `shell-lens.gif` here to update the one in the shell-lens README.
- `1-explained.png` … `6-copy.png`: one still per beat, and `7-unfold.png`, `8-off.png` from `options.tape`.

`make-video.sh` then runs `./crop-stills.sh`, which crops the stills into `readme/`, the option illustrations the shell-lens README shows. Commit them with the README change.

How it is put together:

- `setup.sh` builds a throwaway project in `/tmp/acme-api` (logs of different sizes, build output, a `CLAUDE.md` that asks for one shell command per step). Each recording resets it. Set `SHELL_LENS_DEMO_DIR` to build it elsewhere: it refuses to delete a folder it did not make (one without its `.shell-lens-demo` marker).
- `claude.sh` starts Claude Code there, fullscreen, on Sonnet, with `settings.json` (or `settings-inline.json`, `settings-unfold.json`, `settings-off.json`): auto mode, the other plugins off, prompt suggestions off.
- `pane.tape` and `inline.tape` type the prompts. `options.tape` records stills only (it is not in the video): the transcript in `unfold` mode, then the pane with the model explanation `off`. The waits for Claude are hidden, so the video jump-cuts to the result. `card-*.tape` draw the title cards with `card.sh`.
- `inline.tape` opens the folded card with a click typed as a terminal mouse report, on the row under the prompt. If Claude writes a line before running its command, the click misses and the tape times out waiting for Haiku: record again.
- The first time, the tape answers Claude Code's "trust this folder" prompt with Yes, for `/tmp/acme-api` only.

Claude's answers change from run to run: look at the stills before using a take, and record again if a beat missed.
