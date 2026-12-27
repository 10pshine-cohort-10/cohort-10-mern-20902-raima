import { useState } from 'react';
import { api } from './api.js';

export default function AuthForm({ onLogin }) {
  const [isSignup, setSignup] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    try {
      onLogin(await api(`/auth/${isSignup ? 'signup' : 'login'}`, 'POST', body));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="landing">
    <section className="hero" onPointerMove={(e) => {
      const box = e.currentTarget.getBoundingClientRect();
      e.currentTarget.style.setProperty('--x', `${e.clientX - box.left}px`);
      e.currentTarget.style.setProperty('--y', `${e.clientY - box.top}px`);
    }}>
      <p className="giant">
        <span>Think it.</span>
        <span>Write it.</span>
        <span className="outline">Keep it.</span>
      </p>
      <p className="lead">A private home for your ideas, plans and lists.</p>
      <div className="stack" aria-hidden="true">
        {['Ideas', 'Plans', 'Lists'].map((title, n) => (
          <div className="float" key={title} style={{ '--n': n }}>
            <b>{title}</b>
            {[90, 70, 80].map((w, i) => <i key={i} style={{ '--w': `${w}%`, '--i': i + n }} />)}
          </div>
        ))}
      </div>
      <div className="ticker" aria-hidden="true">
        <div>{'WRITE ✦ EDIT ✦ SEARCH ✦ SECURE ✦ '.repeat(8)}</div>
      </div>
    </section>
    <main className="auth">
      <h1>{isSignup ? 'Create your account' : 'Log in to your notes'}</h1>
      <form onSubmit={submit}>
        {isSignup && <label>Name<input name="name" required /></label>}
        <label>Email<input name="email" type="email" required /></label>
        <label>Password<input name="password" type="password" minLength={8} required /></label>
        {error && <p role="alert">{error}</p>}
        <button className="primary">{isSignup ? 'Sign up' : 'Log in'}</button>
      </form>
      <button onClick={() => { setSignup(!isSignup); setError(''); }}>
        {isSignup ? 'I already have an account' : 'Create an account'}
      </button>
    </main>
    </div>
  );
}