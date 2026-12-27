import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Copy, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useDialogFocus } from '../hooks/useDialogFocus';

interface ContactDrawerProps {
  open: boolean;
  initialNote?: string;
  initialService?: string;
  onClose: () => void;
}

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
  'Lifestyle / Other',
];

export function ContactDrawer({
  open,
  initialNote = '',
  initialService,
  onClose,
}: ContactDrawerProps) {
  const [selectedServices, setSelectedServices] = useState<string[]>([
    'Digital Marketing',
  ]);
  const [vertical, setVertical] = useState('Cafe / Restrocafe');
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState(initialNote);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [copied, setCopied] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);

  useDialogFocus(open, drawerRef);

  const handleResetAndClose = useCallback(() => {
    setSubmitted(false);
    setSubmitting(false);
    setSubmitError('');
    setCopied(false);
    setName('');
    setBrand('');
    setEmail('');
    setMessage('');
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    setMessage(initialNote);
    if (initialService && SERVICE_OPTIONS.includes(initialService)) {
      setSelectedServices([initialService]);
    }
  }, [open, initialNote, initialService]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (submitted) handleResetAndClose();
        else onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, submitted, handleResetAndClose]);

  const toggleService = (service: string) => {
    setSelectedServices((prev) => {
      if (prev.includes(service)) {
        return prev.length === 1 ? prev : prev.filter((item) => item !== service);
      }
      return [...prev, service];
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setSubmitError('');

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          brand,
          contact: email,
          vertical,
          services: selectedServices,
          message,
          source: initialService ? `Service: ${initialService}` : 'Website Brief',
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Could not submit brief. Please try again.');
      }

      setSubmitted(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Network error. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyBrief = () => {
    const summary = [
      `Name: ${name}`,
      `Brand: ${brand}`,
      `Contact: ${email}`,
      `Industry: ${vertical}`,
      `Services: ${selectedServices.join(', ')}`,
      message ? `Goals: ${message}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    navigator.clipboard?.writeText(summary).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }).catch(() => {});
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[98] flex justify-end bg-black/55 backdrop-blur-sm"
          onClick={submitted ? handleResetAndClose : onClose}
        >
          <motion.aside
            ref={drawerRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Start a project brief"
            data-lenis-prevent
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-xl flex-col justify-between overflow-y-auto bg-[var(--bg-primary)] p-6 text-[var(--ink-primary)] md:p-10"
          >
            <div>
              <div className="mb-8 flex items-center justify-between border-b border-[var(--border-subtle)] pb-5">
                <BrandLogo variant="auto" size="sm" />
                <button
                  type="button"
                  onClick={submitted ? handleResetAndClose : onClose}
                  aria-label="Close contact drawer"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--inv-bg)] hover:text-[var(--inv-ink)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {submitted ? (
                <div className="py-16 text-center">
                  <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--inv-bg)] text-[var(--inv-ink)]">
                    <Check className="h-6 w-6" />
                  </div>
                  <h3 className="font-serif text-4xl text-[var(--ink-primary)]">
                    Brief Received.
                  </h3>
                  <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Thank you, {name || 'partner'}. Our creative directors in
                    Vadodara will reach out within 24 hours with a tailored
                    campaign direction for {brand || 'your brand'}.
                  </p>
                  <div className="mx-auto mt-6 max-w-sm rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4 text-left text-xs text-[var(--ink-secondary)]">
                    <p className="label text-[var(--ink-muted)]">Brief Summary</p>
                    <p className="mt-2 text-[var(--ink-primary)]">
                      {selectedServices.join(' · ')}
                    </p>
                    <p className="mt-1">{vertical}</p>
                  </div>
                  <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleCopyBrief}
                      className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-secondary)]"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      {copied ? 'Copied' : 'Copy Brief'}
                    </button>
                    <button
                      type="button"
                      onClick={handleResetAndClose}
                      className="rounded-full bg-[var(--inv-bg)] px-7 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[var(--inv-ink)] transition-opacity hover:opacity-85"
                    >
                      Back to Showcase
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                      Start a Project
                    </p>
                    <h3 className="mt-1 font-serif text-4xl font-normal text-[var(--ink-primary)]">
                      Let&apos;s make your brand unmissable.
                    </h3>
                  </div>

                  {/* Services Multi-Select */}
                  <div>
                    <label className="mb-2.5 block text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--ink-secondary)]">
                      What do you need?
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {SERVICE_OPTIONS.map((opt) => {
                        const active = selectedServices.includes(opt);
                        return (
                          <button
                            key={opt}
                            type="button"
                            aria-pressed={active}
                            onClick={() => toggleService(opt)}
                            className={`rounded-full border px-3.5 py-2 text-xs transition-colors ${
                              active
                                ? 'border-[var(--border-strong)] bg-[var(--inv-bg)] text-[var(--inv-ink)]'
                                : 'border-[var(--border-subtle)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Industry Vertical */}
                  <div>
                    <label className="mb-2.5 block text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--ink-secondary)]">
                      Your Industry
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {VERTICAL_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          aria-pressed={vertical === opt}
                          onClick={() => setVertical(opt)}
                          className={`rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
                            vertical === opt
                              ? 'border-[var(--border-strong)] bg-[var(--inv-bg)] text-[var(--inv-ink)]'
                              : 'border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="brief-name"
                        className="mb-1.5 block text-[11px] uppercase tracking-[0.18em] text-[var(--ink-secondary)]"
                      >
                        Your Name *
                      </label>
                      <input
                        id="brief-name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Aarav Mehta"
                        className="w-full border-b border-[var(--border-subtle)] bg-transparent py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--border-strong)]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="brief-brand"
                        className="mb-1.5 block text-[11px] uppercase tracking-[0.18em] text-[var(--ink-secondary)]"
                      >
                        Brand / Cafe Name *
                      </label>
                      <input
                        id="brief-brand"
                        required
                        value={brand}
                        onChange={(e) => setBrand(e.target.value)}
                        placeholder="Your Brand"
                        className="w-full border-b border-[var(--border-subtle)] bg-transparent py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--border-strong)]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="brief-contact"
                      className="mb-1.5 block text-[11px] uppercase tracking-[0.18em] text-[var(--ink-secondary)]"
                    >
                      Email or Phone *
                    </label>
                    <input
                      id="brief-contact"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="hello@yourbrand.com"
                      className="w-full border-b border-[var(--border-subtle)] bg-transparent py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--border-strong)]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="brief-goals"
                      className="mb-1.5 block text-[11px] uppercase tracking-[0.18em] text-[var(--ink-secondary)]"
                    >
                      Campaign Goals
                    </label>
                    <textarea
                      id="brief-goals"
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about your upcoming launch, motion films, creator campaign, or event..."
                      className="w-full resize-none border-b border-[var(--border-subtle)] bg-transparent py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--border-strong)]"
                    />
                  </div>

                  {submitError && (
                    <p
                      role="alert"
                      className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-500"
                    >
                      {submitError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-full bg-[var(--inv-bg)] py-4 text-xs font-medium uppercase tracking-[0.16em] text-[var(--inv-ink)] transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-55"
                  >
                    {submitting ? 'Sending Brief...' : 'Send Campaign Brief'}
                  </button>
                </form>
              )}
            </div>

            <div className="mt-8 border-t border-[var(--border-subtle)] pt-4 text-[11px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
              Vadodara, India · Digital · Influencer · Event Marketing
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
