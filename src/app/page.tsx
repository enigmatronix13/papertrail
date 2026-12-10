'use client';

import Image from 'next/image';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Editor, EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Link from '@tiptap/extension-link';
import TextAlign from '@tiptap/extension-text-align';
import Highlight from '@tiptap/extension-highlight';
import TextStyle from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import JSZip from 'jszip';
import { ListIndentation } from '@/lib/editor/extensions';
import { writingFonts, writingFontFamily } from '@/lib/fonts';
import { APP_VERSION } from '@/lib/release';
import {
  AlignCenter, AlignLeft, AlignRight, Bold, Check, ChevronLeft, ChevronRight, Clock3, FileDown, FilePlus2,
  FileText, Folder, Heart, Italic, Keyboard, Link2, List, ListOrdered, Menu, Moon, MoreHorizontal, Pin,
  Plus, Quote, Search, Settings2, SlidersHorizontal, Strikethrough, Sun, Tag, Trash2,
  Underline as UnderlineIcon, X, Download,
} from 'lucide-react';
import { db, defaultPreferences, makeId, plainText, saveBlob, titleFrom, type Folder as NoteFolder, type Note, type Preferences } from '@/lib/db';

type View = 'all' | 'pinned' | 'favorites' | 'deleted' | 'folder' | 'tag';
const initialFolders: NoteFolder[] = [];
const displayDate = (stamp: number) => new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(stamp);

function Toolbar({ editor }: { editor: Editor | null }) {
  const [more, setMore] = useState(false);
  if (!editor) return null;
  const action = (label: string, icon: React.ReactNode, run: () => void, active = false) => <button key={label} type="button" title={label} aria-label={label} className={`tool ${active ? 'active' : ''}`} onMouseDown={e => e.preventDefault()} onClick={run}>{icon}</button>;
  const promptLink = () => { const url = window.prompt('Paste a link'); if (url) editor.chain().focus().setLink({ href: url }).run(); };
  return <div className="toolbar" role="toolbar" aria-label="Text formatting">
    {action('Bold', <Bold size={16}/>, () => editor.chain().focus().toggleBold().run(), editor.isActive('bold'))}
    {action('Italic', <Italic size={16}/>, () => editor.chain().focus().toggleItalic().run(), editor.isActive('italic'))}
    {action('Underline', <UnderlineIcon size={16}/>, () => editor.chain().focus().toggleUnderline().run(), editor.isActive('underline'))}
    {action('Strikethrough', <Strikethrough size={16}/>, () => editor.chain().focus().toggleStrike().run(), editor.isActive('strike'))}
    <span className="divider"/>
    <select aria-label="Heading style" className="toolbar-select" value={editor.isActive('heading', { level: 1 }) ? 'h1' : editor.isActive('heading', { level: 2 }) ? 'h2' : editor.isActive('heading', { level: 3 }) ? 'h3' : 'p'} onChange={e => { const v = e.target.value; if (v === 'p') editor.chain().focus().setParagraph().run(); else editor.chain().focus().toggleHeading({ level: Number(v[1]) as 1|2|3 }).run(); }}>
      <option value="p">Paragraph</option><option value="h1">Heading 1</option><option value="h2">Heading 2</option><option value="h3">Heading 3</option>
    </select>
    {action('Bulleted list', <List size={16}/>, () => editor.chain().focus().toggleBulletList().run(), editor.isActive('bulletList'))}
    {action('Numbered list', <ListOrdered size={16}/>, () => editor.chain().focus().toggleOrderedList().run(), editor.isActive('orderedList'))}
    {action('Block quote', <Quote size={16}/>, () => editor.chain().focus().toggleBlockquote().run(), editor.isActive('blockquote'))}
    {action('Insert divider', <span className="hr-icon">—</span>, () => editor.chain().focus().setHorizontalRule().run())}
    <span className="divider"/>
    {action('Add link', <Link2 size={16}/>, promptLink, editor.isActive('link'))}
    <div className="toolbar-more-wrap"><button type="button" className={`tool ${more ? 'active' : ''}`} title="More formatting" onClick={() => setMore(!more)}><MoreHorizontal size={17}/></button>
      {more && <div className="popover formatting-pop"><label>Text color <input aria-label="Text color" type="color" defaultValue="#413d38" onChange={e => editor.chain().focus().setColor(e.target.value).run()}/></label><label>Highlight <input aria-label="Highlight color" type="color" defaultValue="#f2e5a8" onChange={e => editor.chain().focus().toggleHighlight({ color: e.target.value }).run()}/></label><div className="align-row">{action('Align left', <AlignLeft size={15}/>, () => editor.chain().focus().setTextAlign('left').run())}{action('Align center', <AlignCenter size={15}/>, () => editor.chain().focus().setTextAlign('center').run())}{action('Align right', <AlignRight size={15}/>, () => editor.chain().focus().setTextAlign('right').run())}</div></div>}
    </div>
  </div>;
}

