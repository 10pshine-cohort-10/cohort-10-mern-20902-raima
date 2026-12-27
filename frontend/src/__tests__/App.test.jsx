import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import App from '../App.jsx';
import { api } from '../api.js';

jest.mock('../api.js', () => ({ api: jest.fn() }));
jest.mock('../Editor.jsx', () => ({ note, onSave, onCancel }) => (
  <div>
    <p>editing {note.title}</p>
    <button onClick={() => onSave({ title: 'x' })}>save</button>
    <button onClick={onCancel}>cancel</button>
  </div>
));

const note = (id, title, content = '') => ({ _id: id, title, content, updatedAt: '2026-01-01' });
const deferred = () => {
  let resolve;
  const promise = new Promise((r) => { resolve = r; });
  return { promise, resolve };
};
const serve = (handlers) => api.mockImplementation((path, method = 'GET') => handlers[`${method} ${path}`]());
const click = (text) => act(async () => { fireEvent.click(screen.getByText(text)); });
const user = { id: 'a', name: 'Ann', email: 'a@test.com' };

afterEach(cleanup);

test('searches beyond the preview text', async () => {
  serve({ 'GET /auth/me': async () => user, 'GET /notes': async () => [note('1', 'Long', `<p>${'a '.repeat(100)}needle</p>`)] });
  await act(async () => { render(<App />); });
  fireEvent.change(screen.getByLabelText('Search notes'), { target: { value: 'needle' } });
  expect(screen.getByText('Long')).toBeTruthy();
});

test('ignores notes that arrive after an account switch', async () => {
  const slow = deferred();
  let loads = 0;
  serve({
    'GET /auth/me': async () => user,
    'GET /notes': () => (loads++ === 0 ? slow.promise : Promise.resolve([note('2', 'Bob note')])),
    'POST /auth/logout': async () => null,
    'POST /auth/login': async () => ({ id: 'b', name: 'Bob', email: 'b@test.com' }),
  });
  await act(async () => { render(<App />); });
  await click('Log out');
  await act(async () => { fireEvent.submit(document.querySelector('form')); });
  await act(async () => { slow.resolve([note('1', 'Ann secret')]); });
  expect(screen.getByText('Bob note')).toBeTruthy();
  expect(screen.queryByText('Ann secret')).toBeNull();
});

test('an older save does not close a newer draft', async () => {
  const slow = deferred();
  serve({ 'GET /auth/me': async () => user, 'GET /notes': async () => [note('1', 'First'), note('2', 'Second')], 'PUT /notes/1': () => slow.promise });
  await act(async () => { render(<App />); });
  fireEvent.click(screen.getAllByText('Edit')[0]);
  await click('save');
  await click('cancel');
  fireEvent.click(screen.getAllByText('Edit')[1]);
  await act(async () => { slow.resolve({}); });
  expect(screen.getByText('editing Second')).toBeTruthy();
});
