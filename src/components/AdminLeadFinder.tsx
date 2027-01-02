import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  Check,
  Compass,
  Copy,
  Globe,
  Instagram,
  MapPin,
  Phone,
  Plus,
  Radio,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import type { Lead, LeadAiIntelligence } from '../types/lead';

interface MarketingChannelAudit {
  channel: string;
  status: 'Active' | 'Under-Optimized' | 'Untapped';
  summary: string;
}

interface ChannelScore {
  label: string;
  score: number;
  benchmark: number;
}

interface GrowthPoint {
  month: string;
  current: number;
  projected: number;
}

interface BudgetSlice {
  label: string;
  percent: number;
}

interface ProspectMarketingAudit {
  brief: string;
  estimatedRating: string;
  pastMarketing: MarketingChannelAudit[];
  gaps: string[];
  channelScores: ChannelScore[];
  growthProjection: GrowthPoint[];
  budgetSplit: BudgetSlice[];
}

interface DiscoveredBusiness {
  brand: string;
  address: string;
  contact: string;
  website?: string;
  instagram?: string;
  rating?: string;
  vertical: string;
  services: string[];
  ai?: LeadAiIntelligence;
  audit?: ProspectMarketingAudit;
  alreadyInCrm: boolean;
}

interface AdminLeadFinderProps {
  token: string;
  onLeadsImported: (newLeads: Lead[]) => void;
}

const CITY_PRESETS = [
  'Vadodara, India',
  'Ahmedabad, India',
  'Surat, India',
  'Mumbai, India',
];

const NICHES = [
  'Cafe / Restrocafe',
  'Fashion',
  'Florist',
  'Fragrance',
  'Lifestyle / Other',
];

function safeExternalUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const u = new URL(candidate);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null;
  } catch {
    return null;
  }
}

