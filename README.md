# CapturePad

> **Capture ideas before they evaporate.**
> A free, open-source notepad for meetings and brainstorming &mdash; built on Cornell, ODAQ, and Zettelkasten.

[**Open the app &rarr;**](https://xboxzero.github.io/notes-system/app/) &middot; [**Read the guide &rarr;**](https://xboxzero.github.io/notes-system/guide/)

---

## What it is

CapturePad is two things in one repository:

1. **A small, fast, browser-based notepad** for meetings and brainstorming.
   No account, no server, no tracking &mdash; notes are saved in your browser's
   `localStorage`. Export to Markdown anytime.
2. **A practical guide** explaining the techniques the app is built on:
   Cornell notes, the ODAQ frame, brainwriting 6-3-5, Six Thinking Hats,
   verbatim quotes, concept tags, Zettelkasten, PARA.

The whole thing is a static site &mdash; HTML, CSS, vanilla JavaScript. No build step.
Drop the folder onto any web host. Or just open `index.html` in a browser.

## Why it exists

Most meeting notes capture *words*, not *ideas*. Verbatim transcripts feel safe
but block real understanding. Conceptual moments &mdash; an analogy, an unspoken
assumption, a question that reframes the problem &mdash; are the most fragile and
the most valuable. They evaporate within minutes if you only write the conclusion.

CapturePad is opinionated about catching those moments.

## Features

- **ODAQ template** &mdash; Outcome, Decision, Action, Question. The four lines every meeting needs.
- **Concept tags** &mdash; `[C]` claim, `[A]` assumption, `[Q]` question, `[!]` metaphor, `[?]` unclear, `[><]` contradiction. One click to insert.
- **Verbatim quote button** &mdash; wrap a selection in `"…"` so paraphrasing doesn't kill the texture.
- **Auto-save** to `localStorage`, with a debounced "saved" indicator.
- **Search** across all notes from the sidebar.
- **Export to Markdown** &mdash; download a `.md` file or copy to clipboard.
- **No tracking, no account, no server.** All data stays in your browser.
- **Keyboard shortcut**: `Ctrl/Cmd + Shift + Q` to wrap selection in quotes.

## Quick start

### Use it (zero setup)

Visit **<https://xboxzero.github.io/notes-system/app/>**.

### Run it locally

```bash
git clone https://github.com/xboxzero/notes-system.git
cd notes-system
# any static server works; here are a few options:
python3 -m http.server 8080
# or
npx serve .
```

Then open <http://localhost:8080>.

### Host your own copy

It's a static site. Any of these work:

- **GitHub Pages** &mdash; fork the repo, enable Pages on the `master` branch, you're done.
- **Netlify / Cloudflare Pages / Vercel** &mdash; drag-and-drop the folder.
- **Your own server** &mdash; `rsync` the files into any web root.

## How to use it

1. **Open the app.** Click **+ New** to start a meeting.
2. **Fill ODAQ first.** Even if briefly. Lines you fill in are searchable later.
3. **Take notes in the body.** Use the toolbar to drop concept tags as you go:
   - `[C]` for claims someone is asserting
   - `[A]` for assumptions (often unspoken)
   - `[Q]` for open questions
   - `[!]` for analogies and metaphors &mdash; capture verbatim
   - `[?]` for things you don't understand yet
   - `[><]` for contradictions with something else said
4. **Wrap quotes verbatim.** Select the text, click the `" verbatim "` button (or hit `Ctrl/Cmd+Shift+Q`).
5. **Export when done.** `Export .md` saves a file; `Copy as Markdown` puts it on your clipboard.
6. **Within 24 hours**, do a synthesis pass &mdash; promote the best `[!]` and `[Q]` lines
   to atomic notes in your second brain (Obsidian, Logseq, etc.).

The full reasoning is in the [guide](https://xboxzero.github.io/notes-system/guide/).

## Project structure

```
notes-system/
├── index.html              # Landing page
├── app/
│   └── index.html          # CapturePad app
├── guide/
│   └── index.html          # The guide (single-page, with sidebar TOC)
├── assets/
│   ├── style.css           # Shared styles
│   └── app.js              # CapturePad logic (vanilla JS, no deps)
├── .nojekyll               # Tell GitHub Pages to skip Jekyll
├── LICENSE                 # MIT
├── CONTRIBUTING.md
└── README.md
```

## Contributing

PRs welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for ground rules.

Good first contributions:

- Translations of the guide.
- Additional brainstorming templates (e.g. SCAMPER, Six Hats helpers in the app).
- A "weekly review" view that surfaces orphan tags.
- Import from Markdown.
- Dark mode.
- A11y audit.

## License

[MIT](LICENSE) &mdash; do whatever you want, just keep the notice.

## Credits

The guide draws on:

- Walter Pauk (Cornell method)
- Alex Osborn, Bernd Rohrbach (brainwriting 6-3-5)
- Edward de Bono (Six Thinking Hats)
- Niklas Luhmann, Andy Matuschak (Zettelkasten / evergreen notes)
- Tiago Forte (PARA, Building a Second Brain)
- Nielsen Norman Group (affinity diagrams)

Full source list at the bottom of the [guide](https://xboxzero.github.io/notes-system/guide/#sources).

---

Built with no frameworks, no trackers, no accounts.