function WritingEditor({ note, preferences, onUpdate, registerFlush }: { note: Note; preferences: Preferences; onUpdate: (id: string, title: string, content: string, immediate?: boolean) => void; registerFlush: (flush: () => void) => void }) {
  const latest = useRef(onUpdate); latest.current = onUpdate;
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const statusTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [saveLabel, setSaveLabel] = useState('Saved on this device');
  const markSaving = () => {
    setSaveLabel('Saving…');
    if (statusTimeout.current) clearTimeout(statusTimeout.current);
    statusTimeout.current = setTimeout(() => setSaveLabel('Saved on this device'), 900);
  };
  const editor = useEditor({
    extensions: [StarterKit, ListIndentation, Underline, Link.configure({ openOnClick: false, autolink: true }), TextAlign.configure({ types: ['heading', 'paragraph'] }), Highlight.configure({ multicolor: true }), TextStyle, Color],
    content: note.content || '', immediatelyRender: false,
    onBlur: ({ editor: current }) => {
      if (timeout.current) clearTimeout(timeout.current);
      markSaving();
      latest.current(note.id, note.title, current.getHTML());
    },
    onUpdate: ({ editor: current }) => {
      markSaving();
      if (timeout.current) clearTimeout(timeout.current);
      const html = current.getHTML();
      timeout.current = setTimeout(() => latest.current(note.id, note.title, html), 450);
    },
    editorProps: { attributes: { class: 'writing-content', spellcheck: 'true', 'aria-label': 'Note content' } },
  }, [note.id]);
  useEffect(() => () => { if (timeout.current) clearTimeout(timeout.current); if (statusTimeout.current) clearTimeout(statusTimeout.current); }, []);
  useEffect(() => {
    registerFlush(() => {
      if (timeout.current) clearTimeout(timeout.current);
      latest.current(note.id, note.title, editor?.getHTML() || note.content, true);
      setSaveLabel('Saved on this device');
    });
    return () => registerFlush(() => {});
  }, [editor, note.id, note.title, note.content, registerFlush]);
  const wc = editor ? plainText(editor.getHTML()).split(/\s+/).filter(Boolean).length : 0;
  const cc = editor ? plainText(editor.getHTML()).length : 0;
  return <div className="editor-column" style={{ '--writing-width': `${preferences.width}px`, '--writing-font': writingFontFamily(preferences.font), '--writing-size': `${preferences.fontSize}px` } as React.CSSProperties}>
    <div className="editor-topline"><span className="save-state"><Check size={13}/> {saveLabel}</span><div className="counts">{wc} words <span>·</span> {cc} characters</div></div>
    <input aria-label="Note title" className="note-title-input" value={note.title} placeholder="Untitled note" onChange={e => {markSaving();latest.current(note.id, e.target.value, editor?.getHTML() || note.content);}}/>
    <Toolbar editor={editor}/><EditorContent className="note-body-scroll" editor={editor}/>
  </div>;
}

