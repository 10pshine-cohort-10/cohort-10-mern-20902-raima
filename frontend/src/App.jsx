import { useEffect, useState } from 'react';
import { api } from './api.js';
import AuthForm from './AuthForm.jsx';
import Editor from './Editor.jsx';

const preview = (html) => new DOMParser().parseFromString(html, 'text/html').body.textContent.slice(0, 120);

export default function App() {
  const [user, setUser] = useState(null);
  const [notes, setNotes] = useState([]);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  const attempt = async (task) => {
    try {
      setError('');
      await task();
    } catch (err) {
      setError(err.message);
    }
  };
  const load = () => attempt(async () => setNotes(await api('/notes')));

  useEffect(() => { api('/auth/me').then(setUser).catch(() => {}); }, []);
  useEffect(() => { if (user) load(); }, [user]);

  if (!user) return <AuthForm onLogin={setUser} />;

  const shown = notes.filter((n) => `${n.title} ${preview(n.content)}`.toLowerCase().includes(query.toLowerCase()));

  const save = (data) => attempt(async () => {
    await api(editing._id ? `/notes/${editing._id}` : '/notes', editing._id ? 'PUT' : 'POST', data);
    setEditing(null);
    await load();
  });
  const remove = (id) => window.confirm('Delete this note?') && attempt(async () => {
    await api(`/notes/${id}`, 'DELETE');
    await load();
  });
  const logout = () => attempt(async () => {
    await api('/auth/logout', 'POST');
    setUser(null);
    setNotes([]);
    setEditing(null);
  });

  return (
    <main className="dash">
      <header className="nav">
        <b className="logo">Notes.</b>
        <span className="avatar" title={user.email}>{user.name[0].toUpperCase()}</span>
        <button onClick={logout}>Log out</button>
      </header>
      {error && <p role="alert">{error}</p>}
      {editing ? <Editor note={editing} onSave={save} onCancel={() => setEditing(null)} /> : (
        <>
          <section className="banner">
            <div>
              <p>{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
              <h1>Hello, {user.name}.</h1>
              <button className="primary" onClick={() => setEditing({})}>+ New note</button>
            </div>
            <div className="stat"><strong>{notes.length}</strong>{notes.length === 1 ? 'note' : 'notes'}</div>
          </section>
          <input type="search" aria-label="Search notes" placeholder="Search notes" value={query} onChange={(e) => setQuery(e.target.value)} />
          {notes.length > 0 && shown.length === 0 && <p>No notes match your search.</p>}
          {notes.length === 0 && <p>No notes yet. Select New note to write your first one.</p>}
          <ul>
            {shown.map((n, i) => (
              <li key={n._id} style={{ '--i': Math.min(i, 8) }}>
                <small>{new Date(n.updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</small>
                <h2>{n.title}</h2>
                <p>{preview(n.content)}</p>
                <div className="row">
                  <button onClick={() => setEditing(n)}>Edit</button>
                  <button onClick={() => remove(n._id)}>Delete</button>
                </div>
              </li>
            ))}
            <li className="add" style={{ '--i': Math.min(shown.length, 8) }}>
              <button onClick={() => setEditing({})}><span>+</span>Add a note</button>
            </li>
          </ul>
        </>
      )}
    </main>
  );
}