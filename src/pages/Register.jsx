import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { errorMessage } from '../api';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', password_confirmation: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function onChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container narrow">
      <h1>Create an account</h1>
      <form onSubmit={submit} className="form">
        <label>Name
          <input name="name" value={form.name} onChange={onChange} required maxLength={80} />
        </label>
        <label>Email
          <input name="email" type="email" value={form.email} onChange={onChange} required />
        </label>
        <label>Phone (9 digits, starts with 6, example 670000000)
          <input name="phone" value={form.phone} onChange={onChange} maxLength={12} inputMode="numeric" />
        </label>
        <label>Password (at least 12 characters, with upper and lower case letters and a number)
          <input name="password" type="password" value={form.password} onChange={onChange} required minLength={12} autoComplete="new-password" />
        </label>
        <label>Repeat password
          <input name="password_confirmation" type="password" value={form.password_confirmation} onChange={onChange} required autoComplete="new-password" />
        </label>
        {error && <p className="alert alert-error">{error}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Creating…' : 'Sign up'}</button>
      </form>
      <p className="muted">Already registered? <Link to="/login">Log in</Link></p>
    </div>
  );
}
