import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Compass, MapPin, Plus, Radio, Sparkles } from 'lucide-react';
import type { Lead, LeadAiIntelligence } from '../types/lead';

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
        headers: { 'Content-Type': 'application/json' },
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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed.');
    } finally {
      setImportingBrand(null);
    }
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
              className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-serif text-2xl font-light leading-tight">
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

                {item.website && (
                  <a
                    href={
                      item.website.startsWith('http')
                        ? item.website
                        : `https://${item.website}`
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-block break-all text-[11px] text-[var(--ink-muted)] underline hover:text-[var(--ink-primary)]"
                  >
                    {item.website}
                  </a>
                )}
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
                    onClick={() => importSingle(item)}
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
    </div>
  );
}

