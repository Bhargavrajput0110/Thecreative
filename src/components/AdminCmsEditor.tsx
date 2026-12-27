import { useState } from 'react';
import {
  Check,
  Film,
  Image as ImageIcon,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  CATEGORIES,
  type ClientCategory,
  type ClientWork,
  type MediaAsset,
  type ServicePillar,
} from '../data/clients';
import { resolveR2Asset } from '../lib/r2';
import { DEFAULT_CMS_CONFIG, useCms } from '../context/CmsContext';
import type { CmsSiteConfig } from '../types/cms';

interface AdminCmsEditorProps {
  token: string;
}

const CLIENT_CATEGORIES = CATEGORIES.filter((c) => c !== 'All') as ClientCategory[];
const SERVICE_PILLARS: ServicePillar[] = [
  'Digital Marketing',
  'Influencer Marketing',
  'Event Marketing',
];

export function AdminCmsEditor({ token }: AdminCmsEditorProps) {
  const { cms, setCms } = useCms();
  const [draft, setDraft] = useState<CmsSiteConfig>(cms);
  const [subTab, setSubTab] = useState<'clients' | 'sections'>('clients');
  const [selectedSlug, setSelectedSlug] = useState<string>(
    cms.clients[0]?.slug || ''
  );

  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [error, setError] = useState('');

  const selectedClient =
    draft.clients.find((c) => c.slug === selectedSlug) || draft.clients[0];

  const uploadMediaFile = async (
    file: File,
    folder: string,
    fieldId: string
  ): Promise<string | null> => {
    setUploadingField(fieldId);
    setError('');
    try {
      // Direct server upload for files <= 4.2MB (works out-of-the-box with zero R2 CORS)
      if (file.size <= 4.2 * 1024 * 1024) {
        const res = await fetch('/api/upload-media', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'x-folder': folder,
            'x-file-name': file.name,
            'x-content-type': file.type || 'application/octet-stream',
          },
          body: file,
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.r2Key) {
          throw new Error(data.error || 'Upload failed.');
        }
        return data.r2Key;
      }

      // Larger files (>4.2MB): use presigned R2 URL
      const presignRes = await fetch(
        `/api/upload-media?folder=${encodeURIComponent(folder)}&name=${encodeURIComponent(
          file.name
        )}&type=${encodeURIComponent(file.type || 'application/octet-stream')}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const presignData = await presignRes.json().catch(() => ({}));
      if (!presignRes.ok || !presignData.uploadUrl) {
        throw new Error(presignData.error || 'Could not initialize large upload.');
      }

      const putRes = await fetch(presignData.uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type || 'application/octet-stream' },
        body: file,
      });
      if (!putRes.ok) {
        throw new Error(
          'Large video upload (>4MB) requires R2 bucket CORS, or compress video under 4MB.'
        );
      }
      return presignData.r2Key;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Upload failed. For videos over 4MB, compress under 4MB or enable R2 CORS.'
      );
      return null;
    } finally {
      setUploadingField(null);
    }
  };

  const updateSelectedClient = (patch: Partial<ClientWork>) => {
    if (!selectedClient) return;
    setDraft((prev) => ({
      ...prev,
      clients: prev.clients.map((c) =>
        c.slug === selectedClient.slug ? { ...c, ...patch } : c
      ),
    }));
  };

  const addNewClient = () => {
    const num = String(draft.clients.length + 1).padStart(2, '0');
    const slug = `client-${Date.now().toString(36)}`;
    const newClient: ClientWork = {
      slug,
      index: num,
      hasRealMedia: true,
      hasRealLogo: false,
      name: 'New Client',
      category: 'Cafes & Restrocafes',
      year: String(new Date().getFullYear()),
      location: 'Vadodara, India',
      services: ['Digital Marketing'],
      logoR2Key: '',
      logoSubtitle: 'BRAND',
      headline: 'Editorial campaign direction and motion storytelling.',
      summary: 'Full-service creative direction, content production, and social growth.',
      metrics: [],
      cover: {
        id: `${slug}-cover`,
        type: 'photo',
        r2Key: '',
        fallbackUrl: '',
        aspect: 'landscape',
        caption: 'Campaign Cover',
      },
      gallery: [],
    };
    setDraft((prev) => ({ ...prev, clients: [...prev.clients, newClient] }));
    setSelectedSlug(slug);
  };

  const removeSelectedClient = () => {
    if (!selectedClient || draft.clients.length <= 1) return;
    const remaining = draft.clients.filter((c) => c.slug !== selectedClient.slug);
    setDraft((prev) => ({ ...prev, clients: remaining }));
    setSelectedSlug(remaining[0]?.slug || '');
  };

  const handlePublish = async () => {
    setSaving(true);
    setError('');
    setSavedMsg('');
    try {
      const res = await fetch('/api/cms', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(draft),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Could not publish CMS changes.');
      }
      setCms(data.config || draft);
      setSavedMsg('Published live to website! Refresh homepage to view changes.');
      window.setTimeout(() => setSavedMsg(''), 4000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    setSaving(true);
    setError('');
    try {
      await fetch('/api/cms', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setDraft(DEFAULT_CMS_CONFIG);
      setCms(DEFAULT_CMS_CONFIG);
      setSelectedSlug(DEFAULT_CMS_CONFIG.clients[0]?.slug || '');
      setSavedMsg('Reset website content to default template.');
      window.setTimeout(() => setSavedMsg(''), 3500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reset failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* CMS Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab('clients')}
            className={`rounded-full px-4 py-2 text-xs font-medium transition-colors ${
              subTab === 'clients'
                ? 'bg-[var(--inv-bg)] text-[var(--inv-ink)]'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--ink-secondary)]'
            }`}
          >
            Clients, Logos &amp; Media ({draft.clients.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('sections')}
            className={`rounded-full px-4 py-2 text-xs font-medium transition-colors ${
              subTab === 'sections'
                ? 'bg-[var(--inv-bg)] text-[var(--inv-ink)]'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--ink-secondary)]'
            }`}
          >
            Hero &amp; About Us Media
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={saving}
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] px-4 py-2 text-[11px] uppercase tracking-[0.12em] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handlePublish}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--inv-bg)] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--inv-ink)] transition-opacity hover:opacity-85 disabled:opacity-50"
          >
            {savedMsg ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
            {saving ? 'Publishing...' : 'Publish Live Changes'}
          </button>
        </div>
      </div>

      {savedMsg && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-700 dark:text-emerald-400">
          {savedMsg}
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-500"
        >
          {error}
        </div>
      )}

      {/* SUB-TAB 1: CLIENTS, PHOTOS, VIDEOS & LOGOS */}
      {subTab === 'clients' && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Client Sidebar */}
          <div className="space-y-2 lg:col-span-4">
            <button
              type="button"
              onClick={addNewClient}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-strong)] py-3 text-xs font-medium uppercase tracking-[0.14em] text-[var(--ink-primary)] hover:bg-[var(--bg-secondary)]"
            >
              <Plus className="h-4 w-4" /> Add New Client
            </button>

            <div className="space-y-2">
              {draft.clients.map((c) => {
                const active = c.slug === selectedClient?.slug;
                return (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => setSelectedSlug(c.slug)}
                    className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left transition-colors ${
                      active
                        ? 'border-[var(--border-strong)] bg-[var(--inv-bg)] text-[var(--inv-ink)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-primary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div>
                      <p className="font-serif text-xl font-light leading-tight">
                        {c.name}
                      </p>
                      <p className={`mt-0.5 text-[10px] uppercase tracking-[0.12em] ${active ? 'opacity-75' : 'text-[var(--ink-muted)]'}`}>
                        {c.category} · {c.gallery.length} media
                      </p>
                    </div>
                    <span className="text-[10px] tabular-nums opacity-65">
                      {c.index}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Client Editor */}
          {selectedClient && (
            <div className="space-y-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                <div>
                  <p className="label text-[var(--ink-muted)]">Editing Client</p>
                  <h3 className="mt-1 font-serif text-3xl font-light">
                    {selectedClient.name}
                  </h3>
                </div>
                {draft.clients.length > 1 && (
                  <button
                    type="button"
                    onClick={removeSelectedClient}
                    className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-muted)] hover:text-red-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove Client
                  </button>
                )}
              </div>

              {/* Basic Fields */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label mb-1 block text-[var(--ink-muted)]">
                    Client Name
                  </label>
                  <input
                    value={selectedClient.name}
                    onChange={(e) => updateSelectedClient({ name: e.target.value })}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--border-strong)]"
                  />
                </div>
                <div>
                  <label className="label mb-1 block text-[var(--ink-muted)]">
                    Category
                  </label>
                  <select
                    value={selectedClient.category}
                    onChange={(e) =>
                      updateSelectedClient({
                        category: e.target.value as ClientCategory,
                      })
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--border-strong)]"
                  >
                    {CLIENT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Visibility Toggles & Services */}
              <div className="flex flex-wrap items-center gap-5">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={Boolean(selectedClient.hasRealMedia)}
                    onChange={(e) =>
                      updateSelectedClient({ hasRealMedia: e.target.checked })
                    }
                  />
                  Show in Selected Work Showcase
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={Boolean(selectedClient.hasRealLogo)}
                    onChange={(e) =>
                      updateSelectedClient({ hasRealLogo: e.target.checked })
                    }
                  />
                  Show in Client Logo Roster
                </label>
              </div>

              <div>
                <p className="label mb-2 text-[var(--ink-muted)]">Services</p>
                <div className="flex flex-wrap gap-2">
                  {SERVICE_PILLARS.map((svc) => {
                    const active = selectedClient.services.includes(svc);
                    return (
                      <button
                        key={svc}
                        type="button"
                        onClick={() => {
                          const next = active
                            ? selectedClient.services.filter((s) => s !== svc)
                            : [...selectedClient.services, svc];
                          if (next.length > 0) updateSelectedClient({ services: next });
                        }}
                        className={`rounded-full border px-3 py-1 text-xs ${
                          active
                            ? 'border-[var(--border-strong)] bg-[var(--inv-bg)] text-[var(--inv-ink)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--ink-secondary)]'
                        }`}
                      >
                        {svc}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="label mb-1 block text-[var(--ink-muted)]">
                  Campaign Headline
                </label>
                <input
                  value={selectedClient.headline}
                  onChange={(e) => updateSelectedClient({ headline: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--border-strong)]"
                />
              </div>

              <div>
                <label className="label mb-1 block text-[var(--ink-muted)]">
                  Campaign Summary
                </label>
                <textarea
                  rows={3}
                  value={selectedClient.summary}
                  onChange={(e) => updateSelectedClient({ summary: e.target.value })}
                  className="w-full resize-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 text-sm outline-none focus:border-[var(--border-strong)]"
                />
              </div>

              {/* Cover Photo + Logo Uploaders */}
              <div className="grid gap-4 sm:grid-cols-2">
                {/* Cover Photo */}
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4">
                  <p className="label mb-2 text-[var(--ink-muted)]">Cover Image</p>
                  <div className="aspect-[16/10] overflow-hidden rounded-lg bg-[#0E0E0E]">
                    {selectedClient.cover.r2Key ? (
                      <img
                        src={resolveR2Asset(
                          selectedClient.cover.r2Key,
                          selectedClient.cover.fallbackUrl
                        )}
                        alt={selectedClient.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-white/50">
                        No cover uploaded
                      </div>
                    )}
                  </div>
                  <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--border-strong)] px-3.5 py-1.5 text-[11px] font-medium hover:bg-[var(--inv-bg)] hover:text-[var(--inv-ink)]">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingField === 'cover' ? 'Uploading...' : 'Replace Cover Photo'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const key = await uploadMediaFile(
                          file,
                          selectedClient.slug,
                          'cover'
                        );
                        if (key) {
                          updateSelectedClient({
                            hasRealMedia: true,
                            cover: { ...selectedClient.cover, r2Key: key },
                          });
                        }
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>

                {/* Client Logo */}
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4">
                  <p className="label mb-2 text-[var(--ink-muted)]">Client Logo</p>
                  <div className="flex aspect-[16/10] items-center justify-center overflow-hidden rounded-lg bg-[#FAF9F6] p-4">
                    {selectedClient.logoR2Key ? (
                      <img
                        src={resolveR2Asset(selectedClient.logoR2Key)}
                        alt={`${selectedClient.name} logo`}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <span className="text-xs text-[#66635C]">No logo uploaded</span>
                    )}
                  </div>
                  <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--border-strong)] px-3.5 py-1.5 text-[11px] font-medium hover:bg-[var(--inv-bg)] hover:text-[var(--inv-ink)]">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingField === 'logo' ? 'Uploading...' : 'Upload / Replace Logo'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const key = await uploadMediaFile(
                          file,
                          selectedClient.slug,
                          'logo'
                        );
                        if (key) {
                          updateSelectedClient({
                            hasRealLogo: true,
                            logoR2Key: key,
                          });
                        }
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* Gallery Photos & Motion Videos */}
              <div className="border-t border-[var(--border-subtle)] pt-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="label text-[var(--ink-muted)]">
                      Gallery Photos &amp; Motion Videos ({selectedClient.gallery.length})
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--inv-bg)] px-3.5 py-1.5 text-[11px] font-medium text-[var(--inv-ink)]">
                      <ImageIcon className="h-3.5 w-3.5" />
                      {uploadingField === 'gallery-photo' ? 'Uploading...' : '+ Upload Photo'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const key = await uploadMediaFile(
                            file,
                            selectedClient.slug,
                            'gallery-photo'
                          );
                          if (key) {
                            const item: MediaAsset = {
                              id: `${selectedClient.slug}-${Date.now()}`,
                              type: 'photo',
                              r2Key: key,
                              fallbackUrl: '',
                              aspect: 'portrait',
                              caption: `${selectedClient.name} — Editorial Still`,
                            };
                            updateSelectedClient({
                              hasRealMedia: true,
                              gallery: [...selectedClient.gallery, item],
                            });
                          }
                          e.target.value = '';
                        }}
                      />
                    </label>

                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-strong)] px-3.5 py-1.5 text-[11px] font-medium hover:bg-[var(--inv-bg)] hover:text-[var(--inv-ink)]">
                      <Film className="h-3.5 w-3.5" />
                      {uploadingField === 'gallery-video' ? 'Uploading...' : '+ Upload Video (MP4)'}
                      <input
                        type="file"
                        accept="video/mp4,video/webm"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const key = await uploadMediaFile(
                            file,
                            selectedClient.slug,
                            'gallery-video'
                          );
                          if (key) {
                            const item: MediaAsset = {
                              id: `${selectedClient.slug}-vid-${Date.now()}`,
                              type: 'video',
                              r2Key: key,
                              fallbackUrl: '',
                              aspect: 'portrait',
                              caption: `${selectedClient.name} — Motion Film`,
                            };
                            updateSelectedClient({
                              hasRealMedia: true,
                              gallery: [item, ...selectedClient.gallery],
                            });
                          }
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {selectedClient.gallery.map((asset) => (
                    <div
                      key={asset.id}
                      className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]"
                    >
                      <div className="relative aspect-[4/3] bg-[#0E0E0E]">
                        {asset.type === 'video' ? (
                          <video
                            src={resolveR2Asset(asset.r2Key)}
                            muted
                            playsInline
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <img
                            src={resolveR2Asset(asset.r2Key, asset.fallbackUrl)}
                            alt={asset.caption}
                            className="h-full w-full object-cover"
                          />
                        )}
                        <span className="absolute top-2 left-2 rounded-full bg-black/75 px-2 py-0.5 text-[9px] uppercase tracking-wider text-white">
                          {asset.type}
                        </span>
                        <button
                          type="button"
                          aria-label="Remove media"
                          onClick={() =>
                            updateSelectedClient({
                              gallery: selectedClient.gallery.filter(
                                (g) => g.id !== asset.id
                              ),
                            })
                          }
                          className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/75 text-white hover:bg-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <input
                        value={asset.caption}
                        onChange={(e) =>
                          updateSelectedClient({
                            gallery: selectedClient.gallery.map((g) =>
                              g.id === asset.id
                                ? { ...g, caption: e.target.value }
                                : g
                            ),
                          })
                        }
                        className="w-full bg-transparent px-2.5 py-2 text-[11px] text-[var(--ink-secondary)] outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: HERO & ABOUT US SECTIONS */}
      {subTab === 'sections' && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Hero Config */}
          <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6">
            <h3 className="font-serif text-3xl font-light">Hero Section</h3>

            <div>
              <label className="label mb-1 block text-[var(--ink-muted)]">
                Main Title
              </label>
              <input
                value={draft.hero.title}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    hero: { ...p.hero, title: e.target.value },
                  }))
                }
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--border-strong)]"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label mb-1 block text-[var(--ink-muted)]">
                  Location
                </label>
                <input
                  value={draft.hero.location}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      hero: { ...p.hero, location: e.target.value },
                    }))
                  }
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--border-strong)]"
                />
              </div>
              <div>
                <label className="label mb-1 block text-[var(--ink-muted)]">
                  Scroll Overlay Title
                </label>
                <input
                  value={draft.hero.overlayTitle}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      hero: { ...p.hero, overlayTitle: e.target.value },
                    }))
                  }
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--border-strong)]"
                />
              </div>
            </div>

            <div>
              <label className="label mb-1 block text-[var(--ink-muted)]">
                Disciplines Line
              </label>
              <input
                value={draft.hero.disciplinesLine}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    hero: { ...p.hero, disciplinesLine: e.target.value },
                  }))
                }
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--border-strong)]"
              />
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4">
              <p className="label text-[var(--ink-muted)]">Main Showreel Video (MP4)</p>
              <p className="mt-1 truncate text-xs text-[var(--ink-secondary)]">
                Current: {draft.hero.showreelR2Key}
              </p>
              <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--border-strong)] px-3.5 py-1.5 text-[11px] font-medium hover:bg-[var(--inv-bg)] hover:text-[var(--inv-ink)]">
                <Film className="h-3.5 w-3.5" />
                {uploadingField === 'showreel' ? 'Uploading...' : 'Replace Showreel MP4'}
                <input
                  type="file"
                  accept="video/mp4,video/webm"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const key = await uploadMediaFile(file, 'showreel', 'showreel');
                    if (key) {
                      setDraft((p) => ({
                        ...p,
                        hero: { ...p.hero, showreelR2Key: key },
                      }));
                    }
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
          </div>

          {/* About Us Config */}
          <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6">
            <h3 className="font-serif text-3xl font-light">About Us Section</h3>

            <div>
              <label className="label mb-1 block text-[var(--ink-muted)]">
                Headline
              </label>
              <input
                value={draft.about.headline}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    about: { ...p.about, headline: e.target.value },
                  }))
                }
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--border-strong)]"
              />
            </div>

            <div>
              <label className="label mb-1 block text-[var(--ink-muted)]">
                Studio Story
              </label>
              <textarea
                rows={4}
                value={draft.about.description}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    about: { ...p.about, description: e.target.value },
                  }))
                }
                className="w-full resize-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 text-sm outline-none focus:border-[var(--border-strong)]"
              />
            </div>

            <div>
              <p className="label mb-2 text-[var(--ink-muted)]">
                About Studio Photos (3 Slots)
              </p>
              <div className="grid grid-cols-3 gap-3">
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-2"
                  >
                    <div className="aspect-[3/4] overflow-hidden rounded-lg bg-[#0E0E0E]">
                      <img
                        src={resolveR2Asset(draft.about.photos[idx])}
                        alt={draft.about.photoCaptions[idx]}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                    <label className="mt-2 flex cursor-pointer items-center justify-center gap-1 rounded-full border border-[var(--border-subtle)] py-1 text-[10px] hover:border-[var(--border-strong)]">
                      <Upload className="h-3 w-3" />
                      {uploadingField === `about-${idx}` ? '...' : `Slot 0${idx + 1}`}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const key = await uploadMediaFile(
                            file,
                            'about',
                            `about-${idx}`
                          );
                          if (key) {
                            setDraft((p) => {
                              const nextPhotos = [...p.about.photos] as [
                                string,
                                string,
                                string,
                              ];
                              nextPhotos[idx] = key;
                              return {
                                ...p,
                                about: { ...p.about, photos: nextPhotos },
                              };
                            });
                          }
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
