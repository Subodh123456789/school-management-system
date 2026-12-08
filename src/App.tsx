import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { translate, type Language, type MessageKey } from './i18n';

type ModuleKey = 'students' | 'staff' | 'classes' | 'attendance' | 'fees';
type Field = { key: string; label: MessageKey; type?: string; required?: boolean; options?: string[] };
type RecordItem = { id: number; [key: string]: string | number };

const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const modules: { key: ModuleKey; icon: string; fields: Field[] }[] = [
  { key: 'students', icon: '◉', fields: [{ key: 'name', label: 'name', required: true }, { key: 'grade', label: 'grade', required: true }, { key: 'guardian', label: 'guardian' }, { key: 'phone', label: 'phone' }] },
  { key: 'staff', icon: '♧', fields: [{ key: 'name', label: 'name', required: true }, { key: 'role', label: 'staffRole', required: true }, { key: 'email', label: 'staffEmail' }, { key: 'phone', label: 'phone' }] },
  { key: 'classes', icon: '▦', fields: [{ key: 'name', label: 'className', required: true }, { key: 'grade', label: 'grade', required: true }, { key: 'teacher', label: 'teacher' }, { key: 'room', label: 'room' }] },
  { key: 'attendance', icon: '✓', fields: [{ key: 'student', label: 'student', required: true }, { key: 'date', label: 'date', type: 'date', required: true }, { key: 'status', label: 'status', options: ['Present', 'Absent'] }] },
  { key: 'fees', icon: '$', fields: [{ key: 'student', label: 'student', required: true }, { key: 'amount', label: 'amount', type: 'number', required: true }, { key: 'due_date', label: 'dueDate', type: 'date' }, { key: 'status', label: 'status', options: ['Pending', 'Paid'] }] },
];
type User = { name: string; email: string; role: string; token: string };

