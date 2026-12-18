import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Film, Image as ImageIcon, X } from 'lucide-react';
import type { ClientWork, MediaAsset } from '../data/clients';
import { isR2Configured, resolveR2Asset } from '../lib/r2';
import { useDialogFocus } from '../hooks/useDialogFocus';

interface ClientCaseModalProps {
  client: ClientWork | null;
  onClose: () => void;
  onStartSimilar: (clientName: string) => void;
}

function SlideViewer({ asset }: { asset: MediaAsset }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [asset.id]);

  const resolvedUrl = resolveR2Asset(asset.r2Key, asset.fallbackUrl);

  if (asset.type === 'video') {
    const canPlayVideo = isR2Configured && Boolean(resolvedUrl) && !failed;
    if (canPlayVideo) {
      return (
        <video
          key={asset.id}
          src={resolvedUrl}
          poster={asset.posterFallback}
          controls
          autoPlay
          loop
          playsInline
          onError={() => setFailed(true)}
          className="h-full w-full bg-black object-contain"
        />
      );
    }

    return (
      <div className="relative h-full w-full overflow-hidden bg-[#0A0A0A]">
        {asset.posterFallback && (
          <img
            src={asset.posterFallback}
            alt={asset.caption}
            className="h-full w-full object-cover opacity-55"
          />
        )}
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/45 px-6 text-center text-white">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-white/40 bg-white/10 backdrop-blur-sm">
            <Film className="h-5 w-5" />
          </div>
          <p className="font-serif text-2xl md:text-3xl">{asset.caption}</p>
          <p className="mt-2 max-w-sm text-xs text-white/75">
            Preview film available in our private agency deck — request access below.
          </p>
        </div>
      </div>
    );
  }

  const photoUrl = failed ? asset.fallbackUrl : resolvedUrl || asset.fallbackUrl;

  return (
    <img
      key={asset.id}
      src={photoUrl}
      alt={asset.caption}
      onError={() => {
        if (!failed) setFailed(true);
      }}
      className="h-full w-full bg-[#0A0A0A] object-contain"
    />
  );
}

export function ClientCaseModal({
  client,
  onClose,
  onStartSimilar,
}: ClientCaseModalProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [logoFailed, setLogoFailed] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);

  useDialogFocus(Boolean(client), modalRef);

  useEffect(() => {
    setSlideIndex(0);
    setLogoFailed(false);
  }, [client?.slug]);

  const slides = client ? [client.cover, ...client.gallery] : [];
  const activeSlide = slides[slideIndex];
  const logoSrc = client ? resolveR2Asset(client.logoR2Key) : '';

  useEffect(() => {
    if (!client) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        setSlideIndex((prev) => (prev + 1) % slides.length);
      }
      if (e.key === 'ArrowLeft') {
        setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [client, onClose, slides.length]);

  return (
    <AnimatePresence>
      {client && activeSlide && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm md:p-8"
          onClick={onClose}
        >
          <motion.div
            ref={modalRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={`${client.name} case study`}
            data-lenis-prevent
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="grid max-h-[92vh] w-full max-w-6xl overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--ink-primary)] lg:grid-cols-12 lg:overflow-hidden"
          >
            {/* Left Media Slider */}
            <div className="relative flex flex-col bg-[#0A0A0A] lg:col-span-7">
              <div className="relative aspect-[4/3] w-full flex-1 lg:aspect-auto lg:h-[74vh]">
                <SlideViewer asset={activeSlide} />

                {/* Media Type Pill */}
                <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-black/75 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-white backdrop-blur-sm">
                  {activeSlide.type === 'video' ? (
                    <Film className="h-3 w-3" />
                  ) : (
                    <ImageIcon className="h-3 w-3" />
                  )}
                  {activeSlide.type === 'video' ? 'Campaign Motion' : 'Editorial Still'}
                </div>
              </div>

              {/* Slider Footer Controls */}
              <div className="flex items-center justify-between border-t border-white/15 bg-[#0A0A0A] px-5 py-3.5 text-white">
                <p className="truncate pr-4 text-xs text-white/75">
                  {activeSlide.caption}
                </p>
                <div className="flex items-center gap-2">
                  <span className="mr-2 text-[11px] tabular-nums tracking-[0.2em] text-white/60">
                    {String(slideIndex + 1).padStart(2, '0')} /{' '}
                    {String(slides.length).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    aria-label="Previous slide"
                    onClick={() =>
                      setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length)
                    }
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 hover:bg-white hover:text-[#0A0A0A]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next slide"
                    onClick={() => setSlideIndex((prev) => (prev + 1) % slides.length)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 hover:bg-white hover:text-[#0A0A0A]"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right Editorial Case Study Info */}
            <div className="flex flex-col justify-between p-6 md:p-8 lg:col-span-5 lg:max-h-[82vh] lg:overflow-y-auto">
              <div>
                <div className="mb-6 flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                      {client.index} · {client.category} · {client.year}
                    </p>
                    {isR2Configured && logoSrc && !logoFailed ? (
                      <span className="mt-3 inline-flex h-12 w-[160px] items-center overflow-hidden rounded-md bg-white px-2 py-1">
                        <img
                          src={logoSrc}
                          alt={client.name}
                          onError={() => setLogoFailed(true)}
                          style={
                            client.logoScale
                              ? { transform: `scale(${client.logoScale})` }
                              : undefined
                          }
                          className="h-full w-full object-contain"
                        />
                      </span>
                    ) : (
                      <h3 className="mt-2 font-serif text-4xl font-normal tracking-tight text-[var(--ink-primary)]">
                        {client.name}
                      </h3>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close case study"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--inv-bg)] hover:text-[var(--inv-ink)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <p className="font-serif text-2xl leading-snug text-[var(--ink-primary)]">
                  {client.headline}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {client.summary}
                </p>

                {/* Scope */}
                <div className="mt-6">
                  <p className="mb-2.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                    Scope of Work
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {client.services.map((s) => (
                      <span
                        key={s}
                        className="rounded-full border border-[var(--border-subtle)] px-3 py-1 text-[11px] font-medium text-[var(--ink-primary)]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    const name = client.name;
                    onClose();
                    onStartSimilar(name);
                  }}
                  className="w-full rounded-full bg-[var(--inv-bg)] py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-[var(--inv-ink)] transition-opacity hover:opacity-85"
                >
                  Build a Campaign Like {client.name}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

