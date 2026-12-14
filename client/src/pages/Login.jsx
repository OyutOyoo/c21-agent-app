import { useState } from 'react';
import { useAuth } from '../AuthContext.jsx';

export default function Login() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (mode === 'login') await login(form.email, form.password);
      else await register(form);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="login-wrap">
      <form className="login card" onSubmit={submit}>
        <img src="/logo.png" alt="C21 лого" className="login-logo" />
        <div className="brand big">C21 <span>Agent</span></div>
        <p className="muted">{mode === 'login' ? 'Агентын системд нэвтрэх' : 'Анхны админ бүртгэл үүсгэх'}</p>
        {mode === 'register' && <input placeholder="Нэр" value={form.name} onChange={set('name')} required />}
        <input type="email" placeholder="И-мэйл" value={form.email} onChange={set('email')} required />
        <input type="password" placeholder="Нууц үг" value={form.password} onChange={set('password')} required minLength={6} />
        {error && <div className="error">{error}</div>}
        <button type="submit">{mode === 'login' ? 'Нэвтрэх' : 'Бүртгүүлэх'}</button>
        <button type="button" className="link" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
          {mode === 'login' ? 'Анх удаа суулгаж байна уу? Админ үүсгэх' : 'Нэвтрэх хуудас руу буцах'}
        </button>
      </form>
    </div>
  );
}