export default function App() {
  const [language, setLanguage] = useState<Language>(() => (localStorage.getItem('school-language') as Language) || 'en');
  const [user, setUser] = useState<User | null>(() => { try { return JSON.parse(localStorage.getItem('school-user') || 'null'); } catch { return null; } });
  const [active, setActive] = useState<ModuleKey>('students');
  const [records, setRecords] = useState<RecordItem[]>([]);
  const [counts, setCounts] = useState<Record<ModuleKey, number>>({ students: 0, staff: 0, classes: 0, attendance: 0, fees: 0 });
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(false);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authBusy, setAuthBusy] = useState(false);
  const t = (key: MessageKey) => translate(language, key);
  const current = modules.find((item) => item.key === active)!;
  const filtered = useMemo(() => records.filter((row) => Object.values(row).some((value) => String(value).toLowerCase().includes(search.toLowerCase()))), [records, search]);

  useEffect(() => {
    localStorage.setItem('school-language', language);
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  async function request(path: string, options: RequestInit = {}) {
    const response = await fetch(`${API}${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...(user ? { Authorization: `Bearer ${user.token}` } : {}), ...options.headers } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || t('error'));
    return data;
  }

  async function loadModule(key: ModuleKey = active, token = user?.token) {
    if (!token) return;
    setLoading(true); setError('');
    try {
      const [items, summary] = await Promise.all([
        request(`/api/${key}`),
        request('/api/summary'),
      ]);
      setRecords(items);
      setCounts(summary);
    } catch (e) { setError(e instanceof Error ? e.message : t('error')); }
    finally { setLoading(false); }
  }

  useEffect(() => { if (user) void loadModule(active); }, [active, user?.token]);

  async function submitAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setAuthBusy(true); setError('');
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      const result = await request(`/api/auth/${authMode === 'signup' ? 'signup' : 'login'}`, { method: 'POST', body: JSON.stringify(values) });
      const nextUser: User = { name: result.user.name, email: result.user.email, role: result.user.role, token: result.token };
      localStorage.setItem('school-user', JSON.stringify(nextUser)); setUser(nextUser);
    } catch (e) { setError(e instanceof Error ? e.message : t('error')); }
    finally { setAuthBusy(false); }
  }

  async function saveRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError('');
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      await request(`/api/${active}`, { method: 'POST', body: JSON.stringify(values) });
      setModal(false); await loadModule(active);
    } catch (e) { setError(e instanceof Error ? e.message : t('error')); }
  }

  async function removeRecord(id: number) {
    if (!window.confirm(t('confirmDelete'))) return;
    try { await request(`/api/${active}/${id}`, { method: 'DELETE' }); await loadModule(active); }
    catch (e) { setError(e instanceof Error ? e.message : t('error')); }
  }

  function signOut() { localStorage.removeItem('school-user'); setUser(null); setRecords([]); }

  if (!user) return <main className="auth-page">
    <section className="auth-art"><div className="brand-mark">S</div><div><span className="eyebrow">SCHOOL MANAGEMENT, SIMPLIFIED</span><h1>{t('tagline')}</h1><p>Students, staff, classes, attendance and fees — thoughtfully brought together.</p></div><div className="art-note">A better school day starts here.</div></section>
    <section className="auth-panel"><div className="language-select"><span>{t('language')}</span><LanguageSelect value={language} onChange={setLanguage} /></div><div className="auth-card"><div className="brand-mark small">S</div><h2>{authMode === 'login' ? t('signIn') : t('signUp')}</h2><p className="muted">{authMode === 'signup' ? t('firstAccount') : 'Welcome back. Sign in to your school workspace.'}</p>
      <form onSubmit={submitAuth} className="form-stack">{authMode === 'signup' && <label>{t('name')}<input name="name" autoComplete="name" required /></label>}<label>{t('email')}<input name="email" type="email" autoComplete="email" required /></label><label>{t('password')}<input name="password" type="password" autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} minLength={8} required /></label>{error && <div className="alert">{error}</div>}<button className="primary full" disabled={authBusy}>{authBusy ? t('loading') : authMode === 'login' ? t('login') : t('createAccount')} <span>→</span></button></form>
      <button className="text-button" onClick={() => { setError(''); setAuthMode(authMode === 'login' ? 'signup' : 'login'); }}>{authMode === 'login' ? 'First time here? Create the school admin account' : 'Already registered? Sign in'}</button><div className="auth-foot">Local SQLite storage · English · हिन्दी · العربية</div></div></section>
  </main>;

  return <div className="app-shell"><aside className="sidebar"><div className="side-brand"><div className="brand-mark small">S</div><div><strong>{t('brand')}</strong><span>School workspace</span></div></div><div className="nav-caption">WORKSPACE</div><nav>{modules.map((item) => <button key={item.key} className={`nav-item ${active === item.key ? 'selected' : ''}`} onClick={() => { setActive(item.key); setSearch(''); }}><span className="nav-icon">{item.icon}</span><span>{t(item.key)}</span><span className="nav-count">{counts[item.key]}</span></button>)}</nav><div className="sidebar-bottom"><div className="user-mini"><div className="avatar">{user.name.slice(0, 1).toUpperCase()}</div><div className="user-meta"><strong>{user.name}</strong><span>{t('role')}</span></div><button className="icon-button" title={t('logout')} onClick={signOut}>↗</button></div></div></aside>
    <main className="main-area"><header className="topbar"><div><div className="breadcrumb">{t('dashboard')} <span>/</span> {t(active)}</div><h1>{t(active)}</h1></div><div className="top-actions"><LanguageSelect value={language} onChange={setLanguage} /><div className="date-pill">◷ &nbsp;{new Intl.DateTimeFormat(language === 'ar' ? 'ar' : language === 'hi' ? 'hi-IN' : 'en', { dateStyle: 'medium' }).format(new Date())}</div><div className="avatar top-avatar">{user.name.slice(0, 1).toUpperCase()}</div></div></header>
      <section className="welcome-card"><div><span className="eyebrow">{t('quickActions')}</span><h2>{t('welcome')}, {user.name.split(' ')[0]} <span className="wave">✦</span></h2><p>Here’s what’s happening across your school today.</p></div><div className="welcome-stat"><span>{t('total')}</span><strong>{Object.values(counts).reduce((sum, value) => sum + value, 0)}</strong><small>{t('records')}</small></div></section>
      <section className="content-heading"><div><h2>{t(active)}</h2><p>{counts[active]} {t('records')}</p></div><div className="content-actions"><div className="search-box"><span>⌕</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('search')} /></div><button className="primary" onClick={() => { setError(''); setModal(true); }}>＋ {t('addRecord')}</button></div></section>
      {error && <div className="alert page-alert">{error}<button onClick={() => setError('')}>×</button></div>}
      <section className="table-card"><div className="table-wrap"><table><thead><tr>{current.fields.map((field) => <th key={field.key}>{t(field.label)}</th>)}<th className="action-column"></th></tr></thead><tbody>{loading ? <tr><td className="empty-cell" colSpan={current.fields.length + 1}>{t('loading')}</td></tr> : filtered.length === 0 ? <tr><td className="empty-cell" colSpan={current.fields.length + 1}><div className="empty-icon">▤</div><strong>{t('noRecords')}</strong></td></tr> : filtered.map((row) => <tr key={row.id}>{current.fields.map((field) => <td key={field.key}>{field.key === 'status' ? <span className={`status-chip ${String(row[field.key]).toLowerCase()}`}>{String(row[field.key])}</span> : field.key === 'amount' ? new Intl.NumberFormat(language, { style: 'currency', currency: 'USD' }).format(Number(row[field.key])) : String(row[field.key] ?? '—')}</td>)}<td><button className="delete-button" onClick={() => void removeRecord(row.id)} aria-label={t('delete')}>×</button></td></tr>)}</tbody></table></div><footer className="table-footer">{filtered.length} {t('records')} <span>Securely stored on this device</span></footer></section>
    </main>
    {modal && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setModal(false); }}><section className="modal"><div className="modal-heading"><div><span className="eyebrow">{t(active)}</span><h2>{t('addRecord')}</h2></div><button className="icon-button" onClick={() => setModal(false)}>×</button></div><form onSubmit={saveRecord} className="form-stack">{current.fields.map((field) => <label key={field.key}>{t(field.label)}{field.options ? <select name={field.key} defaultValue={field.options[0]}>{field.options.map((option) => <option key={option}>{option}</option>)}</select> : <input name={field.key} type={field.type || 'text'} required={field.required} min={field.type === 'number' ? '0' : undefined} step={field.type === 'number' ? '0.01' : undefined} defaultValue={field.key === 'date' ? new Date().toISOString().slice(0, 10) : undefined} />}</label>)}{error && <div className="alert">{error}</div>}<div className="modal-actions"><button type="button" className="secondary" onClick={() => setModal(false)}>{t('cancel')}</button><button className="primary">{t('save')} <span>→</span></button></div></form></section></div>}
  </div>;
}

function LanguageSelect({ value, onChange }: { value: Language; onChange: (value: Language) => void }) {
  return <select className="language-picker" aria-label="Language" value={value} onChange={(event) => onChange(event.target.value as Language)}><option value="en">EN</option><option value="hi">हिंदी</option><option value="ar">العربية</option></select>;
}
