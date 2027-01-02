import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Brain,
  Calendar,
  Check,
  Clock,
  Copy,
  Download,
  Eye,
  EyeOff,
  Flame,
  Lock,
  LogOut,
  Mail,
  MessageSquare,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { AdminLeadFinder } from './AdminLeadFinder';
import { AdminCmsEditor } from './AdminCmsEditor';
import {
  LEAD_STATUSES,
  type Lead,
  type LeadAiPitch,
  type LeadStatus,
  type LeadTier,
} from '../types/lead';

const TOKEN_STORAGE_KEY = 'tcsh_admin_token';
const ADMIN_TAB_STORAGE_KEY = 'tcsh_admin_tab';

function readStoredToken(): string {
  try {
    const fromLocal = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (fromLocal) return fromLocal;
    const fromSession = sessionStorage.getItem(TOKEN_STORAGE_KEY);
    if (fromSession) {
      localStorage.setItem(TOKEN_STORAGE_KEY, fromSession);
      return fromSession;
    }
  } catch {
    // ignore
  }
  return '';
}

function readStoredAdminTab(): 'pipeline' | 'finder' | 'cms' {
  try {
    const saved = localStorage.getItem(ADMIN_TAB_STORAGE_KEY);
    if (saved === 'pipeline' || saved === 'finder' || saved === 'cms') {
      return saved;
    }
  } catch {
    // ignore
  }
  return 'pipeline';
}

const STATUS_BADGE: Record<LeadStatus, string> = {
  New: 'bg-[var(--inv-bg)] text-[var(--inv-ink)] border-[var(--border-strong)]',
  Contacted:
    'bg-blue-500/12 text-blue-600 dark:text-blue-400 border-blue-500/30',
  Proposal:
    'bg-amber-500/12 text-amber-700 dark:text-amber-400 border-amber-500/30',
  Won: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
  Lost: 'bg-[var(--bg-elevated)] text-[var(--ink-muted)] border-[var(--border-subtle)]',
};

const TIER_BADGE: Record<LeadTier, string> = {
  Hot: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
  Warm: 'border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-400',
  Cold: 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--ink-muted)]',
};

const ASSIGNEE_OPTIONS = [
  'Unassigned',
  'Creative Director',
  'Account Lead',
  'Growth Strategist',
];

const SERVICE_OPTIONS = [
  'Digital Marketing',
  'Influencer Marketing',
  'Event Marketing',
  'Full Retainer',
];

const VERTICAL_OPTIONS = [
  'Cafe / Restrocafe',
  'Fashion',
  'Florist',
  'Fragrance',
  'Lifestyle / Other',
];

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function getContactLink(contact: string): {
  type: 'email' | 'phone' | 'other';
  href?: string;
  whatsappHref?: string;
} {
  const trimmed = contact.trim();
  if (trimmed.includes('@')) {
    return { type: 'email', href: `mailto:${trimmed}` };
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length >= 10) {
    const waDigits = digits.length === 10 ? `91${digits}` : digits;
    return {
      type: 'phone',
      href: `tel:+${waDigits}`,
      whatsappHref: `https://wa.me/${waDigits}`,
    };
  }
  return { type: 'other' };
}

