import { useState } from 'react';
import { motion } from 'framer-motion';
import { CLIENTS, type ClientWork } from '../data/clients';
import { resolveR2Asset, isR2Configured } from '../lib/r2';
import { SplitTextReveal } from './EditorialMotion';

interface ClientLogoWallProps {
  onSelectClient: (client: ClientWork) => void;
}

function ClientLogoTile({
  client,
  index,
  onSelect,
}: {
  client: ClientWork;
  index: number;
  onSelect: () => void;
}) {
  const [imgError, setImgError] = useState(false);
  const logoSrc = resolveR2Asset(client.logoR2Key);
  const showPng = isR2Configured && Boolean(logoSrc) && !imgError;

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.65, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
      onClick={onSelect}
      data-cursor="VIEW CASE"
      className="group relative flex h-40 flex-col items-center justify-center overflow-hidden border-r border-b border-[#E5E5E5] bg-white px-6 text-center transition-colors duration-500 md:h-48"
    >
      {/* Inverted ink curtain fill rising from bottom on hover */}
      <span
        aria-hidden="true"
        className="absolute inset-0 origin-bottom scale-y-0 bg-[#0A0A0A] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100"
      />

      <span className="absolute top-4 left-4 z-10 text-[10px] font-medium tracking-[0.2em] text-[#737373] transition-colors duration-300 group-hover:text-white/55">
        {client.index}
      </span>
      <span className="absolute top-4 right-4 z-10 text-[9px] uppercase tracking-[0.2em] text-[#737373] transition-colors duration-300 group-hover:text-white/55">
        {client.category === 'Cafes & Restrocafes' ? 'Hospitality' : client.category}
      </span>

      <div className="relative z-10 transition-transform duration-500 ease-out group-hover:-translate-y-1">
        {showPng ? (
          <img
            src={logoSrc}
            alt={`${client.name} logo`}
            onError={() => setImgError(true)}
            className="max-h-14 max-w-[155px] object-contain grayscale brightness-0 transition-all duration-300 group-hover:brightness-0 group-hover:invert"
          />
        ) : (
          <div className="flex flex-col items-center gap-1.5">
            <span className="font-serif text-2xl font-medium tracking-tight text-[#0A0A0A] transition-colors duration-300 group-hover:text-white md:text-[28px]">
              {client.name}
            </span>
            <span className="text-[9px] uppercase tracking-[0.16em] text-[#737373] transition-colors duration-300 group-hover:text-white/60">
              {client.logoSubtitle}
            </span>
          </div>
        )}
      </div>

      {/* Subtle bottom CTA reveal */}
      <span className="absolute bottom-3.5 z-10 translate-y-4 text-[9px] font-medium uppercase tracking-[0.16em] text-white/75 opacity-0 transition-all duration-400 group-hover:translate-y-0 group-hover:opacity-100">
        Open Archive →
      </span>
    </motion.button>
  );
}

export function ClientLogoWall({ onSelectClient }: ClientLogoWallProps) {
  return (
    <section id="clients" className="border-b border-[#E5E5E5] bg-white py-20 md:py-28">
      <div className="mx-auto max-w-[1440px] px-6 md:px-12">
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.16em] text-[#525252]">
              Selected Partners
            </p>
            <h2 className="font-serif text-4xl font-normal tracking-tight text-[#0A0A0A] md:text-6xl">
              <SplitTextReveal text="Brands we've shaped." italicWords={['shaped']} />
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#525252]">
            From bustling restrocafes and specialty coffee houses to heritage
            couture and luxury floral ateliers — click any partner to inspect
            their campaign photos &amp; reels.
          </p>
        </div>

        {/* Crisp Monochrome Architectural Grid with Rising Ink Curtain Hover */}
        <div className="grid grid-cols-2 border-t border-l border-[#E5E5E5] md:grid-cols-4">
          {CLIENTS.map((client, idx) => (
            <ClientLogoTile
              key={client.slug}
              client={client}
              index={idx}
              onSelect={() => onSelectClient(client)}
            />
          ))}
        </div>
      </div>

      {/* Dual-Direction Kinetic Editorial Ticker */}
      <div className="mt-16 overflow-hidden border-y border-[#E5E5E5] bg-[#FAFAFA] py-6">
        <div className="animate-marquee flex items-center gap-12">
          {[...CLIENTS, ...CLIENTS].map((client, idx) => (
            <button
              key={`${client.slug}-${idx}`}
              type="button"
              onClick={() => onSelectClient(client)}
              data-cursor="OPEN"
              className="group flex items-center gap-12 whitespace-nowrap font-serif text-3xl tracking-wide text-[#0A0A0A]/80 transition-colors hover:text-[#0A0A0A] md:text-4xl"
            >
              <span className="transition-all duration-300 group-hover:italic">
                {client.name}
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#0A0A0A]/30" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
