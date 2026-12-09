<div align="center">

<img src="public/papertrail.png" alt="Papertrail folded-paper logo" width="120" />

# papertrail

A lightweight personal notebook with rich text, thoughtful organization, and browser-local storage. No accounts, subscriptions, or backend to configure.

</div>

## Start writing

Install [Node.js](https://nodejs.org/) **20.9 or newer**, then open a terminal:

```bash
git clone https://github.com/enigmatronix13/papertrail.git
cd papertrail
npm ci
npm run dev
```

Open **http://localhost:3000** in your browser. Keep the terminal running while you use the app; press `Ctrl+C` to stop it. If port 3000 is occupied, use `npm run dev -- --port 3001` and open the address printed in the terminal.

Already have a local copy? Run `git pull`, then `npm ci` before starting the app to pick up the latest changes.

## What you can do

- **Write comfortably:** headings, bold, italic, underline, strikethrough, lists, quotes, links, alignment, text colors, and highlighting.
- **Keep things organized:** folders, multiple tags, pinned notes, favorites, content search, sorting, and list or grid layouts.
- **Manage your notes:** duplicate, move to the bin, undo deletion, restore, or permanently delete with confirmation.
- **Make it yours:** light and dark themes, writing font, text size, page width, and a curated accent palette.
- **Bring your writing with you:** import TXT and Markdown; export individual notes as TXT, Markdown, or HTML; export all notes in a ZIP. Use **Print / save PDF** for a document formatted for printing.

## Your notes and privacy

Notes, formatting, and preferences are saved in **IndexedDB in your browser**. Typing is saved automatically; `Ctrl/Cmd+S` saves immediately.

Data belongs to the browser profile and site address you use. Different browsers, ports, or domains have separate notebooks. Clearing site data removes your notes, and private browsing may discard them when the session ends. Export copies of important writing before clearing storage or changing devices. There is no cloud sync or account recovery.

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl/Cmd+N` | Create a note |
| `Ctrl/Cmd+K` | Search notes |
| `Ctrl/Cmd+S` | Save immediately |
| `Ctrl/Cmd+B` | Bold in the editor |
| `Ctrl/Cmd+I` | Italic in the editor |
| `Escape` | Close search or settings |

## Development

Papertrail uses **Next.js App Router**, **React**, **TypeScript**, **Tailwind CSS**, **Tiptap**, **Dexie**, **Lucide**, and **JSZip**.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run lint` | Check application source with ESLint |
| `npm run build` | Type-check and create a production build |
| `npm start` | Serve the production build |

The interface and editor live in `src/app/page.tsx`, theme styles in `src/app/globals.css`, and the database schema and storage helpers in `src/lib/db.ts`.

## Deploy on Vercel

1. Import this GitHub repository into [Vercel](https://vercel.com/new).
2. Keep the **Next.js** framework preset and repository root directory.
3. Deploy with the default build settings. No environment variables or database service are required.

For a production build on your own computer:

```bash
npm ci
npm run build
npm start
```

Deploying the app does not upload or transfer your existing browser-local notes. Export them from the old address before moving to a new one.

## License

See [LICENSE](LICENSE).

## Versions and updates

The installed version appears at the bottom of **Settings**. See [CHANGELOG.md](CHANGELOG.md) for release notes and [Git tags](https://github.com/enigmatronix13/papertrail/tags) for the matching source snapshots.

Releases use `MAJOR.MINOR.PATCH`: fixes increment PATCH, new compatible features increment MINOR, and breaking changes increment MAJOR. For each release, update the package version and lockfile together (`npm version <version> --no-git-tag-version`), update the changelog, then commit and tag that commit as `v<version>`.

With Vercel connected to `main`, a push triggers a build. The live production app updates after a successful deployment; a failed build leaves the previous deployment running. Vercel records the Git commit for each deployment. Tags document releases, while the configured production branch controls deployment.

### Writing fonts and lists

Choose from nine writing fonts in **Settings → Writing font**. Lora, Merriweather, Source Serif 4, Inter, and IBM Plex Mono are bundled with the app; the original system-font options remain available. Font preferences persist in this browser.

Use the numbered or bulleted list toolbar buttons to start a list. `Enter` adds the next item, `Tab` nests an item, `Shift+Tab` moves it back, and `Enter` on an empty item exits the list.
