import Dexie, { type Table } from 'dexie';

export type Note = {
  id: string; title: string; content: string; folderId: string | null; tags: string[];
  isPinned: boolean; isFavorite: boolean; isDeleted: boolean; createdAt: number; updatedAt: number;
};
export type Folder = { id: string; name: string; createdAt: number };
export type Preferences = { id: 'settings'; theme: 'light' | 'dark'; font: string; fontSize: number; width: number; accent: string; layout: 'list' | 'grid' };

class PapertrailDB extends Dexie {
  notes!: Table<Note, string>; folders!: Table<Folder, string>; preferences!: Table<Preferences, string>;
  constructor() {
    super('papertrail');
    this.version(1).stores({
      notes: 'id, title, folderId, isPinned, isFavorite, isDeleted, createdAt, updatedAt, *tags',
      folders: 'id, name, createdAt', preferences: 'id',
    });
  }
}
export const db = new PapertrailDB();
export const defaultPreferences: Preferences = { id: 'settings', theme: 'light', font: 'Georgia', fontSize: 18, width: 700, accent: '#99775b', layout: 'list' };
export const makeId = () => crypto.randomUUID();
export const plainText = (html: string) => {
  if (typeof document === 'undefined') return html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ');
  const node = document.createElement('div'); node.innerHTML = html; return (node.textContent || '').trim();
};
export const titleFrom = (html: string) => plainText(html).split('\n').map(x => x.trim()).find(Boolean)?.slice(0, 64) || 'Untitled note';
export const saveBlob = (name: string, blob: Blob) => { const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = name; link.click(); URL.revokeObjectURL(link.href); };