export function AdminPanel() {
  const [token, setToken] = useState<string>(() => readStoredToken());
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState<'All' | LeadStatus>('All');
  const [sortBy, setSortBy] = useState<'newest' | 'ai-score'>('ai-score');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'pipeline' | 'finder' | 'cms'>(
    () => readStoredAdminTab()
  );

  useEffect(() => {
    try {
      localStorage.setItem(ADMIN_TAB_STORAGE_KEY, activeTab);
    } catch {
      // ignore
    }
  }, [activeTab]);

  // Keep auth token synced across browser tabs (never log out on tab switch)
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === TOKEN_STORAGE_KEY) {
        setToken(e.newValue || '');
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const [notesDraft, setNotesDraft] = useState('');
  const [valueDraft, setValueDraft] = useState('');
  const [followUpDraft, setFollowUpDraft] = useState('');
  const [assigneeDraft, setAssigneeDraft] = useState('Unassigned');
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // AI Pitch Generator state
  const [pitchLoading, setPitchLoading] = useState(false);
  const [aiPitch, setAiPitch] = useState<LeadAiPitch | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Manual Lead Modal
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newBrand, setNewBrand] = useState('');
  const [newContact, setNewContact] = useState('');
  const [newVertical, setNewVertical] = useState('Cafe / Restrocafe');
  const [newService, setNewService] = useState('Digital Marketing');
  const [newSource, setNewSource] = useState('Instagram DM');
  const [newMessage, setNewMessage] = useState('');
  const [creating, setCreating] = useState(false);

  const selectedLead = useMemo(
    () => leads.find((l) => l.id === selectedId) || null,
    [leads, selectedId]
  );

  useEffect(() => {
    if (selectedLead) {
      setNotesDraft(selectedLead.notes || '');
      setValueDraft(selectedLead.estimatedValue || '');
      setFollowUpDraft(selectedLead.followUpDate || '');
      setAssigneeDraft(selectedLead.assignee || 'Unassigned');
      setConfirmDelete(false);
      setSavedToast(false);
      setAiPitch(null);
    }
  }, [selectedLead]);

  const logout = useCallback(() => {
    setToken('');
    setLeads([]);
    setSelectedId(null);
    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const fetchLeads = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/leads', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        logout();
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to load leads.');
      }
      const data = await res.json();
      setLeads(Array.isArray(data.leads) ? data.leads : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load leads.');
    } finally {
      setLoading(false);
    }
  }, [token, logout]);

  useEffect(() => {
    if (token) fetchLeads();
  }, [token, fetchLeads]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/admin-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Invalid password.');
      }
      setToken(data.token);
      setPassword('');
      try {
        localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
        sessionStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      } catch {
        // ignore
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const updateLead = async (
    id: string,
    patch: Partial<
      Pick<Lead, 'status' | 'notes' | 'estimatedValue' | 'followUpDate' | 'assignee'>
    >
  ) => {
    setSaving(true);
    setError('');
    try {
      const res = await fetch('/api/leads', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id, ...patch }),
      });
      if (res.status === 401) {
        logout();
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to update lead.');
      }
      const { lead } = await res.json();
      setLeads((prev) => prev.map((l) => (l.id === lead.id ? lead : l)));
      setSavedToast(true);
      window.setTimeout(() => setSavedToast(false), 1800);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateAiPitch = async (lead: Lead) => {
    setPitchLoading(true);
    setError('');
    try {
      const res = await fetch('/api/ai-pitch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ leadId: lead.id, lead }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.pitch) {
        throw new Error(data.error || 'Could not generate AI pitch.');
      }
      setAiPitch(data.pitch);
      // Append activity locally for instant UI feedback
      setLeads((prev) =>
        prev.map((l) =>
          l.id === lead.id
            ? {
                ...l,
                activities: [
                  {
                    at: new Date().toISOString(),
                    type: 'ai',
                    text: `Generated AI outreach pitch (${data.pitch.engine})`,
                  },
                  ...(l.activities || []),
                ],
              }
            : l
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI pitch failed.');
    } finally {
      setPitchLoading(false);
    }
  };

  const copyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    }).catch(() => {});
  };

  const deleteLead = async (id: string) => {
    setSaving(true);
    setError('');
    try {
      const res = await fetch(`/api/leads?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        logout();
        return;
      }
      if (!res.ok) throw new Error('Failed to delete lead.');
      setLeads((prev) => prev.filter((l) => l.id !== id));
      setSelectedId(null);
      setConfirmDelete(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateManualLead = async (e: FormEvent) => {
    e.preventDefault();
    if (creating) return;
    setCreating(true);
    setError('');
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName,
          brand: newBrand,
          contact: newContact,
          vertical: newVertical,
          services: [newService],
          source: newSource,
          message: newMessage,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to add lead.');
      }
      const { lead } = await res.json();
      setLeads((prev) => [lead, ...prev]);
      setSelectedId(lead.id);
      setAddOpen(false);
      setNewName('');
      setNewBrand('');
      setNewContact('');
      setNewMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add lead.');
    } finally {
      setCreating(false);
    }
  };

  const counts = useMemo(() => {
    const map: Record<'All' | LeadStatus, number> = {
      All: leads.length,
      New: 0,
      Contacted: 0,
      Proposal: 0,
      Won: 0,
      Lost: 0,
    };
    for (const lead of leads) {
      if (lead.status in map) map[lead.status] += 1;
    }
    return map;
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = leads.filter((l) => {
      if (statusFilter !== 'All' && l.status !== statusFilter) return false;
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) ||
        l.brand.toLowerCase().includes(q) ||
        l.contact.toLowerCase().includes(q) ||
        l.vertical.toLowerCase().includes(q) ||
        l.services.join(' ').toLowerCase().includes(q) ||
        (l.message || '').toLowerCase().includes(q) ||
        (l.notes || '').toLowerCase().includes(q)
      );
    });
    if (sortBy === 'ai-score') {
      return [...list].sort((a, b) => (b.ai?.score || 0) - (a.ai?.score || 0));
    }
    return [...list].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [leads, statusFilter, search, sortBy]);

  const aiMetrics = useMemo(() => {
    if (leads.length === 0) return { avgScore: 0, hotCount: 0, avgConv: 0 };
    const totalScore = leads.reduce((s, l) => s + (l.ai?.score || 0), 0);
    const totalConv = leads.reduce(
      (s, l) => s + (l.ai?.conversionProbability || 0),
      0
    );
    const hotCount = leads.filter((l) => l.ai?.tier === 'Hot').length;
    return {
      avgScore: Math.round(totalScore / leads.length),
      hotCount,
      avgConv: Math.round(totalConv / leads.length),
    };
  }, [leads]);

  const exportCsv = () => {
    const headers = [
      'Date',
      'Status',
      'Name',
      'Brand',
      'Contact',
      'Industry',
      'Services',
      'Est Value',
      'Source',
      'Goals',
      'Notes',
    ];
    const escape = (v: string) => {
      const str = String(v || '');
      // Prevent CSV formula injection in Excel / Google Sheets
      const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const rows = filteredLeads.map((l) =>
      [
        l.createdAt,
        l.status,
        l.name,
        l.brand,
        l.contact,
        l.vertical,
        l.services.join('; '),
        l.estimatedValue || '',
        l.source || '',
        l.message || '',
        l.notes || '',
      ]
        .map(escape)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tcsh-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Login Gate
  if (!token) {
    return (
      <div className="flex min-h-screen flex-col justify-between bg-[var(--bg-primary)] px-6 py-8 text-[var(--ink-primary)]">
        <div className="mx-auto flex w-full max-w-md items-center justify-between">
          <a href="/" className="inline-flex items-center gap-2 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Website
          </a>
          <span className="label text-[var(--ink-muted)]">Admin Portal</span>
        </div>

        <div className="mx-auto my-auto w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-8 md:p-10">
          <div className="mb-8">
            <BrandLogo variant="auto" size="sm" />
            <h1 className="mt-6 font-serif text-4xl font-light tracking-tight">
              Lead Generation <span className="italic">Admin.</span>
            </h1>
            <p className="mt-2 text-sm text-[var(--ink-secondary)]">
              Enter your studio password to manage client inquiries and pipeline stages.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label
                htmlFor="admin-password"
                className="label mb-2 block text-[var(--ink-secondary)]"
              >
                Admin Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoFocus
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] py-3 pr-11 pl-10 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--border-strong)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 right-3 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {authError && (
              <p role="alert" className="text-xs text-red-500">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full rounded-full bg-[var(--inv-bg)] py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[var(--inv-ink)] transition-opacity hover:opacity-85 disabled:opacity-55"
            >
              {authLoading ? 'Signing In...' : 'Enter Dashboard'}
            </button>
          </form>
        </div>

        <p className="label text-center text-[var(--ink-muted)]">
          THE CREATIVE SOCIAL HOUSE · Vadodara, India
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--ink-primary)]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-6 py-4 md:px-10">
          <div className="flex items-center gap-4">
            <a href="/" aria-label="Back to website">
              <BrandLogo variant="auto" size="sm" />
            </a>
            <span className="hidden h-5 w-px bg-[var(--border-subtle)] sm:block" />
            <span className="label hidden text-[var(--ink-muted)] sm:inline">
              Lead Generation CRM
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--inv-bg)] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--inv-ink)] transition-opacity hover:opacity-85"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Lead
            </button>

            <button
              type="button"
              onClick={exportCsv}
              disabled={filteredLeads.length === 0}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)] disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              CSV
            </button>

            <button
              type="button"
              onClick={fetchLeads}
              aria-label="Refresh leads"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={logout}
              aria-label="Sign out"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] px-3.5 text-[11px] uppercase tracking-[0.12em] text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-6 py-8 md:px-10">
        {/* Primary Admin Workspace Tabs */}
        <div className="mb-8 flex flex-wrap items-center gap-2 border-b border-[var(--border-subtle)] pb-4">
          {[
            { id: 'pipeline', label: `Lead Pipeline (${leads.length})` },
            { id: 'finder', label: 'Auto Lead Finder' },
            { id: 'cms', label: 'Site CMS (Clients, Photos & Videos)' },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() =>
                  setActiveTab(tab.id as 'pipeline' | 'finder' | 'cms')
                }
                className={`rounded-full px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] transition-colors ${
                  active
                    ? 'bg-[var(--inv-bg)] text-[var(--inv-ink)]'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeTab === 'finder' ? (
          <AdminLeadFinder
            token={token}
            onLeadsImported={(newLeads) =>
              setLeads((prev) => [...newLeads, ...prev])
            }
          />
        ) : activeTab === 'cms' ? (
          <AdminCmsEditor token={token} />
        ) : (
          <>
            {/* Pipeline KPI Pills */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {(['All', ...LEAD_STATUSES] as const).map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-2xl border p-4 text-left transition-colors ${
                  active
                    ? 'border-[var(--border-strong)] bg-[var(--inv-bg)] text-[var(--inv-ink)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
                }`}
              >
                <p
                  className={`label ${
                    active ? 'opacity-75' : 'text-[var(--ink-muted)]'
                  }`}
                >
                  {status === 'All' ? 'Total Leads' : status}
                </p>
                <p className="mt-2 font-serif text-3xl font-light tabular-nums">
                  {counts[status]}
                </p>
              </button>
            );
          })}
        </div>

        {/* AI/ML CRM Intelligence Summary Strip */}
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-5 py-3.5">
            <div>
              <p className="label text-[var(--ink-muted)]">Avg ML Fit Score</p>
              <p className="mt-1 font-serif text-2xl font-light tabular-nums">
                {aiMetrics.avgScore} <span className="text-sm text-[var(--ink-muted)]">/ 100</span>
              </p>
            </div>
            <Brain className="h-5 w-5 text-[var(--ink-muted)]" />
          </div>
          <div className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-5 py-3.5">
            <div>
              <p className="label text-[var(--ink-muted)]">Hot Priority Leads</p>
              <p className="mt-1 font-serif text-2xl font-light tabular-nums">
                {aiMetrics.hotCount}
              </p>
            </div>
            <Flame className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-5 py-3.5">
            <div>
              <p className="label text-[var(--ink-muted)]">Predicted Conv. Rate</p>
              <p className="mt-1 font-serif text-2xl font-light tabular-nums">
                {aiMetrics.avgConv}%
              </p>
            </div>
            <Sparkles className="h-5 w-5 text-[var(--ink-muted)]" />
          </div>
        </div>

        {/* Search Bar + Sort Toggle */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search brand, name, phone, service, or notes..."
              className="w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] py-2.5 pr-4 pl-10 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--border-strong)]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setSortBy('ai-score')}
                className={`rounded-full px-3 py-1 transition-colors ${
                  sortBy === 'ai-score'
                    ? 'bg-[var(--inv-bg)] font-medium text-[var(--inv-ink)]'
                    : 'text-[var(--ink-secondary)]'
                }`}
              >
                AI Priority
              </button>
              <button
                type="button"
                onClick={() => setSortBy('newest')}
                className={`rounded-full px-3 py-1 transition-colors ${
                  sortBy === 'newest'
                    ? 'bg-[var(--inv-bg)] font-medium text-[var(--inv-ink)]'
                    : 'text-[var(--ink-secondary)]'
                }`}
              >
                Newest
              </button>
            </div>
            <p className="label text-[var(--ink-muted)]">
              {filteredLeads.length} / {leads.length}
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-500"
          >
            {error}
          </div>
        )}

        {/* Split-Pane Leads List + Inspector */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Left 7 Columns — Lead List */}
          <div className="space-y-3 lg:col-span-7">
            {loading && leads.length === 0 ? (
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-12 text-center text-sm text-[var(--ink-muted)]">
                Loading leads from Cloudflare R2...
              </div>
            ) : filteredLeads.length === 0 ? (
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-12 text-center">
                <p className="font-serif text-2xl font-light">No leads yet.</p>
                <p className="mt-2 text-xs text-[var(--ink-secondary)]">
                  Briefs submitted through Start a Project on the website appear here automatically.
                </p>
              </div>
            ) : (
              filteredLeads.map((lead) => {
                const isSelected = lead.id === selectedId;
                return (
                  <button
                    key={lead.id}
                    type="button"
                    onClick={() => setSelectedId(lead.id)}
                    className={`w-full rounded-2xl border p-5 text-left transition-colors ${
                      isSelected
                        ? 'border-[var(--border-strong)] bg-[var(--bg-secondary)] shadow-sm'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-primary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h2 className="font-serif text-2xl font-light leading-tight">
                            {lead.brand}
                          </h2>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] ${
                              STATUS_BADGE[lead.status]
                            }`}
                          >
                            {lead.status}
                          </span>
                          {lead.ai && (
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium tabular-nums ${
                                TIER_BADGE[lead.ai.tier]
                              }`}
                            >
                              AI {lead.ai.score} · {lead.ai.tier}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                          {lead.name} · {lead.contact}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-[11px] tabular-nums text-[var(--ink-muted)]">
                          {formatDate(lead.createdAt)}
                        </p>
                        {lead.estimatedValue && (
                          <p className="mt-1 text-xs font-medium text-[var(--ink-primary)]">
                            {lead.estimatedValue}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full border border-[var(--border-subtle)] px-2.5 py-0.5 text-[10px] text-[var(--ink-muted)]">
                        {lead.vertical}
                      </span>
                      {lead.services.map((s) => (
                        <span
                          key={s}
                          className="rounded-full bg-[var(--bg-secondary)] px-2.5 py-0.5 text-[10px] text-[var(--ink-secondary)]"
                        >
                          {s}
                        </span>
                      ))}
                    </div>

                    {lead.message && (
                      <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                        {lead.message}
                      </p>
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Right 5 Columns — Lead Detail & Pipeline Controls */}
          <div className="lg:col-span-5">
            {selectedLead ? (
              <div className="sticky top-24 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-secondary)] p-6">
                <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
                  <div>
                    <p className="label text-[var(--ink-muted)]">
                      {selectedLead.source || 'Website Brief'} · {selectedLead.vertical}
                    </p>
                    <h3 className="mt-1 font-serif text-3xl font-light">
                      {selectedLead.brand}
                    </h3>
                    <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                      {selectedLead.name}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    aria-label="Close lead details"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Quick Contact Actions */}
                {(() => {
                  const link = getContactLink(selectedLead.contact);
                  return (
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <span className="text-xs font-medium text-[var(--ink-primary)]">
                        {selectedLead.contact}
                      </span>
                      {link.type === 'email' && link.href && (
                        <a
                          href={link.href}
                          className="inline-flex items-center gap-1 rounded-full border border-[var(--border-strong)] px-3 py-1 text-[10px] uppercase tracking-[0.12em] hover:bg-[var(--inv-bg)] hover:text-[var(--inv-ink)]"
                        >
                          <Mail className="h-3 w-3" /> Email
                        </a>
                      )}
                      {link.type === 'phone' && link.whatsappHref && (
                        <>
                          <a
                            href={link.whatsappHref}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-full border border-[var(--border-strong)] px-3 py-1 text-[10px] uppercase tracking-[0.12em] hover:bg-[var(--inv-bg)] hover:text-[var(--inv-ink)]"
                          >
                            <MessageSquare className="h-3 w-3" /> WhatsApp
                          </a>
                          <a
                            href={link.href}
                            className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] px-3 py-1 text-[10px] uppercase tracking-[0.12em] hover:border-[var(--border-strong)]"
                          >
                            <Phone className="h-3 w-3" /> Call
                          </a>
                        </>
                      )}
                    </div>
                  );
                })()}

                {/* Pipeline Status Switcher */}
                <div className="mt-6">
                  <p className="label mb-2 text-[var(--ink-muted)]">Pipeline Stage</p>
                  <div className="flex flex-wrap gap-1.5">
                    {LEAD_STATUSES.map((st) => {
                      const active = selectedLead.status === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          disabled={saving}
                          onClick={() => updateLead(selectedLead.id, { status: st })}
                          className={`rounded-full border px-3 py-1.5 text-[11px] font-medium transition-colors ${
                            active
                              ? 'border-[var(--border-strong)] bg-[var(--inv-bg)] text-[var(--inv-ink)]'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                          }`}
                        >
                          {st}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Explainable AI (XAI) Lead Intelligence Card */}
                {selectedLead.ai && (
                  <div className="mt-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                        <Brain className="h-3.5 w-3.5" />
                        ML Lead Intelligence ({selectedLead.ai.modelVersion})
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                          TIER_BADGE[selectedLead.ai.tier]
                        }`}
                      >
                        {selectedLead.ai.score}/100 · {selectedLead.ai.conversionProbability}% Conv.
                      </span>
                    </div>

                    <div className="mt-3 space-y-2">
                      {selectedLead.ai.factors.map((f) => (
                        <div key={f.label}>
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-medium text-[var(--ink-primary)]">
                              {f.label}
                            </span>
                            <span className="tabular-nums text-[var(--ink-muted)]">
                              {f.value}%
                            </span>
                          </div>
                          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-secondary)]">
                            <div
                              style={{ width: `${Math.max(6, f.value)}%` }}
                              className="h-full rounded-full bg-[var(--inv-bg)]"
                            />
                          </div>
                          <p className="mt-0.5 text-[10px] text-[var(--ink-muted)]">
                            {f.detail}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5 text-[11px]">
                      <span className="text-[var(--ink-muted)]">
                        Suggested Retainer:
                      </span>
                      <span className="font-medium text-[var(--ink-primary)]">
                        {selectedLead.ai.suggestedRetainer}
                      </span>
                    </div>
                  </div>
                )}

                {/* 1-Click Generative AI Outreach Pitch */}
                <div className="mt-4">
                  <button
                    type="button"
                    disabled={pitchLoading}
                    onClick={() => handleGenerateAiPitch(selectedLead)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--ink-primary)] transition-colors hover:bg-[var(--inv-bg)] hover:text-[var(--inv-ink)] disabled:opacity-55"
                  >
                    <Sparkles className={`h-3.5 w-3.5 ${pitchLoading ? 'animate-spin' : ''}`} />
                    {pitchLoading
                      ? 'Generating Personalized Pitch...'
                      : aiPitch
                        ? 'Regenerate AI Pitch & Strategy'
                        : 'Generate AI Pitch & Strategy'}
                  </button>

                  {aiPitch && (
                    <div className="mt-3 space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="label text-[var(--ink-muted)]">
                          Engine: {aiPitch.engine}
                        </span>
                        <button
                          type="button"
                          onClick={() => copyText('wa', aiPitch.whatsappPitch)}
                          className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                        >
                          <Copy className="h-3 w-3" />
                          {copiedKey === 'wa' ? 'Copied' : 'Copy WhatsApp'}
                        </button>
                      </div>

                      <p className="whitespace-pre-line rounded-lg bg-[var(--bg-secondary)] p-3 leading-relaxed text-[var(--ink-primary)]">
                        {aiPitch.whatsappPitch}
                      </p>

                      <div>
                        <div className="mb-1 flex items-center justify-between">
                          <span className="label text-[var(--ink-muted)]">
                            3-Point Campaign Strategy
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              copyText(
                                'email',
                                `Subject: ${aiPitch.emailSubject}\n\n${aiPitch.emailBody}`
                              )
                            }
                            className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                          >
                            <Copy className="h-3 w-3" />
                            {copiedKey === 'email' ? 'Copied Email' : 'Copy Email'}
                          </button>
                        </div>
                        <ul className="space-y-1.5 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                          {aiPitch.campaignIdeas.map((idea, idx) => (
                            <li key={idx}>{idea}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>

                {/* Campaign Goals */}
                <div className="mt-5">
                  <p className="label mb-1.5 text-[var(--ink-muted)]">Campaign Brief</p>
                  <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {selectedLead.message || 'No campaign notes provided.'}
                  </p>
                </div>

                {/* Full CRM Fields: Deal Value, Follow-up Date, Assignee & Notes */}
                <div className="mt-5 space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="lead-value"
                        className="label mb-1.5 block text-[var(--ink-muted)]"
                      >
                        Deal Value
                      </label>
                      <input
                        id="lead-value"
                        value={valueDraft}
                        onChange={(e) => setValueDraft(e.target.value)}
                        placeholder={selectedLead.ai?.suggestedRetainer || '₹65,000 / mo'}
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-xs text-[var(--ink-primary)] outline-none focus:border-[var(--border-strong)]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="lead-followup"
                        className="label mb-1.5 flex items-center gap-1 text-[var(--ink-muted)]"
                      >
                        <Calendar className="h-3 w-3" /> Follow-up Date
                      </label>
                      <input
                        id="lead-followup"
                        type="date"
                        value={followUpDraft}
                        onChange={(e) => setFollowUpDraft(e.target.value)}
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-xs text-[var(--ink-primary)] outline-none focus:border-[var(--border-strong)]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="lead-assignee"
                      className="label mb-1.5 flex items-center gap-1 text-[var(--ink-muted)]"
                    >
                      <User className="h-3 w-3" /> Assigned Owner
                    </label>
                    <select
                      id="lead-assignee"
                      value={assigneeDraft}
                      onChange={(e) => setAssigneeDraft(e.target.value)}
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-xs text-[var(--ink-primary)] outline-none focus:border-[var(--border-strong)]"
                    >
                      {ASSIGNEE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="lead-notes"
                      className="label mb-1.5 block text-[var(--ink-muted)]"
                    >
                      Internal CRM Notes
                    </label>
                    <textarea
                      id="lead-notes"
                      rows={3}
                      value={notesDraft}
                      onChange={(e) => setNotesDraft(e.target.value)}
                      placeholder="Call summary, proposal link, client objections..."
                      className="w-full resize-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 text-xs text-[var(--ink-primary)] outline-none focus:border-[var(--border-strong)]"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        updateLead(selectedLead.id, {
                          notes: notesDraft,
                          estimatedValue: valueDraft,
                          followUpDate: followUpDraft,
                          assignee: assigneeDraft,
                        })
                      }
                      className="inline-flex items-center gap-2 rounded-full bg-[var(--inv-bg)] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--inv-ink)] transition-opacity hover:opacity-85 disabled:opacity-50"
                    >
                      {savedToast ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> Saved
                        </>
                      ) : saving ? (
                        'Saving...'
                      ) : (
                        'Save CRM Details'
                      )}
                    </button>

                    {confirmDelete ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => deleteLead(selectedLead.id)}
                          className="rounded-full bg-red-600 px-3.5 py-2 text-[11px] font-medium text-white hover:bg-red-700"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(false)}
                          className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(true)}
                        className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-muted)] hover:text-red-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    )}
                  </div>
                  {/* CRM Activity Timeline */}
                  {selectedLead.activities && selectedLead.activities.length > 0 && (
                    <div className="border-t border-[var(--border-subtle)] pt-4">
                      <p className="label mb-2.5 flex items-center gap-1.5 text-[var(--ink-muted)]">
                        <Clock className="h-3 w-3" /> Activity Timeline
                      </p>
                      <ul className="max-h-36 space-y-2 overflow-y-auto pr-1 text-[11px]">
                        {selectedLead.activities.slice(0, 8).map((act, idx) => (
                          <li
                            key={`${act.at}-${idx}`}
                            className="flex items-start justify-between gap-3 text-[var(--ink-secondary)]"
                          >
                            <span>{act.text}</span>
                            <span className="shrink-0 text-[10px] tabular-nums text-[var(--ink-muted)]">
                              {formatDate(act.at)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] p-10 text-center text-sm text-[var(--ink-muted)]">
                Select a lead to update its pipeline stage, deal value, or internal notes.
              </div>
            )}
          </div>
        </div>
          </>
        )}
      </main>

      {/* Manual Add Lead Modal */}
      {addOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setAddOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Add manual lead"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-6 text-[var(--ink-primary)] md:p-8"
          >
            <div className="mb-6 flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <h2 className="font-serif text-3xl font-light">Add New Lead</h2>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                aria-label="Close modal"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateManualLead} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="m-name" className="label mb-1 block text-[var(--ink-secondary)]">
                    Contact Name *
                  </label>
                  <input
                    id="m-name"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--border-strong)]"
                  />
                </div>
                <div>
                  <label htmlFor="m-brand" className="label mb-1 block text-[var(--ink-secondary)]">
                    Brand / Cafe *
                  </label>
                  <input
                    id="m-brand"
                    required
                    value={newBrand}
                    onChange={(e) => setNewBrand(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--border-strong)]"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="m-contact" className="label mb-1 block text-[var(--ink-secondary)]">
                    Phone or Email *
                  </label>
                  <input
                    id="m-contact"
                    required
                    value={newContact}
                    onChange={(e) => setNewContact(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--border-strong)]"
                  />
                </div>
                <div>
                  <label htmlFor="m-source" className="label mb-1 block text-[var(--ink-secondary)]">
                    Lead Source
                  </label>
                  <input
                    id="m-source"
                    value={newSource}
                    onChange={(e) => setNewSource(e.target.value)}
                    placeholder="Instagram DM / Referral / Walk-in"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--border-strong)]"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="m-service" className="label mb-1 block text-[var(--ink-secondary)]">
                    Service
                  </label>
                  <select
                    id="m-service"
                    value={newService}
                    onChange={(e) => setNewService(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--border-strong)]"
                  >
                    {SERVICE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="m-vertical" className="label mb-1 block text-[var(--ink-secondary)]">
                    Industry
                  </label>
                  <select
                    id="m-vertical"
                    value={newVertical}
                    onChange={(e) => setNewVertical(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--border-strong)]"
                  >
                    {VERTICAL_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="m-msg" className="label mb-1 block text-[var(--ink-secondary)]">
                  Brief / Notes
                </label>
                <textarea
                  id="m-msg"
                  rows={3}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="w-full resize-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3 text-sm outline-none focus:border-[var(--border-strong)]"
                />
              </div>

              <button
                type="submit"
                disabled={creating}
                className="w-full rounded-full bg-[var(--inv-bg)] py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[var(--inv-ink)] transition-opacity hover:opacity-85 disabled:opacity-55"
              >
                {creating ? 'Saving Lead...' : 'Save Lead to Pipeline'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPanel;

