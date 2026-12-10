# Changelog

Versions describe the app, not the IndexedDB schema. A release does not clear existing notes.

## [1.1.1] — 2026-12-10

### Fixed

- Added a proper gutter for ordered-list markers so multi-digit numbers remain fully visible, including in monospace fonts and nested lists.
- Made the note body scroll independently while the note title, save status, toolbar, and application panels stay fixed. The notes list and navigation retain their own scrolling when needed.
- Prevented scroll gestures at the ends of a note from moving the whole page.

## [1.1.0] — 2026-12-09

### Added

- Bundled Lora, Merriweather, Source Serif 4, Inter, and IBM Plex Mono writing fonts, alongside the four existing choices. Fonts are served by the app and work without third-party font requests.
- Version number in Settings, this changelog, and Git release tags for identifying deployments.
- Tab and Shift+Tab to indent and outdent list items.

### Fixed

- Restored ordered and unordered list markers removed by the CSS reset, including nested lists and more compact list-item spacing.
- Constrained long pasted lines and code blocks to the editor width.
- Set a 16px minimum for editable text and controls on touch devices to avoid small-input focus zoom. Manual browser zoom remains available.

### Known investigation

- A reported browser zoom-percentage change after pasting from Notepad has not been reproduced. No application code changes browser zoom; the paste layout and touch-focus fixes above address related layout behavior.

## Earlier baseline

The app previously used package version 1.0.0 without release tags. It included browser-local notes, rich text, organization, import/export, themes, the Papertrail logo, and collapsible navigation. Release tracking starts with v1.1.0; earlier changes remain in Git history.
