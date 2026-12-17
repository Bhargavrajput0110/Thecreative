import { useTheme } from '../context/ThemeContext';

interface BrandLogoProps {
  /** 'auto' adapts to Day/Night mode automatically.
   *  'on-light' renders crisp black transparent lettering.
   *  'on-dark' renders crisp white transparent lettering. */
  variant?: 'auto' | 'on-light' | 'on-dark';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'h-7 w-auto',
  md: 'h-9 w-auto',
  lg: 'h-14 w-auto',
  xl: 'h-20 w-auto max-w-[82vw]',
};

export function BrandLogo({
  variant = 'auto',
  size = 'md',
  className = '',
}: BrandLogoProps) {
  const { mode } = useTheme();
  const resolved =
    variant === 'auto' ? (mode === 'night' ? 'on-dark' : 'on-light') : variant;

  const isLight = resolved === 'on-light';

  return (
    <img
      src="/brand/logo.png"
      alt="THE CREATIVE SOCIAL HOUSE"
      draggable={false}
      className={`inline-block select-none object-contain ${SIZE_CLASSES[size]} ${
        isLight ? 'invert' : ''
      } ${className}`}
    />
  );
}
