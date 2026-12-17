import { useEffect, useState } from 'react';
import Lenis from 'lenis';
import { ThemeProvider } from './context/ThemeContext';
import { VenomTransition } from './components/VenomTransition';
import { Preloader } from './components/Preloader';
import { CustomCursor } from './components/CustomCursor';
import { ScrollProgressBar } from './components/EditorialMotion';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { CinemaReelSpread } from './components/CinemaReelSpread';
import { PortfolioSection } from './components/PortfolioSection';
import { ReelsShowcase } from './components/ReelsShowcase';
import { ServicesDeck } from './components/ServicesDeck';
import { Footer } from './components/Footer';
import { ClientCaseModal } from './components/ClientCaseModal';
import { ContactDrawer } from './components/ContactDrawer';
import type { ClientWork } from './data/clients';

function AppShell() {
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [activeClient, setActiveClient] = useState<ClientWork | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactNote, setContactNote] = useState('');

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      smoothWheel: true,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  const openContact = (note = '') => {
    setContactNote(note);
    setContactOpen(true);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--ink-primary)]">
      <CustomCursor />
      <ScrollProgressBar />
      <VenomTransition />

      {!preloaderDone && <Preloader onComplete={() => setPreloaderDone(true)} />}

      <Navbar onOpenContact={() => openContact()} />

      <main>
        <Hero
          onOpenContact={() => openContact()}
          onSelectClient={(client) => setActiveClient(client)}
        />
        <CinemaReelSpread />
        <PortfolioSection onSelectClient={(client) => setActiveClient(client)} />
        <ReelsShowcase onSelectClient={(client) => setActiveClient(client)} />
        <ServicesDeck
          onOpenContact={() => openContact()}
          onSelectClient={(client) => setActiveClient(client)}
        />
      </main>

      <Footer onOpenContact={() => openContact()} />

      <ClientCaseModal
        client={activeClient}
        onClose={() => setActiveClient(null)}
        onStartSimilar={(clientName) =>
          openContact(`Interested in a campaign similar to ${clientName}.`)
        }
      />

      <ContactDrawer
        open={contactOpen}
        initialNote={contactNote}
        onClose={() => setContactOpen(false)}
      />
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <AppShell />
    </ThemeProvider>
  );
}

export default App;
