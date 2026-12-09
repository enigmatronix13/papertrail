import { Extension } from '@tiptap/core';

/** Keep Tab navigation intact outside lists. */
export const ListIndentation = Extension.create({
  name: 'listIndentation',
  addKeyboardShortcuts() {
    return {
      Tab: () => this.editor.isActive('listItem') && this.editor.commands.sinkListItem('listItem'),
      'Shift-Tab': () => this.editor.isActive('listItem') && this.editor.commands.liftListItem('listItem'),
    };
  },
});
