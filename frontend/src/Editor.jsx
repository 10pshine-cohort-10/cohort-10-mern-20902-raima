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
  const editor = useEditor({ extensions: [StarterKit], content: note.content || '' });

  return (
    <form className="editor" onSubmit={(e) => { e.preventDefault(); onSave({ title, content: editor.getHTML() }); }}>
      <input aria-label="Title" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={150} required />
      <div className="row">
        {tools.map(([label, run]) => (
          <button type="button" key={label} onClick={() => run(editor.chain().focus()).run()}>{label}</button>
        ))}
      </div>
      <EditorContent editor={editor} className="page" />
      <div className="row">
        <button className="primary">Save note</button>
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
