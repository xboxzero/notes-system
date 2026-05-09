# Contributing to CapturePad

Thanks for your interest. CapturePad is a small, opinionated project — PRs and issues are welcome, but please read this first so we don't waste each other's time.

## Ground rules

1. **No build step, no frameworks, no trackers.** This is vanilla HTML, CSS, and JavaScript. Don't add a bundler, don't pull in React, don't add analytics. If your change requires `npm install`, it's the wrong change.
2. **No accounts, no servers.** Notes live in the user's browser. Anything that uploads, syncs, or phones home is out of scope.
3. **Keep it small.** The whole point is that this loads instantly and works offline. Watch the asset budget.
4. **The guide is opinionated on purpose.** It recommends specific techniques (Cornell, ODAQ, concept tags, Zettelkasten) because they're well-researched. Adding "alternative" frameworks dilutes the value. If you want to argue for a swap, open an issue first.

## Good first contributions

- **Translations** of the guide into other languages (`guide/<lang>/index.html`).
- **Brainstorming templates** &mdash; SCAMPER buttons, Six Hats helpers in the app toolbar.
- **Weekly review view** &mdash; surface notes with orphan `[Q]` and `[!]` tags.
- **Markdown import** &mdash; round-trip the export format back into the app.
- **Dark mode** &mdash; the palette is in `assets/style.css` under `:root`. Add a `prefers-color-scheme: dark` block.
- **A11y audit** &mdash; keyboard navigation, focus rings, ARIA labels on the toolbar.

## Workflow

1. Fork and branch from `master`.
2. Make your change. Test by opening `index.html` directly, or run `python3 -m http.server 8080` from the repo root.
3. Verify the app still works in a fresh browser profile (no `localStorage`).
4. Open a PR. Describe what changed and why.

## Style

- 2-space indent, single quotes in JS, double quotes in HTML attributes.
- Match the existing palette and typography. The look is intentional.
- No semicolons in CSS values that don't need them; do use semicolons in JS.
- Keep functions small and named. Avoid clever one-liners.

## Issues

When filing a bug, include:

- Browser and version.
- Steps to reproduce.
- What you expected vs. what happened.
- Whether `localStorage` had existing notes (and roughly how many).

Feature requests welcome — but read the **Ground rules** above. "Add cloud sync" will be closed.

## License

By contributing, you agree your work is licensed under [MIT](LICENSE).
