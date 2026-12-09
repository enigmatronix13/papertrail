# Papertrail

A quiet, local-first notebook for writing and organizing notes. Papertrail keeps notes and preferences in IndexedDB in your browser. It does not require an account or a backend.

## Requirements

- Node.js 20.9 or newer
- npm

## Develop

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Use `Ctrl`/`Cmd` + `N` for a note, `Ctrl`/`Cmd` + `K` to search, and `Ctrl`/`Cmd` + `S` to save immediately.

## Build and run

```bash
npm run build
npm start
```

The app is a standard Next.js App Router project and can be deployed to Vercel. All user data is browser-local; clearing site storage removes it. Use export to keep a separate copy of notes.

## Included features

- Rich-text writing with headings, lists, links, alignment, highlighting and text colors
- IndexedDB persistence with debounced autosave
- Search, sorting, folders, tags, pinned notes, favorites, trash, restore and duplicate
- TXT, Markdown and HTML export, print-to-PDF, ZIP export, and TXT/Markdown import
- Light and dark themes with font, size, width, accent and layout settings
