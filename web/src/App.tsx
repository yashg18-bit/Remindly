import React, { useCallback, useEffect, useState } from 'react';
import { api, getToken, setToken } from './api';
import type { Category, Priority, ResourceItem, ResourceType, Tag, UserProfile } from './types';

type Filter = 'all' | 'favorites' | 'archived';

const TYPES: ResourceType[] = ['LINK', 'ARTICLE', 'VIDEO', 'COURSE', 'INTERNSHIP', 'SCHOLARSHIP', 'JOB', 'EVENT', 'DOCUMENT'];
const PRIORITIES: Priority[] = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<ResourceItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [newCategory, setNewCategory] = useState('');
  const [newTag, setNewTag] = useState('');

  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [type, setType] = useState<ResourceType>('INTERNSHIP');
  const [priority, setPriority] = useState<Priority>('MEDIUM');
  const [categoryId, setCategoryId] = useState('');
  const [deadline, setDeadline] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    const [res, cats, tgs] = await Promise.all([
      api.listResources({
        q: query.trim() || undefined,
        favorite: filter === 'favorites' ? true : undefined,
        archived: filter === 'archived' ? true : false,
      }),
      api.listCategories(),
      api.listTags(),
    ]);
    setItems(res.items);
    setCategories(cats);
    setTags(tgs);
  }, [filter, query]);

  useEffect(() => {
    if (!getToken()) return;
    api.me().then(setUser).catch(() => setToken(null));
  }, []);

  useEffect(() => {
    if (user) loadData().catch(() => undefined);
  }, [user, loadData]);

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    try {
      const tokens = authMode === 'login'
        ? await api.login({ email: email.trim(), password })
        : await api.register({ email: email.trim(), password, fullName: fullName.trim() });
      setToken(tokens.accessToken);
      localStorage.setItem('remindly_refresh', tokens.refreshToken);
      setUser(await api.me());
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed');
    }
  }

  async function handleLogout() {
    const refresh = localStorage.getItem('remindly_refresh');
    if (refresh) await api.logout(refresh).catch(() => undefined);
    setToken(null);
    localStorage.removeItem('remindly_refresh');
    setUser(null);
  }

  async function handleCreateResource(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return setFormError('Title is required');
    let deadlineIso: string | undefined;
    if (deadline.trim()) {
      const parsed = new Date(deadline.trim());
      if (Number.isNaN(parsed.getTime())) return setFormError('Invalid deadline date');
      deadlineIso = parsed.toISOString();
    }
    setFormError(null);
    try {
      await api.createResource({
        title: title.trim(),
        url: url.trim() || undefined,
        type,
        priority,
        categoryId: categoryId ? Number(categoryId) : undefined,
        deadline: deadlineIso,
        notes: notes.trim() || undefined,
      });
      setTitle(''); setUrl(''); setNotes(''); setDeadline(''); setCategoryId('');
      setShowAdd(false);
      await loadData();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save resource');
    }
  }

  async function handleAddCategory() {
    if (!newCategory.trim()) return;
    await api.createCategory(newCategory.trim());
    setNewCategory('');
    setCategories(await api.listCategories());
  }

  async function handleAddTag() {
    if (!newTag.trim()) return;
    await api.createTag(newTag.trim());
    setNewTag('');
    setTags(await api.listTags());
  }

  if (!user) {
    return (
      <div className="auth-wrap">
        <form className="auth-card" onSubmit={handleAuth}>
          <h1>Remindly</h1>
          <p className="muted" style={{ marginBottom: 20 }}>
            {authMode === 'login' ? 'Sign in to manage your saved links & deadlines.' : 'Create your account to get started.'}
          </p>
          {authMode === 'register' && (
            <div className="field">
              <label>Full name</label>
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </div>
          )}
          <div className="field">
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required />
          </div>
          {authError && <p className="error">{authError}</p>}
          <button className="btn btn-primary" style={{ width: '100%', marginTop: 6 }} type="submit">
            {authMode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
          <button
            type="button"
            className="btn"
            style={{ width: '100%', marginTop: 10 }}
            onClick={() => { setAuthError(null); setAuthMode(authMode === 'login' ? 'register' : 'login'); }}
          >
            {authMode === 'login' ? 'Need an account? Register' : 'Already have an account? Sign in'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">Remindly</div>

        <div>
          <p className="section-label">Library</p>
          {(['all', 'favorites', 'archived'] as Filter[]).map((f) => (
            <button key={f} className={`nav-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f === 'all' ? 'All Resources' : f === 'favorites' ? 'Favorites' : 'Archived'}
            </button>
          ))}
        </div>

        <div>
          <p className="section-label">Categories</p>
          {categories.map((c) => (
            <div key={c.id} className="muted" style={{ padding: '4px 8px' }}>{c.name}</div>
          ))}
          <div className="inline-add">
            <input placeholder="New category" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} />
            <button className="btn btn-sm" onClick={handleAddCategory}>+</button>
          </div>
        </div>

        <div>
          <p className="section-label">Tags</p>
          <div className="pill-list">
            {tags.map((t) => <span key={t.id} className="tag-pill">#{t.name}</span>)}
          </div>
          <div className="inline-add">
            <input placeholder="New tag" value={newTag} onChange={(e) => setNewTag(e.target.value)} />
            <button className="btn btn-sm" onClick={handleAddTag}>+</button>
          </div>
        </div>

        <div className="sidebar-foot">
          <strong style={{ fontSize: 13 }}>{user.fullName}</strong>
          <span className="muted" style={{ fontSize: 12 }}>{user.email}</span>
          <button className="btn btn-sm btn-danger" onClick={handleLogout}>Sign Out</button>
        </div>
      </aside>

      <main className="main">
        <div className="topbar">
          <input
            className="search"
            placeholder="Search saved resources..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ Add Resource</button>
        </div>

        {items.length === 0 ? (
          <p className="muted">No resources found. Add your first link or opportunity.</p>
        ) : (
          <div className="grid">
            {items.map((item) => (
              <article key={item.id} className="card">
                <div className="card-head">
                  <h3 className="card-title">{item.title}</h3>
                  <button
                    className="star-btn"
                    title="Toggle favorite"
                    onClick={async () => { await api.toggleFavorite(item.id); await loadData(); }}
                  >
                    {item.favorite ? '★' : '☆'}
                  </button>
                </div>
                {item.url && (
                  <a className="card-link" href={item.url} target="_blank" rel="noreferrer">
                    {item.url}
                  </a>
                )}
                <div className="badges">
                  <span className="badge">{item.type}</span>
                  <span className={`badge badge-${item.priority.toLowerCase()}`}>{item.priority}</span>
                  <span className="badge">{item.status}</span>
                </div>
                {item.deadline && (
                  <div className="deadline">Due {new Date(item.deadline).toLocaleDateString()}</div>
                )}
                {item.notes && <p className="muted" style={{ margin: 0 }}>{item.notes}</p>}
                <div className="card-actions">
                  {item.archived ? (
                    <button className="btn btn-sm" onClick={async () => { await api.restoreResource(item.id); await loadData(); }}>
                      Restore
                    </button>
                  ) : (
                    <button className="btn btn-sm" onClick={async () => { await api.archiveResource(item.id); await loadData(); }}>
                      Archive
                    </button>
                  )}
                  <button className="btn btn-sm btn-danger" onClick={async () => { await api.deleteResource(item.id); await loadData(); }}>
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {showAdd && (
        <div className="modal-backdrop" onClick={() => setShowAdd(false)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={handleCreateResource}>
            <h2 style={{ marginTop: 0 }}>Add Resource</h2>
            <div className="field">
              <label>Title *</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="field">
              <label>URL</label>
              <input type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="field">
                <label>Type</label>
                <select value={type} onChange={(e) => setType(e.target.value as ResourceType)}>
                  {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Priority</label>
                <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
                  {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="field">
                <label>Category</label>
                <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                  <option value="">None</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Deadline</label>
                <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
              </div>
            </div>
            <div className="field">
              <label>Notes</label>
              <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
            {formError && <p className="error">{formError}</p>}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={() => setShowAdd(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
