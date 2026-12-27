import { useEffect, useRef, useState } from 'react';
import { api } from './api.js';
import AuthForm from './AuthForm.jsx';
import Editor from './Editor.jsx';

const plainText = (html) => new DOMParser().parseFromString(html, 'text/html').body.textContent;
const preview = (html) => plainText(html).slice(0, 120);

export default function App() {
  const [user, setUser] = useState(null);
  const signedIn = useRef(false);

  // A slow start-up check must not replace a newer login.
  useEffect(() => { api('/auth/me').then((me) => { if (!signedIn.current) setUser(me); }).catch(() => {}); }, []);

  const login = (next) => { signedIn.current = true; setUser(next); };
  if (!user) return <AuthForm onLogin={login} />;
  // The key gives each account its own state, so late responses cannot reach another account.
  return <Dashboard key={user.id} user={user} onLogout={() => setUser(null)} />;
}

function Dashboard({ user, onLogout }) {
  const [notes, setNotes] = useState([]);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const sessions = useRef(0);
  const loads = useRef(0);
  const saves = useRef(Promise.resolve());
  const open = (note) => setEditing({ note, session: ++sessions.current });

  const attempt = async (task) => {
    try {
      setError('');
      await task();
    } catch (err) {
      setError(err.message);
    }
  };
  const load = () => attempt(async () => {
    const request = ++loads.current;
    const result = await api('/notes');
    if (request === loads.current) setNotes(result);
  });

  useEffect(() => { load(); }, []);

  const shown = notes.filter((n) => `${n.title} ${plainText(n.content)}`.toLowerCase().includes(query.toLowerCase()));

  const save = (data) => attempt(async () => {
    const { note, session } = editing;
    // Saves run in order, so an older one cannot overwrite a newer one.
    const request = saves.current.then(() => api(note._id ? `/notes/${note._id}` : '/notes', note._id ? 'PUT' : 'POST', data));
    saves.current = request.catch(() => {});
    await request;
    setEditing((current) => (current?.session === session ? null : current));
    await load();
  });
  const remove = (id) => window.confirm('Delete this note?') && attempt(async () => {
    await api(`/notes/${id}`, 'DELETE');
    await load();
  });
  const logout = () => attempt(async () => {
    await api('/auth/logout', 'POST');
    onLogout();
  });

  return (
    <main className="dash">
      <header className="nav">
        <b className="logo">Notes.</b>
        <span className="avatar" title={user.email}>{user.name[0].toUpperCase()}</span>
        <button onClick={logout}>Log out</button>
      </header>
      {error && <p role="alert">{error}</p>}
      {editing ? <Editor key={editing.session} note={editing.note} onSave={save} onCancel={() => setEditing(null)} /> : (
        <>
          <section className="banner">
            <div>
              <p>{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
              <h1>Hello, {user.name}.</h1>
              <button className="primary" onClick={() => open({})}>+ New note</button>
            </div>
            <div className="stat"><strong>{notes.length}</strong>{notes.length === 1 ? 'note' : 'notes'}</div>
          </section>
          <input type="search" aria-label="Search notes" placeholder="Search notes" value={query} onChange={(e) => setQuery(e.target.value)} />
          {notes.length > 0 && shown.length === 0 && <p>No notes match your search.</p>}
          {notes.length === 0 && <p>No notes yet. Select New note to write your first one.</p>}
          <ul className="cards">
            {shown.map((n, i) => (
              <li key={n._id} style={{ '--i': Math.min(i, 8) }}>
                <small>{new Date(n.updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</small>
                <h2>{n.title}</h2>
                <p>{preview(n.content)}</p>
                <div className="row">
                  <button onClick={() => open(n)}>Edit</button>
                  <button onClick={() => remove(n._id)}>Delete</button>
                </div>
              </li>
            ))}
            <li className="add" style={{ '--i': Math.min(shown.length, 8) }}>
              <button onClick={() => open({})}><span>+</span>Add a note</button>
            </li>
          </ul>
        </>
      )}
    </main>
  );
}