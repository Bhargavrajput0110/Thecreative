import { useEffect, useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { VenomTransition } from './components/VenomTransition';
import { Preloader } from './components/Preloader';
import { CustomCursor } from './components/CustomCursor';
import { ScrollProgressBar } from './components/EditorialMotion';
import { ScrollCompanion } from './components/ScrollCompanion';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { AboutSection } from './components/AboutSection';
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
  const [contactService, setContactService] = useState<string | undefined>(undefined);
  const [navMenuOpen, setNavMenuOpen] = useState(false);
  const [heroReelOpen, setHeroReelOpen] = useState(false);

  // Native compositor scroll lock during preloader and modals (zero JS wheel hijack)
  const anyOverlayOpen =
    !preloaderDone ||
    Boolean(activeClient) ||
    contactOpen ||
    navMenuOpen ||
    heroReelOpen;

  useEffect(() => {
    document.body.style.overflow = anyOverlayOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [anyOverlayOpen]);

  const openContact = (note = '', service?: string) => {
    setContactNote(note);
    setContactService(service);
    setContactOpen(true);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--ink-primary)]">
      <CustomCursor />
      <ScrollProgressBar />
      <VenomTransition />
      <ScrollCompanion
        onOpenContact={() => openContact()}
        hidden={anyOverlayOpen}
      />

      {!preloaderDone && <Preloader onComplete={() => setPreloaderDone(true)} />}

      <Navbar
        onOpenContact={() => openContact()}
        onMenuStateChange={setNavMenuOpen}
      />

      <main>
        <Hero
          onOpenContact={() => openContact()}
          onSelectClient={(client) => setActiveClient(client)}
          onModalStateChange={setHeroReelOpen}
        />
        <CinemaReelSpread />
        <PortfolioSection onSelectClient={(client) => setActiveClient(client)} />
        <ReelsShowcase onSelectClient={(client) => setActiveClient(client)} />
        <ServicesDeck
          onOpenContact={(note, service) => openContact(note, service)}
        />
        <AboutSection onOpenContact={() => openContact()} />
      </main>

      <Footer onOpenContact={(note, service) => openContact(note, service)} />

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
        initialService={contactService}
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
