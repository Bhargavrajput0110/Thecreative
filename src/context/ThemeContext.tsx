import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export type ThemeMode = 'day' | 'night';

interface VenomTriggerState {
  active: boolean;
  targetMode: ThemeMode;
  originX: number;
  originY: number;
  id: number;
}

interface ThemeContextValue {
  mode: ThemeMode;
  isAutoIST: boolean;
  istTimeLabel: string;
  triggerThemeChange: (
    nextMode?: ThemeMode,
    origin?: { x: number; y: number },
    isManual?: boolean
  ) => void;
  resetToAutoIST: (origin?: { x: number; y: number }) => void;
  venomState: VenomTriggerState | null;
  onVenomPeak: () => void;
  onVenomComplete: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

/**
 * Returns the current Indian Standard Time (Asia/Kolkata) hour, minute, and formatted label.
 * Schedule per client requirement:
 *   10:00 AM – 6:59 PM IST => 'day' (White)
 *   7:00 PM  – 9:59 AM IST => 'night' (Black)
 */
export function getISTClock(): {
  hour: number;
  minute: number;
  second: number;
  mode: ThemeMode;
  label: string;
} {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 12) % 24;
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  const second = Number(parts.find((p) => p.type === 'second')?.value ?? 0);

  const mode: ThemeMode = hour >= 10 && hour < 19 ? 'day' : 'night';

  const display12 = hour % 12 === 0 ? 12 : hour % 12;
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const label = `${display12}:${String(minute).padStart(2, '0')} ${ampm} IST`;

  return { hour, minute, second, mode, label };
}

const THEME_STORAGE_KEY = 'tcsh_theme_mode';

function getInitialThemeMode(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'day' || saved === 'night') return saved;
  } catch {
    // ignore storage access issues
  }
  return getISTClock().mode;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const initialIST = getISTClock();
  const [mode, setMode] = useState<ThemeMode>(() => getInitialThemeMode());
  const [isAutoIST, setIsAutoIST] = useState(false);
  const [istTimeLabel, setIstTimeLabel] = useState(initialIST.label);
  const [venomState, setVenomState] = useState<VenomTriggerState | null>(null);

  const pendingModeRef = useRef<ThemeMode | null>(null);
  const triggerIdRef = useRef(0);
  const isAnimatingRef = useRef(false);

  // Sync data-theme attribute on <html> and persist preference
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', mode);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      // ignore
    }
  }, [mode]);

  const triggerThemeChange = useCallback(
    (
      nextMode?: ThemeMode,
      origin?: { x: number; y: number },
      isManual = true
    ) => {
      if (isAnimatingRef.current) return;
      const target: ThemeMode = nextMode ?? (mode === 'day' ? 'night' : 'day');
      if (target === mode) return;

      if (isManual) setIsAutoIST(false);

      // On routes without VenomTransition (e.g. /admin), switch immediately
      const isAdminRoute =
        typeof window !== 'undefined' &&
        window.location.pathname.replace(/\/+$/, '') === '/admin';
      if (isAdminRoute) {
        setMode(target);
        return;
      }

      isAnimatingRef.current = true;
      pendingModeRef.current = target;

      const ox = origin?.x ?? window.innerWidth * 0.5;
      const oy = origin?.y ?? 32;

      setVenomState({
        active: true,
        targetMode: target,
        originX: ox,
        originY: oy,
        id: ++triggerIdRef.current,
      });
    },
    [mode]
  );

  const resetToAutoIST = useCallback(
    (origin?: { x: number; y: number }) => {
      setIsAutoIST(false);
      const current = getISTClock();
      if (current.mode !== mode) {
        triggerThemeChange(current.mode, origin, false);
      }
    },
    [mode, triggerThemeChange]
  );

  const onVenomPeak = useCallback(() => {
    if (pendingModeRef.current) {
      setMode(pendingModeRef.current);
      pendingModeRef.current = null;
    }
  }, []);

  const onVenomComplete = useCallback(() => {
    isAnimatingRef.current = false;
    setVenomState(null);
  }, []);

  // Keep IST clock label updated without ever switching light/dark mode automatically
  useEffect(() => {
    const interval = window.setInterval(() => {
      const clock = getISTClock();
      setIstTimeLabel(clock.label);
    }, 30000);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        mode,
        isAutoIST,
        istTimeLabel,
        triggerThemeChange,
        resetToAutoIST,
        venomState,
        onVenomPeak,
        onVenomComplete,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}

