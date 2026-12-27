import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import AuthForm from '../AuthForm.jsx';

afterEach(cleanup);

test('switches to the sign-up form', () => {
  render(<AuthForm onLogin={() => {}} />);
  fireEvent.click(screen.getByText('Create an account'));
  expect(screen.getByLabelText('Name')).toBeTruthy();
});

test('shows the server error when login fails', async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 401, json: async () => ({ message: 'Incorrect email or password' }) });
  const { container } = render(<AuthForm onLogin={() => {}} />);
  fireEvent.submit(container.querySelector('form'));
  expect((await screen.findByRole('alert')).textContent).toBe('Incorrect email or password');
});