export default function Home() {
  const [notes, setNotes] = useState<Note[]>([]); const [folders, setFolders] = useState<NoteFolder[]>(initialFolders);
  const [prefs, setPrefs] = useState<Preferences>(defaultPreferences); const [activeId, setActiveId] = useState<string | null>(null);
  const [view, setView] = useState<View>('all'); const [folderId, setFolderId] = useState<string | null>(null); const [selectedTag, setSelectedTag] = useState('');
  const [query, setQuery] = useState(''); const [searchOpen, setSearchOpen] = useState(false); const [settingsOpen, setSettingsOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true); const [sort, setSort] = useState('recent'); const [toast, setToast] = useState(''); const [toastUndoId, setToastUndoId] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null); const saveTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const flushEditor = useRef<() => void>(() => {});
  const active = notes.find(n => n.id === activeId) || null;
  const notify = useCallback((message: string, undoId: string | null = null) => { setToast(message); setToastUndoId(undoId); window.setTimeout(() => { setToast(''); setToastUndoId(null); }, 2300); }, []);
  const refresh = useCallback(async () => { const [n, f, p] = await Promise.all([db.notes.toArray(), db.folders.toArray(), db.preferences.get('settings')]); setNotes(n); setFolders(f); if (p) setPrefs(p); }, []);
  useEffect(() => { void refresh(); }, [refresh]);

  const createNote = useCallback(async (content = '') => {
    const now = Date.now(); const note: Note = { id: makeId(), title: 'Untitled note', content, folderId: null, tags: [], isPinned: false, isFavorite: false, isDeleted: false, createdAt: now, updatedAt: now };
    await db.notes.add(note); setNotes(prev => [note, ...prev]); setView('all'); setActiveId(note.id); return note;
  }, []);
  const updateNote = useCallback((id: string, title: string, content: string, immediate = false) => {
    const savedTitle = title === 'Untitled note' && plainText(content).trim() ? titleFrom(content) : title || 'Untitled note';
    const updatedAt = Date.now(); setNotes(prev => prev.map(n => n.id === id ? { ...n, title: savedTitle, content, updatedAt } : n));
    if (saveTimers.current[id]) clearTimeout(saveTimers.current[id]);
    if (immediate) void db.notes.update(id, { title: savedTitle, content, updatedAt });
    else saveTimers.current[id] = setTimeout(() => { void db.notes.update(id, { title: savedTitle, content, updatedAt }); }, 400);
  }, []);
  const persist = async (id: string, changes: Partial<Note>) => { await db.notes.update(id, { ...changes, updatedAt: Date.now() }); setNotes(prev => prev.map(n => n.id === id ? { ...n, ...changes, updatedAt: Date.now() } : n)); };
  const matching = useMemo(() => {
    const q = query.toLocaleLowerCase().trim(); const result = notes.filter(n => {
      if (view === 'deleted') { if (!n.isDeleted) return false; } else if (n.isDeleted) return false;
      if (view === 'pinned' && !n.isPinned) return false; if (view === 'favorites' && !n.isFavorite) return false;
      if (view === 'folder' && n.folderId !== folderId) return false; if (view === 'tag' && !n.tags.includes(selectedTag)) return false;
      return !q || `${n.title} ${plainText(n.content)} ${n.tags.join(' ')}`.toLocaleLowerCase().includes(q) || (folders.find(f => f.id === n.folderId)?.name || '').toLocaleLowerCase().includes(q);
    });
    return result.sort((a,b) => a.isPinned === b.isPinned ? (sort === 'oldest' ? a.updatedAt-b.updatedAt : sort === 'az' ? a.title.localeCompare(b.title) : b.updatedAt-a.updatedAt) : a.isPinned ? -1 : 1);
  }, [notes, folders, view, folderId, selectedTag, query, sort]);
  useEffect(() => { if (activeId && !matching.some(n => n.id === activeId)) setActiveId(null); }, [matching, activeId]);
  useEffect(() => {
    const handle = (e: KeyboardEvent) => { const mod = e.metaKey || e.ctrlKey; if (mod && e.key.toLowerCase() === 'n') { e.preventDefault(); void createNote(); }
      else if (mod && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearchOpen(true); window.setTimeout(() => document.querySelector<HTMLInputElement>('.search-input')?.focus(), 0); }
      else if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); if (active) { flushEditor.current(); notify('Saved'); } }
      else if (e.key === 'Escape') { setSettingsOpen(false); setSearchOpen(false); }
    }; window.addEventListener('keydown', handle); return () => window.removeEventListener('keydown', handle);
  }, [active, createNote, notify]);
  const titleForView = view === 'pinned' ? 'Pinned notes' : view === 'favorites' ? 'Favorites' : view === 'deleted' ? 'Recently deleted' : view === 'folder' ? folders.find(f=>f.id===folderId)?.name || 'Folder' : view === 'tag' ? `# ${selectedTag}` : 'All notes';
  const changeView = (next: View, id: string | null = null) => { setView(next); setFolderId(id); setActiveId(null); };
  const addFolder = async () => { const name = window.prompt('Name your folder'); if (!name?.trim()) return; const item={id:makeId(), name:name.trim(), createdAt:Date.now()}; await db.folders.add(item); setFolders(prev=>[...prev,item]); };
  const renameFolder = async (f: NoteFolder) => { const name=window.prompt('Rename folder',f.name); if (!name?.trim()) return; await db.folders.update(f.id,{name:name.trim()}); setFolders(prev=>prev.map(x=>x.id===f.id?{...x,name:name.trim()}:x)); };
  const removeFolder = async (f: NoteFolder) => { if (!window.confirm(`Delete “${f.name}”? Notes will move to All notes.`)) return; await db.transaction('rw',db.folders,db.notes,async()=>{await db.folders.delete(f.id); await db.notes.where('folderId').equals(f.id).modify({folderId:null});}); setFolders(prev=>prev.filter(x=>x.id!==f.id)); setNotes(prev=>prev.map(n=>n.folderId===f.id?{...n,folderId:null}:n)); if(folderId===f.id)changeView('all'); };
  const addTag = async () => { if (!active) return; const raw=window.prompt('Add a tag', active.tags.join(', ')); if(raw===null)return; const tags=[...new Set(raw.split(',').map(s=>s.trim()).filter(Boolean))]; await persist(active.id,{tags}); };
  const duplicate = async (n: Note) => { const copy=await createNote(n.content); const updated={...copy,title:`${n.title} copy`,folderId:n.folderId,tags:[...n.tags]}; await db.notes.update(copy.id,updated); setNotes(prev=>prev.map(x=>x.id===copy.id?updated:x)); notify('Note duplicated'); };
  const deleteNote = async (n: Note) => { await persist(n.id,{isDeleted:true}); setActiveId(null); notify('Moved to Recently deleted',n.id); };
  const exportNote = (n: Note, format: string) => {
    const suggestedName=(n.title||'Untitled note').replace(/[\\/:*?"<>|]/g,'-');
    const name=window.prompt('Export filename',suggestedName)?.trim().replace(/[\\/:*?"<>|]/g,'-'); if(!name)return;
    const text=plainText(n.content); let blob: Blob; const ext=format;
    if(format==='txt') blob=new Blob([`${n.title}\n\n${text}`],{type:'text/plain'});
    else if(format==='md') { const holder=document.createElement('div'); holder.innerHTML=n.content; const md=(node: Node):string=>{if(node.nodeType===Node.TEXT_NODE)return node.textContent||''; if(node.nodeType!==Node.ELEMENT_NODE)return ''; const el=node as HTMLElement; const inner=Array.from(node.childNodes).map(md).join(''); switch(el.tagName){case'H1':return `# ${inner}\n\n`;case'H2':return `## ${inner}\n\n`;case'H3':return `### ${inner}\n\n`;case'P':return `${inner}\n\n`;case'LI':return `- ${inner}\n`;case'B':case'STRONG':return `**${inner}**`;case'I':case'EM':return `*${inner}*`;case'BLOCKQUOTE':return inner.split('\n').map(l=>l?`> ${l}`:l).join('\n');case'BR':return '\n';default:return inner;}}; blob=new Blob([`# ${n.title}\n\n${Array.from(holder.childNodes).map(md).join('')}`],{type:'text/markdown'}); }
    else if(format==='html') blob=new Blob([`<!doctype html><meta charset="utf-8"><title>${n.title}</title><article><h1>${n.title}</h1>${n.content}</article>`],{type:'text/html'});
    else { const print=window.open('','_blank'); if(!print){notify('Allow pop-ups to print this note');return;} print.document.write(`<!doctype html><html><head><title>${n.title}</title><style>@page{margin:24mm}body{font:16px/1.75 Georgia,serif;max-width:680px;margin:50px auto;color:#333}h1{font:32px/1.2 Arial,sans-serif;margin-bottom:40px}blockquote{border-left:2px solid #b9a895;padding-left:18px;color:#766}</style></head><body><h1>${n.title}</h1>${n.content}</body></html>`); print.document.close(); print.focus(); print.print(); return; }
    saveBlob(`${name}.${ext}`,blob);
  };
  const exportAll = async () => { const zip=new JSZip(); notes.filter(n=>!n.isDeleted).forEach(n=>zip.file(`${n.title.replace(/[\\/:*?"<>|]/g,'-')||'Untitled'}.html`,`<h1>${n.title}</h1>${n.content}`)); const blob=await zip.generateAsync({type:'blob'}); saveBlob('papertrail-notes.zip',blob); };
  const importFiles = async (files: FileList | null) => { if(!files)return; for(const file of Array.from(files)){const text=await file.text(); let title=file.name.replace(/\.(txt|md)$/i,''); let content=''; if(/\.md$/i.test(file.name)){content=text.split(/\n/).map(line=>{if(line.startsWith('# ')){title ||= line.slice(2);return `<h1>${line.slice(2)}</h1>`;} if(line.startsWith('## '))return `<h2>${line.slice(3)}</h2>`; return line?`<p>${line.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}</p>`:'<p></p>';}).join('');}else content=`<p>${text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').split('\n').join('</p><p>')}</p>`; const now=Date.now();const n:Note={id:makeId(),title:title||titleFrom(content),content,folderId:null,tags:[],isPinned:false,isFavorite:false,isDeleted:false,createdAt:now,updatedAt:now}; await db.notes.add(n);setNotes(prev=>[n,...prev]);} notify('Notes imported'); };
  const updatePrefs = async (changes: Partial<Preferences>) => { const next={...prefs,...changes}; setPrefs(next); await db.preferences.put(next); };

  return <main className={`app-shell ${prefs.theme} ${active ? 'has-note' : ''} ${sidebarOpen ? '' : 'sidebar-collapsed'}`} style={{'--accent':prefs.accent} as React.CSSProperties}>
    {sidebarOpen && <aside className="sidebar" id="notebook-navigation">
      <div className="brand"><div className="brand-mark"><Image src="/papertrail.png" alt="" width={32} height={35} priority /></div><span>papertrail</span><button className="icon-btn sidebar-collapse" aria-label="Collapse sidebar" aria-expanded={true} aria-controls="notebook-navigation notebook-notes" onClick={()=>setSidebarOpen(false)}><ChevronLeft size={16}/></button></div>
      <button className="new-note-btn" onClick={()=>void createNote()}><Plus size={17}/> New note <kbd>⌘ N</kbd></button>
      <button className="search-trigger" onClick={()=>setSearchOpen(true)}><Search size={16}/> Search notes <kbd>⌘ K</kbd></button>
      <nav className="nav-group"><button className={`nav-item ${view==='all'?'selected':''}`} onClick={()=>changeView('all')}><FileText size={16}/> All notes <span>{notes.filter(n=>!n.isDeleted).length}</span></button><button className={`nav-item ${view==='pinned'?'selected':''}`} onClick={()=>changeView('pinned')}><Pin size={15}/> Pinned</button><button className={`nav-item ${view==='favorites'?'selected':''}`} onClick={()=>changeView('favorites')}><Heart size={15}/> Favorites</button></nav>
      <div className="section-head"><span>Folders</span><button className="icon-btn" title="Add folder" aria-label="Add folder" onClick={()=>void addFolder()}><Plus size={15}/></button></div>
      <nav className="nav-group folders-nav">{folders.map(f=><div className={`nav-item folder-item ${view==='folder'&&folderId===f.id?'selected':''}`} key={f.id}><button onClick={()=>changeView('folder',f.id)}><Folder size={15}/>{f.name}<span>{notes.filter(n=>n.folderId===f.id&&!n.isDeleted).length}</span></button><div className="folder-actions"><button aria-label={`Rename ${f.name}`} onClick={()=>void renameFolder(f)}><MoreHorizontal size={14}/></button><button aria-label={`Delete ${f.name}`} onClick={()=>void removeFolder(f)}><X size={13}/></button></div></div>)}</nav>
      <div className="section-head tags-heading"><span>Tags</span><Tag size={14}/></div><nav className="tag-list">{[...new Set(notes.filter(n=>!n.isDeleted).flatMap(n=>n.tags))].map(tag=><button className={`tag-nav ${view==='tag'&&selectedTag===tag?'selected':''}`} key={tag} onClick={()=>{setSelectedTag(tag);changeView('tag');}}><i/> {tag}</button>)}</nav>
      <div className="sidebar-spacer"/><button className={`nav-item trash-nav ${view==='deleted'?'selected':''}`} onClick={()=>changeView('deleted')}><Trash2 size={16}/> Recently deleted <span>{notes.filter(n=>n.isDeleted).length}</span></button>
      <button className="settings-link" onClick={()=>setSettingsOpen(true)}><Settings2 size={16}/> Settings</button><div className="privacy-note"><span/> Your notes stay on this device</div>
    </aside>}
    {!sidebarOpen && <aside className="collapsed-rail" aria-label="Notebook navigation">
      <button className="icon-btn" aria-label="Expand sidebar" title="Show navigation and notes" aria-expanded={false} aria-controls="notebook-notes" onClick={()=>setSidebarOpen(true)}><Menu size={18}/></button>
    </aside>}
    <section className="notes-panel" id="notebook-notes">
      <header className="notes-header"><div className="title-row"><div><div className="eyebrow">YOUR NOTEBOOK</div><h1>{titleForView}</h1></div></div><div className="list-tools"><button className="icon-btn" title="Search" onClick={()=>setSearchOpen(true)}><Search size={16}/></button><select aria-label="Sort notes" value={sort} onChange={e=>setSort(e.target.value)}><option value="recent">Recently edited</option><option value="oldest">Oldest first</option><option value="az">Alphabetical</option></select><button className={`icon-btn layout-toggle`} title="Toggle list or grid" onClick={()=>void updatePrefs({layout:prefs.layout==='list'?'grid':'list'})}><SlidersHorizontal size={16}/></button></div></header>
      <div className={`note-list ${prefs.layout==='grid'?'grid':''}`}>
        {matching.map(n=><button key={n.id} className={`note-card ${activeId===n.id?'active':''}`} onClick={()=>setActiveId(n.id)}><div className="card-title-line">{n.isPinned&&<Pin size={13} className="pin-icon"/>}<strong>{n.title||'Untitled note'}</strong>{n.isFavorite&&<Heart size={13} className="heart-icon"/>}</div><p>{plainText(n.content).slice(0,104)||'No additional text'}</p><div className="card-meta"><time>{displayDate(n.updatedAt)}</time><div>{n.tags.slice(0,2).map(tag=><span className="tag-chip" key={tag}>{tag}</span>)}</div></div></button>)}
        {!matching.length&&<div className="empty-list"><div className="empty-glyph"><FileText size={22}/></div><strong>{view==='deleted'?'Nothing in the bin':'A little room to think'}</strong><p>{view==='deleted'?'Deleted notes will show up here.':'Create a note to get started.'}</p>{view!=='deleted'&&<button className="text-action" onClick={()=>void createNote()}>Write a note <ChevronRight size={14}/></button>}</div>}
      </div><div className="panel-footer"><Clock3 size={13}/> {matching.length} {matching.length===1?'note':'notes'}</div>
    </section>
    <section className="writing-panel">
      {active ? <><div className="write-actions"><div className="breadcrumb"><span>{active.folderId?folders.find(f=>f.id===active.folderId)?.name:'All notes'}</span><ChevronRight size={13}/><span>{displayDate(active.updatedAt)}</span></div><div className="action-buttons"><button className={`icon-btn ${active.isPinned?'marked':''}`} title="Pin note" onClick={()=>void persist(active.id,{isPinned:!active.isPinned})}><Pin size={16}/></button><button className={`icon-btn ${active.isFavorite?'marked':''}`} title="Favorite note" onClick={()=>void persist(active.id,{isFavorite:!active.isFavorite})}><Heart size={16}/></button><button className="icon-btn" title="Add tags" onClick={()=>void addTag()}><Tag size={16}/></button><div className="export-menu-wrap"><button className="icon-btn" title="Export note" onClick={e=>e.currentTarget.nextElementSibling?.classList.toggle('open')}><Download size={16}/></button><div className="export-menu"><button onClick={()=>exportNote(active,'txt')}>Plain text (.txt)</button><button onClick={()=>exportNote(active,'md')}>Markdown (.md)</button><button onClick={()=>exportNote(active,'html')}>HTML (.html)</button><button onClick={()=>exportNote(active,'pdf')}>Print / save PDF</button><button onClick={()=>void exportAll()}>Export all notes (.zip)</button></div></div><div className="export-menu-wrap"><button className="icon-btn" title="More note actions" onClick={e=>e.currentTarget.nextElementSibling?.classList.toggle('open')}><MoreHorizontal size={17}/></button><div className="export-menu"><button onClick={()=>void duplicate(active)}>Duplicate note</button><label className="menu-select-label">Move to folder<select value={active.folderId||''} onChange={e=>void persist(active.id,{folderId:e.target.value||null})}><option value="">All notes</option>{folders.map(f=><option value={f.id} key={f.id}>{f.name}</option>)}</select></label>{active.isDeleted?<><button onClick={()=>void persist(active.id,{isDeleted:false})}>Restore note</button><button className="danger" onClick={async()=>{if(window.confirm('Permanently delete this note?')){await db.notes.delete(active.id);setNotes(prev=>prev.filter(n=>n.id!==active.id));setActiveId(null);}}}>Delete permanently</button></>:<button className="danger" onClick={()=>void deleteNote(active)}>Move to bin</button>}</div></div></div></div>
        <div className="note-tags-row">{active.tags.map(tag=><span key={tag} className="tag-chip">{tag}<button aria-label={`Remove ${tag} tag`} onClick={()=>void persist(active.id,{tags:active.tags.filter(t=>t!==tag)})}>×</button></span>)}</div>
        <WritingEditor key={active.id} note={active} preferences={prefs} onUpdate={updateNote} registerFlush={fn=>{flushEditor.current=fn;}}/></>:<div className="editor-empty"><div className="editor-empty-symbol"><Image src="/papertrail.png" alt="" width={64} height={70} /></div><h2>Make yourself at home.</h2><p>Choose a note to pick up where you left off,<br/>or begin with a fresh page.</p><button className="new-note-btn" onClick={()=>void createNote()}><Plus size={16}/> Start writing</button><div className="shortcut-hint"><Keyboard size={14}/> Press <kbd>⌘</kbd> <kbd>N</kbd> to start a note</div></div>}
    </section>
    {searchOpen&&<div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setSearchOpen(false);}}><div className="search-dialog"><div className="search-box"><Search size={18}/><input className="search-input" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search notes, words, tags…" autoFocus/><kbd>ESC</kbd><button className="icon-btn" aria-label="Close search" onClick={()=>setSearchOpen(false)}><X size={16}/></button></div><div className="search-hint">Searches titles, writing, tags and folders</div>{query&&matching.slice(0,7).map(n=><button className="search-result" key={n.id} onClick={()=>{changeView('all');setActiveId(n.id);setSearchOpen(false);}}><FileText size={15}/><span><strong>{n.title}</strong><small>{plainText(n.content).slice(0,70)}</small></span><span className="search-date">{displayDate(n.updatedAt)}</span></button>)}</div></div>}
    {settingsOpen&&<div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setSettingsOpen(false);}}><section className="settings-dialog"><header><div><div className="eyebrow">MAKE IT YOURS</div><h2>Settings</h2></div><button className="icon-btn" onClick={()=>setSettingsOpen(false)} aria-label="Close settings"><X size={17}/></button></header><div className="setting-row"><div><strong>Appearance</strong><small>Choose a calm, comfortable theme</small></div><div className="segmented"><button className={prefs.theme==='light'?'on':''} onClick={()=>void updatePrefs({theme:'light'})}><Sun size={14}/> Light</button><button className={prefs.theme==='dark'?'on':''} onClick={()=>void updatePrefs({theme:'dark'})}><Moon size={14}/> Dark</button></div></div><div className="setting-row"><div><strong>Writing font</strong><small>Type for your writing space</small></div><select aria-label="Writing font" value={prefs.font} onChange={e=>void updatePrefs({font:e.target.value})}>{['Serif', 'Sans serif', 'Monospace'].map(group=><optgroup key={group} label={group}>{writingFonts.filter(font=>font.group===group).map(font=><option key={font.name} value={font.name}>{font.name}</option>)}</optgroup>)}</select></div><div className="setting-row"><div><strong>Text size</strong><small>{prefs.fontSize}px</small></div><input type="range" min="15" max="24" value={prefs.fontSize} onChange={e=>void updatePrefs({fontSize:Number(e.target.value)})}/></div><div className="setting-row"><div><strong>Writing width</strong><small>{prefs.width}px</small></div><input type="range" min="500" max="900" step="25" value={prefs.width} onChange={e=>void updatePrefs({width:Number(e.target.value)})}/></div><div className="setting-row"><div><strong>Accent color</strong><small>A small touch of color</small></div><div className="swatches">{['#99775b','#738778','#7886a1','#a17677','#8b7b9e'].map(color=><button key={color} className={prefs.accent===color?'picked':''} style={{background:color}} aria-label={`Use accent ${color}`} onClick={()=>void updatePrefs({accent:color})}/>)}</div></div><div className="setting-row"><div><strong>Default note layout</strong><small>How notes appear in your library</small></div><div className="segmented"><button className={prefs.layout==='list'?'on':''} onClick={()=>void updatePrefs({layout:'list'})}>List</button><button className={prefs.layout==='grid'?'on':''} onClick={()=>void updatePrefs({layout:'grid'})}>Grid</button></div></div><div className="settings-bottom"><button onClick={()=>fileInput.current?.click()}><FilePlus2 size={15}/> Import .txt or .md</button><button onClick={()=>void exportAll()}><FileDown size={15}/> Export all notes</button></div><p className="local-data-note"><Check size={13}/> Your notes and preferences are stored locally in this browser.</p><p className="release-version">Papertrail v{APP_VERSION}</p></section></div>}
    {toast&&<div className="toast"><Check size={15}/>{toast}{toastUndoId&&<button className="toast-undo" onClick={()=>{void persist(toastUndoId,{isDeleted:false});setToast('Note restored');setToastUndoId(null);}}>Undo</button>}</div>}
    <input ref={fileInput} type="file" accept=".txt,.md,text/plain,text/markdown" multiple hidden onChange={e=>void importFiles(e.target.files)}/>
  </main>;
}
