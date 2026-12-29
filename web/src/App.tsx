import React, { useCallback, useEffect, useState } from 'react';
import { api, getAccessToken, getRefreshToken, setTokens } from './api';
import type {
  Category,
  DashboardOverview,
  NotificationItem,
  Priority,
  ReminderItem,
  ResourceItem,
  ResourceStatus,
  ResourceType,
  Tag,
  UserProfile,
} from './types';

type View = 'overview' | 'all' | 'favorites' | 'archived' | 'trash' | 'reminders' | 'category';
type ReminderScope = 'all' | 'upcoming' | 'overdue';

interface Toast {
  id: number;
  message: string;
  isError?: boolean;
}

const TYPES: ResourceType[] = ['LINK', 'ARTICLE', 'VIDEO', 'COURSE', 'INTERNSHIP', 'SCHOLARSHIP', 'JOB', 'EVENT', 'DOCUMENT'];
const STATUSES: ResourceStatus[] = ['SAVED', 'IN_PROGRESS', 'APPLIED', 'COMPLETED', 'EXPIRED'];
const PRIORITIES: Priority[] = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];
const CAT_COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

function deadlineMeta(iso: string | null) {
  if (!iso) return null;
  const diffDays = Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000);
  if (diffDays < 0) return { text: `Overdue by ${Math.abs(diffDays)}d`, overdue: true };
  if (diffDays === 0) return { text: 'Due today', overdue: true };
  if (diffDays === 1) return { text: 'Due tomorrow', overdue: false };
  return { text: `Due in ${diffDays}d`, overdue: false };
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(
    () => (localStorage.getItem('remindly_theme') === 'dark' ? 'dark' : 'light')
  );
  const [user, setUser] = useState<UserProfile | null>(null);
  const [booting, setBooting] = useState(true);

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [view, setView] = useState<View>('overview');
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [reminderScope, setReminderScope] = useState<ReminderScope>('upcoming');
  const [query, setQuery] = useState('');

  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [items, setItems] = useState<ResourceItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [showNotifs, setShowNotifs] = useState(false);

  const [newCategory, setNewCategory] = useState('');
  const [newTag, setNewTag] = useState('');
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Resource modal (create & edit)
  const [showResourceModal, setShowResourceModal] = useState(false);
  const [editingResource, setEditingResource] = useState<ResourceItem | null>(null);
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [type, setType] = useState<ResourceType>('INTERNSHIP');
  const [priority, setPriority] = useState<Priority>('MEDIUM');
  const [status, setStatus] = useState<ResourceStatus>('SAVED');
  const [categoryId, setCategoryId] = useState('');
  const [deadline, setDeadline] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Reminder modal
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [remTitle, setRemTitle] = useState('');
  const [remDesc, setRemDesc] = useState('');
  const [remAt, setRemAt] = useState('');
  const [remResourceId, setRemResourceId] = useState('');

  const pushToast = useCallback((message: string, isError = false) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, isError }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3200);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('remindly_theme', theme);
  }, [theme]);

  useEffect(() => {
    if (!getAccessToken()) {
      setBooting(false);
      return;
    }
    api.me()
      .then(setUser)
      .catch(() => setTokens(null, null))
      .finally(() => setBooting(false));
  }, []);

  const refreshAll = useCallback(async () => {
    try {
      const [ov, cats, tgs, notifs, rems, res] = await Promise.all([
        api.overview(),
        api.listCategories(),
        api.listTags(),
        api.listNotifications(),
        api.listReminders(reminderScope),
        api.listResources({
          q: query.trim() || undefined,
          favorite: view === 'favorites' ? true : undefined,
          archived: view === 'archived' ? true : view === 'trash' ? undefined : false,
          deleted: view === 'trash' ? true : undefined,
          categoryId: view === 'category' && selectedCategoryId ? selectedCategoryId : undefined,
        }),
      ]);
      setOverview(ov);
      setCategories(cats);
      setTags(tgs);
      setNotifications(notifs.items);
      setReminders(rems);
      setItems(res.items);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to load data', true);
    }
  }, [view, query, reminderScope, selectedCategoryId, pushToast]);

  useEffect(() => {
    if (user) refreshAll();
  }, [user, refreshAll]);

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const tokens = authMode === 'login'
        ? await api.login({ email: email.trim(), password })
        : await api.register({ email: email.trim(), password, fullName: fullName.trim() });
      setTokens(tokens.accessToken, tokens.refreshToken);
      setUser(await api.me());
      pushToast(authMode === 'login' ? 'Welcome back!' : 'Account created!');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    const rt = getRefreshToken();
    if (rt) await api.logout(rt).catch(() => undefined);
    setTokens(null, null);
    setUser(null);
  }

  function openCreateResource() {
    setEditingResource(null);
    setTitle('');
    setUrl('');
    setType('INTERNSHIP');
    setPriority('MEDIUM');
    setStatus('SAVED');
    setCategoryId(view === 'category' && selectedCategoryId ? String(selectedCategoryId) : '');
    setDeadline('');
    setNotes('');
    setFormError(null);
    setShowResourceModal(true);
  }

  function openEditResource(item: ResourceItem) {
    setEditingResource(item);
    setTitle(item.title);
    setUrl(item.url ?? '');
    setType(item.type);
    setPriority(item.priority);
    setStatus(item.status);
    setCategoryId(item.categoryId ? String(item.categoryId) : '');
    setDeadline(item.deadline ? item.deadline.slice(0, 10) : '');
    setNotes(item.notes ?? '');
    setFormError(null);
    setShowResourceModal(true);
  }

  async function handleSaveResource(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return setFormError('Title is required');
    let deadlineIso: string | undefined;
    if (deadline.trim()) {
      const parsed = new Date(deadline.trim());
      if (Number.isNaN(parsed.getTime())) return setFormError('Invalid deadline date');
      deadlineIso = parsed.toISOString();
    }
    setFormError(null);
    const payload = {
      title: title.trim(),
      url: url.trim() || undefined,
      type,
      priority,
      status,
      categoryId: categoryId ? Number(categoryId) : undefined,
      deadline: deadlineIso,
      notes: notes.trim() || undefined,
    };
    try {
      if (editingResource) {
        await api.updateResource(editingResource.id, payload);
        pushToast('Resource updated');
      } else {
        await api.createResource(payload);
        pushToast('Resource saved');
      }
      setShowResourceModal(false);
      await refreshAll();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save resource');
    }
  }

  async function handleCreateReminder(e: React.FormEvent) {
    e.preventDefault();
    if (!remTitle.trim() || !remAt) return;
    try {
      await api.createReminder({
        title: remTitle.trim(),
        description: remDesc.trim() || undefined,
        remindAt: new Date(remAt).toISOString(),
        resourceId: remResourceId ? Number(remResourceId) : undefined,
      });
      setRemTitle('');
      setRemDesc('');
      setRemAt('');
      setRemResourceId('');
      setShowReminderModal(false);
      pushToast('Reminder scheduled');
      await refreshAll();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to create reminder', true);
    }
  }

  async function handleAddCategory() {
    if (!newCategory.trim()) return;
    try {
      const color = CAT_COLORS[categories.length % CAT_COLORS.length];
      await api.createCategory(newCategory.trim(), color);
      setNewCategory('');
      pushToast('Category added');
      await refreshAll();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to add category', true);
    }
  }

  async function handleAddTag() {
    if (!newTag.trim()) return;
    try {
      await api.createTag(newTag.trim());
      setNewTag('');
      pushToast('Tag added');
      await refreshAll();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to add tag', true);
    }
  }

  if (booting) {
    return (
      <div className="auth-pane">
        <p className="muted">Loading Remindly…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="auth-shell">
        <section className="auth-hero">
          <div>
            <span className="hero-badge">✦ Remindly</span>
            <h1>Never miss another deadline or opportunity.</h1>
            <p>
              Save internships, scholarships, courses, and links in one focused workspace —
              with smart reminders, priority tracking, and real security built in.
            </p>
            <div className="hero-features">
              <div className="hero-feature">✓ JWT auth with rotating refresh tokens & rate limiting</div>
              <div className="hero-feature">✓ Deadline countdowns & scheduled email reminders</div>
              <div className="hero-feature">✓ Organized by categories, tags, priority & status</div>
              <div className="hero-feature">✓ Works across web and Expo mobile app</div>
            </div>
          </div>
          <span style={{ fontSize: 13, opacity: 0.7 }}>Remindly · Built with Spring Boot, React & Expo</span>
        </section>

        <section className="auth-pane">
          <form className="auth-card" onSubmit={handleAuth}>
            <h2>{authMode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
            <p className="muted" style={{ marginBottom: 20 }}>
              {authMode === 'login'
                ? 'Sign in to access your saved links and reminders.'
                : 'Use at least 8 characters with a letter and a number.'}
            </p>
            {authMode === 'register' && (
              <div className="field">
                <label>Full name</label>
                <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Yash Gupta" required />
              </div>
            )}
            <div className="field">
              <label>Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
            </div>
            <div className="field">
              <label>Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required />
            </div>
            {authError && <p className="error">{authError}</p>}
            <button className="btn btn-primary" style={{ width: '100%', marginTop: 6 }} type="submit" disabled={authLoading}>
              {authLoading ? 'Please wait…' : authMode === 'login' ? 'Sign In' : 'Create Account'}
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
        </section>
      </div>
    );
  }

  const unreadCount = overview?.unreadNotifications ?? notifications.filter((n) => !n.read).length;
  const activeCategoryName = categories.find((c) => c.id === selectedCategoryId)?.name;

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand-row">
          <div className="brand">
            <span className="brand-mark">R</span>
            Remindly
          </div>
          <button
            className="icon-btn"
            style={{ width: 32, height: 32, fontSize: 14 }}
            title="Toggle theme"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
          >
            {theme === 'light' ? '☾' : '☀'}
          </button>
        </div>

        <div>
          <p className="section-label">Workspace</p>
          {(
            [
              ['overview', 'Overview'],
              ['all', 'All Resources'],
              ['favorites', 'Favorites'],
              ['reminders', 'Reminders'],
              ['archived', 'Archived'],
              ['trash', 'Trash'],
            ] as [View, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              className={`nav-btn ${view === key ? 'active' : ''}`}
              onClick={() => setView(key)}
            >
              <span>{label}</span>
              {key === 'reminders' && (overview?.pendingReminders ?? 0) > 0 && (
                <span className="badge">{overview?.pendingReminders}</span>
              )}
            </button>
          ))}
        </div>

        <div>
          <p className="section-label">Categories</p>
          {categories.map((c) => (
            <div
              key={c.id}
              className={`nav-btn ${view === 'category' && selectedCategoryId === c.id ? 'active' : ''}`}
              onClick={() => { setSelectedCategoryId(c.id); setView('category'); }}
            >
              <span className="nav-left">
                <span className="dot" style={{ background: c.color ?? '#6366f1' }} />
                <span>{c.name}</span>
              </span>
              <button
                className="mini-x"
                title="Delete category"
                onClick={async (e) => {
                  e.stopPropagation();
                  await api.deleteCategory(c.id);
                  if (selectedCategoryId === c.id) setView('all');
                  pushToast('Category removed');
                  await refreshAll();
                }}
              >
                ×
              </button>
            </div>
          ))}
          <div className="inline-add">
            <input
              placeholder="New category"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
            />
            <button className="btn btn-sm" onClick={handleAddCategory}>+</button>
          </div>
        </div>

        <div>
          <p className="section-label">Tags</p>
          <div className="pill-list">
            {tags.map((t) => (
              <span key={t.id} className="tag-pill">
                #{t.name}
                <button
                  className="mini-x"
                  onClick={async () => {
                    await api.deleteTag(t.id);
                    pushToast('Tag removed');
                    await refreshAll();
                  }}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <div className="inline-add">
            <input
              placeholder="New tag"
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
            />
            <button className="btn btn-sm" onClick={handleAddTag}>+</button>
          </div>
        </div>

        <div className="sidebar-foot">
          <div className="user-chip">
            <div className="avatar">{user.fullName.charAt(0).toUpperCase()}</div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{user.fullName}</div>
              <div className="muted" style={{ fontSize: 11.5, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user.email}
              </div>
            </div>
          </div>
          <button className="btn btn-sm btn-danger" onClick={handleLogout}>Sign Out</button>
        </div>
      </aside>

      <main className="main">
        <div className="topbar">
          <div className="search-wrap">
            <input
              className="search"
              placeholder="Search resources, notes, descriptions…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (view === 'overview' || view === 'reminders') setView('all');
              }}
            />
          </div>

          <div style={{ position: 'relative' }}>
            <button className="icon-btn" title="Notifications" onClick={() => setShowNotifs((v) => !v)}>
              🔔
              {unreadCount > 0 && <span className="notif-dot">{unreadCount}</span>}
            </button>
            {showNotifs && (
              <div className="notif-popover">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: 14 }}>Notifications</strong>
                  {unreadCount > 0 && (
                    <button
                      className="btn btn-sm"
                      onClick={async () => {
                        await api.markAllRead();
                        await refreshAll();
                      }}
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <p className="muted" style={{ marginTop: 12 }}>All caught up!</p>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className={`notif-item ${n.read ? '' : 'unread'}`}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                        <strong style={{ fontSize: 13 }}>{n.title}</strong>
                        <button
                          className="mini-x"
                          onClick={async () => {
                            await api.deleteNotification(n.id);
                            await refreshAll();
                          }}
                        >
                          ×
                        </button>
                      </div>
                      {n.message && <p className="muted" style={{ margin: '4px 0 6px' }}>{n.message}</p>}
                      {!n.read && (
                        <button
                          className="btn btn-sm"
                          onClick={async () => {
                            await api.markRead(n.id);
                            await refreshAll();
                          }}
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          <button className="btn" onClick={() => setShowReminderModal(true)}>+ Reminder</button>
          <button className="btn btn-primary" onClick={openCreateResource}>+ Add Resource</button>
        </div>

        {view === 'overview' && (
          <>
            <div className="page-head">
              <div>
                <h1>Welcome back, {user.fullName.split(' ')[0]}</h1>
                <p className="muted" style={{ margin: '4px 0 0' }}>Here is your snapshot for today.</p>
              </div>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-label">Active Resources</div>
                <div className="stat-value">{overview?.totalResources ?? 0}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Favorites</div>
                <div className="stat-value">{overview?.favoriteResources ?? 0}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Pending Reminders</div>
                <div className="stat-value">{overview?.pendingReminders ?? 0}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Unread Alerts</div>
                <div className="stat-value">{unreadCount}</div>
              </div>
            </div>

            <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>Upcoming Reminders</h3>
            {(overview?.upcomingReminders ?? []).length === 0 ? (
              <div className="empty" style={{ marginBottom: 24 }}>
                No upcoming reminders yet. Click <strong>+ Reminder</strong> to schedule one.
              </div>
            ) : (
              <div className="reminder-list" style={{ marginBottom: 24 }}>
                {overview!.upcomingReminders.map((r) => (
                  <div key={r.id} className="reminder-row">
                    <div>
                      <strong>{r.title}</strong>
                      <div className="muted">{new Date(r.remindAt).toLocaleString()}</div>
                    </div>
                    <button
                      className="btn btn-sm"
                      onClick={async () => {
                        await api.completeReminder(r.id);
                        pushToast('Reminder completed');
                        await refreshAll();
                      }}
                    >
                      Done
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {view === 'reminders' ? (
          <>
            <div className="page-head">
              <h1>Reminders</h1>
            </div>
            <div className="filter-tabs">
              {(['upcoming', 'overdue', 'all'] as ReminderScope[]).map((s) => (
                <button
                  key={s}
                  className={`btn btn-sm ${reminderScope === s ? 'btn-primary' : ''}`}
                  onClick={() => setReminderScope(s)}
                >
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>
            {reminders.length === 0 ? (
              <div className="empty">No {reminderScope} reminders found.</div>
            ) : (
              <div className="reminder-list">
                {reminders.map((r) => (
                  <div key={r.id} className="reminder-row">
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <strong>{r.title}</strong>
                        <span className="badge">{r.status}</span>
                      </div>
                      {r.description && <div className="muted">{r.description}</div>}
                      <div className="muted" style={{ marginTop: 2 }}>{new Date(r.remindAt).toLocaleString()}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {r.status === 'PENDING' && (
                        <>
                          <button
                            className="btn btn-sm btn-primary"
                            onClick={async () => {
                              await api.completeReminder(r.id);
                              pushToast('Marked completed');
                              await refreshAll();
                            }}
                          >
                            Complete
                          </button>
                          <button
                            className="btn btn-sm"
                            onClick={async () => {
                              const next = new Date(Date.now() + 86_400_000).toISOString();
                              await api.snoozeReminder(r.id, next);
                              pushToast('Snoozed +24h');
                              await refreshAll();
                            }}
                          >
                            Snooze +1d
                          </button>
                          <button
                            className="btn btn-sm"
                            onClick={async () => {
                              await api.cancelReminder(r.id);
                              pushToast('Reminder cancelled');
                              await refreshAll();
                            }}
                          >
                            Cancel
                          </button>
                        </>
                      )}
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={async () => {
                          await api.deleteReminder(r.id);
                          pushToast('Reminder deleted');
                          await refreshAll();
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="page-head">
              <h1 style={{ fontSize: view === 'overview' ? 16 : 24 }}>
                {view === 'overview'
                  ? 'Recent Resources'
                  : view === 'category'
                    ? activeCategoryName ?? 'Category'
                    : view === 'all'
                      ? 'All Resources'
                      : view.charAt(0).toUpperCase() + view.slice(1)}
              </h1>
            </div>
            {items.length === 0 ? (
              <div className="empty">
                No resources here yet. Click <strong>+ Add Resource</strong> to save a link or deadline.
              </div>
            ) : (
              <div className="grid">
                {items.map((item) => {
                  const dl = deadlineMeta(item.deadline);
                  return (
                    <article key={item.id} className="card">
                      <div className="card-head">
                        <h3 className="card-title">{item.title}</h3>
                        <button
                          className="star-btn"
                          title="Toggle favorite"
                          onClick={async () => {
                            await api.toggleFavorite(item.id);
                            await refreshAll();
                          }}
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
                        <select
                          className="status-select"
                          value={item.status}
                          onChange={async (e) => {
                            await api.updateStatus(item.id, e.target.value as ResourceStatus);
                            pushToast('Status updated');
                            await refreshAll();
                          }}
                        >
                          {STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                        </select>
                      </div>
                      {dl && (
                        <span className={dl.overdue ? 'badge-overdue' : 'badge-due'}>
                          {dl.text} · {new Date(item.deadline!).toLocaleDateString()}
                        </span>
                      )}
                      {item.notes && <p className="muted" style={{ margin: 0 }}>{item.notes}</p>}
                      <div className="card-actions">
                        {view !== 'trash' && (
                          <button className="btn btn-sm" onClick={() => openEditResource(item)}>Edit</button>
                        )}
                        {item.archived || view === 'trash' ? (
                          <button
                            className="btn btn-sm"
                            onClick={async () => {
                              await api.restoreResource(item.id);
                              pushToast('Resource restored');
                              await refreshAll();
                            }}
                          >
                            Restore
                          </button>
                        ) : (
                          <button
                            className="btn btn-sm"
                            onClick={async () => {
                              await api.archiveResource(item.id);
                              pushToast('Resource archived');
                              await refreshAll();
                            }}
                          >
                            Archive
                          </button>
                        )}
                        {view !== 'trash' && (
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={async () => {
                              await api.deleteResource(item.id);
                              pushToast('Moved to trash');
                              await refreshAll();
                            }}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>

      {showResourceModal && (
        <div className="modal-backdrop" onClick={() => setShowResourceModal(false)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSaveResource}>
            <h2 style={{ marginTop: 0 }}>{editingResource ? 'Edit Resource' : 'Add Resource'}</h2>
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
                <label>Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value as ResourceStatus)}>
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Category</label>
                <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                  <option value="">None</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            </div>
            <div className="field">
              <label>Deadline</label>
              <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </div>
            <div className="field">
              <label>Notes</label>
              <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
            {formError && <p className="error">{formError}</p>}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={() => setShowResourceModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">{editingResource ? 'Update' : 'Save'}</button>
            </div>
          </form>
        </div>
      )}

      {showReminderModal && (
        <div className="modal-backdrop" onClick={() => setShowReminderModal(false)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={handleCreateReminder}>
            <h2 style={{ marginTop: 0 }}>New Reminder</h2>
            <div className="field">
              <label>Title *</label>
              <input value={remTitle} onChange={(e) => setRemTitle(e.target.value)} placeholder="Submit application" required />
            </div>
            <div className="field">
              <label>Remind At *</label>
              <input type="datetime-local" value={remAt} onChange={(e) => setRemAt(e.target.value)} required />
            </div>
            <div className="field">
              <label>Linked Resource (optional)</label>
              <select value={remResourceId} onChange={(e) => setRemResourceId(e.target.value)}>
                <option value="">None</option>
                {items.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Description</label>
              <textarea rows={2} value={remDesc} onChange={(e) => setRemDesc(e.target.value)} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={() => setShowReminderModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Schedule</button>
            </div>
          </form>
        </div>
      )}

      <div className="toast-stack">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.isError ? 'error' : ''}`}>{t.message}</div>
        ))}
      </div>
    </div>
  );
}