export function AdminLeadFinder({
  token,
  onLeadsImported,
}: AdminLeadFinderProps) {
  const [city, setCity] = useState('Vadodara, India');
  const [niche, setNiche] = useState('Cafe / Restrocafe');
  const [limit, setLimit] = useState(12);
  const [scanning, setScanning] = useState(false);
  const [importingBrand, setImportingBrand] = useState<string | null>(null);
  const [provider, setProvider] = useState('');
  const [results, setResults] = useState<DiscoveredBusiness[]>([]);
  const [selectedProspect, setSelectedProspect] =
    useState<DiscoveredBusiness | null>(null);
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');
  const [autoScoutActive, setAutoScoutActive] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('tcsh_lead_gen_active');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const initialScanRan = useRef(false);

  const toggleAutoScout = () => {
    setAutoScoutActive((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('tcsh_lead_gen_active', String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const runScout = useCallback(
    async (autoImport: boolean) => {
      setScanning(true);
      setError('');
      setStatusMsg('');

      try {
        const res = await fetch('/api/lead-finder', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ city, niche, limit, autoImport }),
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || 'Lead discovery failed.');
        }

        setProvider(data.provider || 'OpenStreetMap');
        setResults(Array.isArray(data.discovered) ? data.discovered : []);

        if (
          autoImport &&
          Array.isArray(data.imported) &&
          data.imported.length > 0
        ) {
          onLeadsImported(data.imported);
          setStatusMsg(
            `Imported ${data.imported.length} new ${niche} prospect(s) from ${city} into your Lead Pipeline.`
          );
        } else if (autoImport) {
          setStatusMsg(
            'Scan complete — all discovered businesses are already in your pipeline.'
          );
        } else {
          setStatusMsg(
            `Found ${(data.discovered || []).length} active ${niche} prospects in ${city}.`
          );
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Discovery failed.');
      } finally {
        setScanning(false);
      }
    },
    [city, limit, niche, onLeadsImported, token]
  );

  // Automatically scout live prospects as soon as Lead Finder is opened when Active
  useEffect(() => {
    if (!autoScoutActive || initialScanRan.current) return;
    initialScanRan.current = true;
    runScout(false);
  }, [autoScoutActive, runScout]);

  const importSingle = async (item: DiscoveredBusiness) => {
    setImportingBrand(item.brand);
    setError('');
    try {
      const details = [
        item.address ? `Location: ${item.address}` : '',
        item.website ? `Website: ${item.website}` : '',
        item.instagram ? `Instagram: ${item.instagram}` : '',
        item.rating ? `Rating: ${item.rating}` : '',
      ]
        .filter(Boolean)
        .join(' · ');

      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: `${item.brand} Team`,
          brand: item.brand,
          contact: item.contact,
          vertical: item.vertical,
          services: item.services,
          message: `Auto-scouted ${item.vertical} prospect in ${city}. ${details}`,
          source: `Auto Scout (${provider || 'Directory'})`,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Could not import lead.');
      }
      const { lead } = await res.json();
      onLeadsImported([lead]);
      setResults((prev) =>
        prev.map((r) =>
          r.brand === item.brand ? { ...r, alreadyInCrm: true } : r
        )
      );
      setSelectedProspect((prev) =>
        prev && prev.brand === item.brand ? { ...prev, alreadyInCrm: true } : prev
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed.');
    } finally {
      setImportingBrand(null);
    }
  };

  useEffect(() => {
    if (!selectedProspect) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProspect(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedProspect]);

  const copyProspectBrief = (item: DiscoveredBusiness) => {
    const lines = [
      `Prospect: ${item.brand} (${item.vertical})`,
      `Location: ${item.address}`,
      `Contact: ${item.contact}`,
      item.ai
        ? `AI Fit Score: ${item.ai.score}/100 (${item.ai.tier}) · Est. Retainer: ${item.ai.suggestedRetainer}`
        : '',
      item.audit?.brief ? `\nBrief:\n${item.audit.brief}` : '',
      item.audit?.gaps?.length
        ? `\nKey Marketing Opportunities:\n- ${item.audit.gaps.join('\n- ')}`
        : '',
    ]
      .filter(Boolean)
      .join('\n');

    navigator.clipboard
      ?.writeText(lines)
      .then(() => {
        setCopiedBrief(true);
        window.setTimeout(() => setCopiedBrief(false), 1800);
      })
      .catch(() => {});
  };

  return (
    <div className="space-y-6">
      {/* Scout Control Card */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="label text-[var(--ink-muted)]">Autonomous Prospecting</p>
            <h2 className="mt-1 font-serif text-3xl font-light">
              Auto Lead <span className="italic">Finder.</span>
            </h2>
            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[var(--ink-secondary)]">
              Automatically discover real cafes, couture boutiques, florists, and
              lifestyle brands in any city, deduplicate against your CRM, and push
              them directly into your Lead Pipeline.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleAutoScout}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] transition-colors ${
                autoScoutActive
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--ink-muted)]'
              }`}
            >
              <Radio
                className={`h-3 w-3 ${autoScoutActive ? 'animate-pulse' : ''}`}
              />
              Lead Generation: {autoScoutActive ? 'Active' : 'Paused'}
            </button>
            {provider && (
              <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                Source: {provider}
              </span>
            )}
          </div>
        </div>

        {/* City Quick Presets */}
        <div className="mt-5 flex flex-wrap gap-2">
          {CITY_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setCity(preset)}
              className={`rounded-full border px-3 py-1 text-[11px] transition-colors ${
                city === preset
                  ? 'border-[var(--border-strong)] bg-[var(--inv-bg)] text-[var(--inv-ink)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
              }`}
            >
              {preset.replace(', India', '')}
            </button>
          ))}
        </div>

        {/* Inputs */}
        <div className="mt-5 grid gap-4 md:grid-cols-12">
          <div className="md:col-span-5">
            <label htmlFor="scout-city" className="label mb-1.5 block text-[var(--ink-muted)]">
              Target City
            </label>
            <input
              id="scout-city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Vadodara, India"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--border-strong)]"
            />
          </div>

          <div className="md:col-span-4">
            <label htmlFor="scout-niche" className="label mb-1.5 block text-[var(--ink-muted)]">
              Industry Niche
            </label>
            <select
              id="scout-niche"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--border-strong)]"
            >
              {NICHES.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="scout-limit" className="label mb-1.5 block text-[var(--ink-muted)]">
              Max Prospects
            </label>
            <select
              id="scout-limit"
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--border-strong)]"
            >
              <option value={8}>8 prospects</option>
              <option value={12}>12 prospects</option>
              <option value={20}>20 prospects</option>
            </select>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={scanning || !city.trim()}
            onClick={() => runScout(false)}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-primary)] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--ink-primary)] transition-colors hover:bg-[var(--inv-bg)] hover:text-[var(--inv-ink)] disabled:opacity-50"
          >
            <Compass className={`h-3.5 w-3.5 ${scanning ? 'animate-spin' : ''}`} />
            {scanning ? 'Scouting...' : 'Scan Prospects'}
          </button>

          <button
            type="button"
            disabled={scanning || !city.trim()}
            onClick={() => runScout(true)}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--inv-bg)] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--inv-ink)] transition-opacity hover:opacity-85 disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {scanning ? 'Auto-Importing...' : 'Auto-Scout & Import All'}
          </button>
        </div>

        {statusMsg && (
          <p className="mt-4 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            {statusMsg}
          </p>
        )}
        {error && (
          <p role="alert" className="mt-4 text-xs text-red-500">
            {error}
          </p>
        )}
      </div>

      {/* Discovered Prospects Grid */}
      {results.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {results.map((item) => (
            <div
              key={`${item.brand}-${item.address}`}
              role="button"
              tabIndex={0}
              onClick={() => {
                setCopiedBrief(false);
                setSelectedProspect(item);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setCopiedBrief(false);
                  setSelectedProspect(item);
                }
              }}
              className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-5 text-left transition-all hover:border-[var(--border-strong)] hover:bg-[var(--bg-secondary)]/50"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-serif text-2xl font-light leading-tight group-hover:underline">
                    {item.brand}
                  </h3>
                  {item.ai && (
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-medium tabular-nums ${
                        item.ai.tier === 'Hot'
                          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                          : item.ai.tier === 'Warm'
                            ? 'border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-400'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--ink-muted)]'
                      }`}
                    >
                      AI {item.ai.score} · {item.ai.tier}
                    </span>
                  )}
                </div>

                {item.ai && (
                  <p className="mt-1 text-[10px] text-[var(--ink-muted)]">
                    Est. Conv: {item.ai.conversionProbability}% · {item.ai.suggestedRetainer}
                  </p>
                )}

                <p className="mt-2 flex items-start gap-1.5 text-xs text-[var(--ink-secondary)]">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" />
                  <span>{item.address}</span>
                </p>

                <p className="mt-2 break-all text-xs font-medium text-[var(--ink-primary)]">
                  {item.contact}
                </p>

                {safeExternalUrl(item.website) && (
                  <a
                    href={safeExternalUrl(item.website)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="mt-1 inline-block break-all text-[11px] text-[var(--ink-muted)] underline hover:text-[var(--ink-primary)]"
                  >
                    {item.website}
                  </a>
                )}

                <div className="mt-3 inline-flex items-center gap-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--ink-muted)] group-hover:text-[var(--ink-primary)]">
                  <BarChart3 className="h-3 w-3" />
                  Tap for Marketing Audit & Charts
                  <ArrowUpRight className="h-3 w-3" />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3.5">
                <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                  {item.vertical}
                </span>

                {item.alreadyInCrm ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                    <Check className="h-3.5 w-3.5" /> In Pipeline
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={importingBrand === item.brand}
                    onClick={(e) => {
                      e.stopPropagation();
                      importSingle(item);
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-[var(--inv-bg)] px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--inv-ink)] transition-opacity hover:opacity-85 disabled:opacity-50"
                  >
                    <Plus className="h-3 w-3" />
                    {importingBrand === item.brand ? 'Adding...' : 'Import'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Prospect Intelligence & Marketing Charts Slide-Over Drawer */}
      {selectedProspect && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedProspect.brand} Marketing Intelligence`}
          className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
          onClick={() => setSelectedProspect(null)}
        >
          <div
            className="flex h-full w-full max-w-2xl flex-col overflow-y-auto border-l border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--ink-primary)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/95 px-6 py-5 backdrop-blur-md">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="label text-[var(--ink-muted)]">
                    {selectedProspect.vertical}
                  </span>
                  {selectedProspect.ai && (
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium tabular-nums ${
                        selectedProspect.ai.tier === 'Hot'
                          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                          : selectedProspect.ai.tier === 'Warm'
                            ? 'border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-400'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--ink-muted)]'
                      }`}
                    >
                      AI {selectedProspect.ai.score}/100 · {selectedProspect.ai.tier}
                    </span>
                  )}
                </div>
                <h2 className="mt-1 font-serif text-3xl font-light leading-tight">
                  {selectedProspect.brand}
                </h2>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" />
                  {selectedProspect.address}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProspect(null)}
                aria-label="Close prospect details"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="space-y-6 p-6">
              {/* Quick Contact & KPI Strip */}
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3.5">
                  <p className="label text-[var(--ink-muted)]">Conv. Odds</p>
                  <p className="mt-1 font-serif text-2xl font-light tabular-nums">
                    {selectedProspect.ai?.conversionProbability ?? 68}%
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3.5">
                  <p className="label text-[var(--ink-muted)]">Est. Retainer</p>
                  <p className="mt-1 text-sm font-medium">
                    {selectedProspect.ai?.suggestedRetainer ?? '₹45k–₹75k/mo'}
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3.5">
                  <p className="label text-[var(--ink-muted)]">Local Rating</p>
                  <p className="mt-1 text-sm font-medium">
                    {selectedProspect.rating ||
                      selectedProspect.audit?.estimatedRating ||
                      '4.5★'}
                  </p>
                </div>
              </div>

              {/* Direct Contact Pills */}
              <div className="flex flex-wrap gap-2">
                {selectedProspect.contact && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-1.5 text-xs">
                    <Phone className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
                    {selectedProspect.contact}
                  </span>
                )}
                {selectedProspect.instagram && (
                  <a
                    href={`https://instagram.com/${selectedProspect.instagram.replace(/^@/, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-1.5 text-xs hover:border-[var(--border-strong)]"
                  >
                    <Instagram className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
                    {selectedProspect.instagram}
                  </a>
                )}
                {safeExternalUrl(selectedProspect.website) && (
                  <a
                    href={safeExternalUrl(selectedProspect.website)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-1.5 text-xs hover:border-[var(--border-strong)]"
                  >
                    <Globe className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
                    Website
                  </a>
                )}
              </div>

              {/* Client Brief Info */}
              {selectedProspect.audit && (
                <>
                  <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5">
                    <p className="label text-[var(--ink-muted)]">
                      Client Brief & Positioning
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--ink-primary)]">
                      {selectedProspect.audit.brief}
                    </p>
                    {selectedProspect.audit.gaps.length > 0 && (
                      <div className="mt-4 space-y-1.5 border-t border-[var(--border-subtle)] pt-3.5">
                        <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                          Top Pitch Angles Detected
                        </p>
                        {selectedProspect.audit.gaps.map((gap) => (
                          <p
                            key={gap}
                            className="text-xs leading-relaxed text-[var(--ink-secondary)]"
                          >
                            • {gap}
                          </p>
                        ))}
                      </div>
                    )}
                  </section>

                  {/* Past Marketing Done & Digital Footprint */}
                  <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-5">
                    <p className="label text-[var(--ink-muted)]">
                      Past Marketing Done & Digital Footprint
                    </p>
                    <div className="mt-3 space-y-3">
                      {selectedProspect.audit.pastMarketing.map((ch) => (
                        <div
                          key={ch.channel}
                          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 p-3.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-medium text-[var(--ink-primary)]">
                              {ch.channel}
                            </p>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                                ch.status === 'Active'
                                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                                  : ch.status === 'Under-Optimized'
                                    ? 'border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-400'
                                    : 'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400'
                              }`}
                            >
                              {ch.status}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                            {ch.summary}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Chart 1: Digital Marketing Health vs Industry Benchmark */}
                  <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="label text-[var(--ink-muted)]">
                          Marketing Chart 01
                        </p>
                        <h3 className="mt-0.5 font-serif text-xl font-light">
                          Channel Health vs. Industry Benchmark
                        </h3>
                      </div>
                      <BarChart3 className="h-4 w-4 text-[var(--ink-muted)]" />
                    </div>

                    <div className="mt-4 space-y-3.5">
                      {selectedProspect.audit.channelScores.map((row) => (
                        <div key={row.label}>
                          <div className="mb-1 flex items-center justify-between text-xs">
                            <span className="text-[var(--ink-primary)]">
                              {row.label}
                            </span>
                            <span className="tabular-nums text-[var(--ink-secondary)]">
                              <strong className="text-[var(--ink-primary)]">
                                {row.score}
                              </strong>{' '}
                              / {row.benchmark} target
                            </span>
                          </div>
                          <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                            {/* Benchmark marker */}
                            <div
                              className="absolute top-0 bottom-0 z-10 w-0.5 bg-[var(--ink-muted)]/60"
                              style={{ left: `${row.benchmark}%` }}
                              title={`Industry benchmark: ${row.benchmark}`}
                            />
                            <div
                              className="h-full rounded-full bg-[var(--inv-bg)] transition-all"
                              style={{ width: `${row.score}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="mt-3 text-[10px] text-[var(--ink-muted)]">
                      Solid bar = current observed score · Vertical tick = top-quartile {selectedProspect.vertical} benchmark
                    </p>
                  </section>

                  {/* Chart 2: 6-Month Projected Reach Growth (SVG Area/Line Chart) */}
                  <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="label text-[var(--ink-muted)]">
                          Marketing Chart 02
                        </p>
                        <h3 className="mt-0.5 font-serif text-xl font-light">
                          6-Month Monthly Reach Projection (k)
                        </h3>
                      </div>
                      <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    </div>

                    {(() => {
                      const pts = selectedProspect.audit!.growthProjection;
                      const maxVal = Math.max(
                        ...pts.map((p) => p.projected),
                        10
                      );
                      const W = 520;
                      const H = 160;
                      const padX = 28;
                      const padY = 18;
                      const xOf = (i: number) =>
                        padX + (i / (pts.length - 1)) * (W - padX * 2);
                      const yOf = (v: number) =>
                        H - padY - (v / maxVal) * (H - padY * 2);

                      const projPath = pts
                        .map(
                          (p, i) =>
                            `${i === 0 ? 'M' : 'L'} ${xOf(i).toFixed(1)} ${yOf(p.projected).toFixed(1)}`
                        )
                        .join(' ');
                      const currPath = pts
                        .map(
                          (p, i) =>
                            `${i === 0 ? 'M' : 'L'} ${xOf(i).toFixed(1)} ${yOf(p.current).toFixed(1)}`
                        )
                        .join(' ');
                      const areaPath = `${projPath} L ${xOf(pts.length - 1).toFixed(1)} ${(H - padY).toFixed(1)} L ${xOf(0).toFixed(1)} ${(H - padY).toFixed(1)} Z`;

                      return (
                        <div className="mt-4">
                          <svg
                            viewBox={`0 0 ${W} ${H + 22}`}
                            className="h-44 w-full overflow-visible"
                            role="img"
                            aria-label="6-month projected reach growth chart"
                          >
                            {[0.25, 0.5, 0.75, 1].map((f) => {
                              const y = yOf(maxVal * f);
                              return (
                                <line
                                  key={f}
                                  x1={padX}
                                  y1={y}
                                  x2={W - padX}
                                  y2={y}
                                  stroke="currentColor"
                                  strokeOpacity="0.1"
                                  strokeDasharray="3 3"
                                />
                              );
                            })}
                            <path
                              d={areaPath}
                              fill="rgb(16 185 129)"
                              fillOpacity="0.12"
                            />
                            <path
                              d={currPath}
                              fill="none"
                              stroke="currentColor"
                              strokeOpacity="0.45"
                              strokeWidth="2"
                              strokeDasharray="5 4"
                            />
                            <path
                              d={projPath}
                              fill="none"
                              stroke="rgb(16 185 129)"
                              strokeWidth="2.5"
                            />
                            {pts.map((p, i) => (
                              <g key={p.month}>
                                <circle
                                  cx={xOf(i)}
                                  cy={yOf(p.projected)}
                                  r="3.5"
                                  fill="rgb(16 185 129)"
                                />
                                <text
                                  x={xOf(i)}
                                  y={yOf(p.projected) - 8}
                                  textAnchor="middle"
                                  fontSize="10"
                                  fill="currentColor"
                                >
                                  {p.projected}k
                                </text>
                                <text
                                  x={xOf(i)}
                                  y={H + 10}
                                  textAnchor="middle"
                                  fontSize="10"
                                  fill="currentColor"
                                  fillOpacity="0.6"
                                >
                                  {p.month}
                                </text>
                              </g>
                            ))}
                          </svg>
                          <div className="mt-2 flex flex-wrap items-center gap-4 text-[11px] text-[var(--ink-secondary)]">
                            <span className="inline-flex items-center gap-1.5">
                              <span className="h-2 w-4 rounded-full bg-emerald-500" />
                              With The Creative Social House
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <span className="h-0.5 w-4 border-t-2 border-dashed border-[var(--ink-muted)]" />
                              Current Organic Baseline
                            </span>
                          </div>
                        </div>
                      );
                    })()}
                  </section>

                  {/* Chart 3: Recommended Retainer Mix */}
                  <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5">
                    <p className="label text-[var(--ink-muted)]">
                      Marketing Chart 03
                    </p>
                    <h3 className="mt-0.5 font-serif text-xl font-light">
                      Recommended Retainer Allocation
                    </h3>
                    <div className="mt-4 flex h-3.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                      {selectedProspect.audit.budgetSplit.map((slice, idx) => {
                        const colors = [
                          'bg-[var(--inv-bg)]',
                          'bg-emerald-500',
                          'bg-amber-500',
                          'bg-blue-500',
                        ];
                        return (
                          <div
                            key={slice.label}
                            className={colors[idx % colors.length]}
                            style={{ width: `${slice.percent}%` }}
                            title={`${slice.label}: ${slice.percent}%`}
                          />
                        );
                      })}
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
                      {selectedProspect.audit.budgetSplit.map((slice, idx) => {
                        const dots = [
                          'bg-[var(--inv-bg)]',
                          'bg-emerald-500',
                          'bg-amber-500',
                          'bg-blue-500',
                        ];
                        return (
                          <div
                            key={slice.label}
                            className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2"
                          >
                            <span className="inline-flex items-center gap-2 text-[var(--ink-secondary)]">
                              <span
                                className={`h-2 w-2 rounded-full ${dots[idx % dots.length]}`}
                              />
                              {slice.label}
                            </span>
                            <span className="font-medium tabular-nums">
                              {slice.percent}%
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                </>
              )}
            </div>

            {/* Sticky Drawer Footer Actions */}
            <div className="sticky bottom-0 mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-primary)]/95 px-6 py-4 backdrop-blur-md">
              <button
                type="button"
                onClick={() => copyProspectBrief(selectedProspect)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-secondary)]"
              >
                {copiedBrief ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    Copied Brief
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy Pitch Brief
                  </>
                )}
              </button>

              {selectedProspect.alreadyInCrm ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  <Check className="h-3.5 w-3.5" /> Already in Lead Pipeline
                </span>
              ) : (
                <button
                  type="button"
                  disabled={importingBrand === selectedProspect.brand}
                  onClick={() => importSingle(selectedProspect)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--inv-bg)] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--inv-ink)] transition-opacity hover:opacity-85 disabled:opacity-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {importingBrand === selectedProspect.brand
                    ? 'Importing...'
                    : 'Import to Lead Pipeline'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

