import { useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';

const tools = [
  ['Bold', (c) => c.toggleBold()],
  ['Italic', (c) => c.toggleItalic()],
  ['Heading', (c) => c.toggleHeading({ level: 2 })],
  ['List', (c) => c.toggleBulletList()],
];

export default function Editor({ note, onSave, onCancel }) {
  const [title, setTitle] = useState(note.title || '');
  const [saving, setSaving] = useState(false);
  const editor = useEditor({ extensions: [StarterKit], content: note.content || '' });

  return (
    <form className="editor" onSubmit={async (e) => {
      e.preventDefault();
      setSaving(true);
      editor.setEditable(false);
      await onSave({ title, content: editor.getHTML() });
      if (!editor.isDestroyed) {
        editor.setEditable(true);
        setSaving(false);
      }
    }}>
      <input aria-label="Title" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={150} readOnly={saving} required />
      <div className="row">
        {tools.map(([label, run]) => (
          <button type="button" key={label} disabled={saving} onClick={() => run(editor.chain().focus()).run()}>{label}</button>
        ))}
      </div>
      <EditorContent editor={editor} className="page" />
      <div className="row">
        <button className="primary" disabled={saving}>Save note</button>
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
