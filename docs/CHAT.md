# Chat with the reader's own Claude

Every page has a round chat button in the lower right corner that opens a chat panel from the right; the front page sidebar also has a Connect Claude button that opens the same panel. On a story page the panel can also write the deep dive. It writes the deep dive and answers follow-up questions. The site never calls a model: the panel talks to a small program on the reader's computer, the bridge, which runs Claude Code (`claude -p`) with the reader's own login. No API key is involved.

```
story page  ──fetch──>  bridge on 127.0.0.1:8771  ──spawn──>  claude -p  ──MCP──>  /mcp on the site
```

## The bridge

`scripts/claude-bridge.mjs` is one file without dependencies. The site serves the same text at `/claude-bridge.mjs` (from `worker/bridge-source.js`). After changing the bridge, run `node scripts/sync-bridge.mjs`; `scripts/check-bridge.mjs` fails when the two differ.

A reader starts it with `node claude-bridge.mjs` and leaves the terminal open. It needs Node.js 18 or later and a signed-in Claude Code.

| Setting | Default | Meaning |
| --- | --- | --- |
| `TROPHET_PORT` | `8771` | Port on 127.0.0.1. The panel expects 8771. |
| `TROPHET_ORIGINS` | `https://nyheter.sp1e.se` | Pages that may use the bridge, comma separated. |
| `TROPHET_MODEL` | `sonnet` | Model alias passed to Claude Code. |
| `CLAUDE_BIN` | `claude` | Path to Claude Code. |

`--origin <address>` on the command line adds a page to the allowed list; it can be repeated. Off the published site the panel's setup steps show the command with `--origin` for the page the reader is on.

Local preview: `node scripts/claude-bridge.mjs --origin http://localhost:8770` next to `node scripts/preview.mjs`.

On Windows the bridge looks for `claude.exe` on `PATH` first. An npm install of Claude Code only gives `claude.cmd`, which Node cannot start without a shell, so the bridge reads the shim and runs the program it points to (`cli.js` with the running Node, or a `claude.exe`). It never starts Claude through a shell.

## What the bridge allows

- Requests only from the listed origins, and only under the host name `127.0.0.1:8771` or `localhost:8771`. Other web pages and DNS rebinding get 403.
- Claude Code gets `WebSearch`, `WebFetch` and the Daily Trophet MCP server of the page that asked. It gets no shell, no file tools, no user settings, hooks or other MCP servers (`--tools`, `--strict-mcp-config`, `--setting-sources ""`).
- A conversation continues only with a session id the running bridge handed out, never another Claude Code session on the computer.
- The stream tells the panel the session id as soon as Claude Code names it, so a turn the reader stops can still be continued.
- One question at a time, messages up to 6,000 characters, 10 minutes per turn.
- Up to four pasted images per question: PNG, JPEG, GIF or WebP, at most 3.75 MB each. The bridge checks that the bytes match the type. The question goes to Claude Code as one stream-json user message (`--input-format stream-json`), so the images travel with the text.
- Claude Code runs in `~/.daily-trophet-bridge`, an empty folder of its own.

## The panel

No page calls the bridge until the reader opens the panel, so a browser never asks for local network access on a plain page view. The sidebar button shows the last known state from `localStorage` (`wb_bridge_v1`) and is hidden on narrow screens, where the chat button remains.


The reader can paste images, such as screenshots, into the question box with Ctrl+V. The panel draws each image again at most 1568 px on the long side and sends it as PNG, or as JPEG when the PNG is larger than 1.5 MB. Thumbnails show until the question is sent. `/health` reports `version: 2`; an older bridge drops images, so the panel asks the reader to download and restart it before it sends any.

`worker/chat.js` holds the markup, styles and client. The deep-dive button in the panel uses the same one-time ticket as the rest of the deep-dive section (`window.dailyTrophetDeepDive` in `worker/deep-dive-view.js`), so the text is saved with `save_deep_dive` and appears on the page. Answers are shown as plain text.

A browser may ask the reader to allow the page to reach the local network before the first request to 127.0.0.1. Safari blocks requests from an https page to http://127.0.0.1, so the panel shows the setup steps there; the "Deep dive with Claude" link still works.
