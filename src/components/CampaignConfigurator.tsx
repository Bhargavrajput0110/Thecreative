import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Check } from 'lucide-react';
import { Magnetic } from './Magnetic';

interface CampaignConfiguratorProps {
  onLockBrief: (summary: string) => void;
}

const VERTICALS = [
  { id: 'Cafe / Restrocafe', mult: 1.0 },
  { id: 'Fashion House', mult: 1.25 },
  { id: 'Luxury Florist', mult: 0.9 },
  { id: 'Lifestyle Brand', mult: 1.1 },
];

const PILLARS = [
  { id: 'Digital Marketing', reels: 12, viewsK: 420, creators: 0, events: 0 },
  { id: 'Influencer Marketing', reels: 6, viewsK: 680, creators: 18, events: 0 },
  { id: 'Event Marketing', reels: 4, viewsK: 540, creators: 10, events: 2 },
];

const TIERS = [
  { label: 'Launch Sprint', factor: 1, tag: '30-Day Ignition' },
  { label: 'Growth Engine', factor: 1.8, tag: 'Monthly Retainer' },
  { label: 'City Takeover', factor: 2.9, tag: 'Full-Scale Dominance' },
];

/**
 * Interactive Monochrome Campaign Scope & Reach Estimator.
 * Lets prospective clients configure their exact campaign live and send
 * the generated brief straight into the Contact Drawer.
 */
export function CampaignConfigurator({ onLockBrief }: CampaignConfiguratorProps) {
  const [verticalIdx, setVerticalIdx] = useState(0);
  const [selectedPillars, setSelectedPillars] = useState<string[]>([
    'Digital Marketing',
    'Influencer Marketing',
  ]);
  const [tierIdx, setTierIdx] = useState(1);

  const togglePillar = (id: string) => {
    setSelectedPillars((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const vertical = VERTICALS[verticalIdx];
  const tier = TIERS[tierIdx];

  const activeItems = PILLARS.filter((p) => selectedPillars.includes(p.id));
  const totalReels = Math.round(
    activeItems.reduce((sum, p) => sum + p.reels, 0) * tier.factor
  );
  const totalCreators = Math.round(
    activeItems.reduce((sum, p) => sum + p.creators, 0) * tier.factor
  );
  const totalEvents = Math.round(
    activeItems.reduce((sum, p) => sum + p.events, 0) * (tierIdx === 0 ? 0.5 : tier.factor * 0.6)
  );
  const projectedViewsM = (
    (activeItems.reduce((sum, p) => sum + p.viewsK, 0) *
      tier.factor *
      vertical.mult) /
    1000
  ).toFixed(1);

  const handleLock = () => {
    const summary = `Vertical: ${vertical.id} | Scope: ${selectedPillars.join(', ')} | Intensity: ${tier.label} (~${projectedViewsM}M est. views, ${totalReels} reels/mo${totalCreators > 0 ? `, ${totalCreators} creators` : ''}${totalEvents > 0 ? `, ${totalEvents} event activations` : ''}).`;
    onLockBrief(summary);
  };

  return (
    <section className="border-t border-[var(--border-subtle)] bg-[var(--bg-primary)] py-20 md:py-28">
      <div className="mx-auto max-w-[1520px] px-6 md:px-12">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left Interactive Controls */}
          <div className="lg:col-span-7">
            <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
              Interactive Scope Builder
            </p>
            <h2 className="font-serif text-4xl font-normal tracking-tight text-[var(--ink-primary)] md:text-6xl">
              Architect your <span className="italic">campaign.</span>
            </h2>

            {/* Step 1: Brand Vertical */}
            <div className="mt-10">
              <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                01 · Choose Your Vertical
              </p>
              <div className="flex flex-wrap gap-2">
                {VERTICALS.map((v, idx) => {
                  const active = idx === verticalIdx;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setVerticalIdx(idx)}
                      className={`rounded-full border px-4 py-2.5 text-xs font-medium transition-all duration-300 ${
                        active
                          ? 'border-[var(--border-strong)] bg-[var(--inv-bg)] text-[var(--inv-ink)]'
                          : 'border-[var(--border-subtle)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      {v.id}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Services Multi-Toggle */}
            <div className="mt-8">
              <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                02 · Activate Disciplines
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                {PILLARS.map((p) => {
                  const active = selectedPillars.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => togglePillar(p.id)}
                      className={`flex items-center justify-between border px-4 py-3.5 text-left text-xs font-medium transition-all duration-300 ${
                        active
                          ? 'border-[var(--border-strong)] bg-[var(--inv-bg)] text-[var(--inv-ink)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <span>{p.id}</span>
                      {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Campaign Intensity Slider */}
            <div className="mt-8">
              <div className="mb-3 flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                <span>03 · Campaign Velocity</span>
                <span className="text-[var(--ink-primary)]">
                  {tier.label} · {tier.tag}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={2}
                step={1}
                value={tierIdx}
                onChange={(e) => setTierIdx(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[var(--border-subtle)] accent-[var(--ink-primary)]"
              />
              <div className="mt-2.5 flex justify-between text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
                {TIERS.map((t, idx) => (
                  <button
                    key={t.label}
                    type="button"
                    onClick={() => setTierIdx(idx)}
                    className={
                      idx === tierIdx
                        ? 'font-semibold text-[var(--ink-primary)]'
                        : 'hover:text-[var(--ink-primary)]'
                    }
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Live Projected Output Card */}
          <div className="lg:col-span-5">
            <div className="border border-[var(--border-strong)] bg-[var(--bg-secondary)] p-7 md:p-9">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4 text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                <span>Live Campaign Projection</span>
                <span>{vertical.id}</span>
              </div>

              <div className="py-7">
                <p className="text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                  Estimated Monthly Reach
                </p>
                <motion.p
                  key={projectedViewsM}
                  initial={{ opacity: 0.4, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28 }}
                  className="mt-1 font-serif text-6xl font-normal tabular-nums tracking-tight text-[var(--ink-primary)] md:text-7xl"
                >
                  {projectedViewsM}M+
                </motion.p>
              </div>

              <div className="grid grid-cols-3 gap-4 border-y border-[var(--border-subtle)] py-5">
                <div>
                  <p className="font-serif text-3xl tabular-nums text-[var(--ink-primary)]">
                    {totalReels}
                  </p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                    Reels / Mo
                  </p>
                </div>
                <div>
                  <p className="font-serif text-3xl tabular-nums text-[var(--ink-primary)]">
                    {totalCreators}
                  </p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                    Creators
                  </p>
                </div>
                <div>
                  <p className="font-serif text-3xl tabular-nums text-[var(--ink-primary)]">
                    {totalEvents}
                  </p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                    Activations
                  </p>
                </div>
              </div>

              <div className="mt-7">
                <Magnetic className="block w-full">
                  <button
                    type="button"
                    onClick={handleLock}
                    data-cursor="LOCK IN"
                    className="group flex w-full items-center justify-center gap-2.5 rounded-full bg-[var(--inv-bg)] py-4 text-xs font-medium uppercase tracking-[0.16em] text-[var(--inv-ink)] transition-opacity hover:opacity-90"
                  >
                    <span>Lock This Brief</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </Magnetic>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

