/** Bundled fonts work across devices; existing saved font names remain valid. */
export const writingFonts = [
  { name: 'Lora', family: 'Lora, Georgia, serif', group: 'Serif' },
  { name: 'Merriweather', family: 'Merriweather, Georgia, serif', group: 'Serif' },
  { name: 'Source Serif 4', family: '"Source Serif 4", Georgia, serif', group: 'Serif' },
  { name: 'Georgia', family: 'Georgia, serif', group: 'Serif' },
  { name: 'Palatino Linotype', family: '"Palatino Linotype", Palatino, serif', group: 'Serif' },
  { name: 'Times New Roman', family: '"Times New Roman", Times, serif', group: 'Serif' },
  { name: 'Inter', family: 'Inter, Arial, sans-serif', group: 'Sans serif' },
  { name: 'Arial', family: 'Arial, Helvetica, sans-serif', group: 'Sans serif' },
  { name: 'IBM Plex Mono', family: '"IBM Plex Mono", monospace', group: 'Monospace' },
];
export const writingFontFamily = (name: string) => writingFonts.find(font => font.name === name)?.family || 'Georgia, serif';
