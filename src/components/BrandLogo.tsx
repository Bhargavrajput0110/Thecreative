import { useTheme } from '../context/ThemeContext';

interface BrandLogoProps {
  /** 'auto' adapts to Day/Night mode automatically.
   *  'on-light' forces crisp black lettering on light/frosted surfaces.
   *  'on-dark' forces crisp white lettering on dark surfaces. */
  variant?: 'auto' | 'on-light' | 'on-dark';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'h-9 w-[168px]',
  md: 'h-11 w-[210px]',
  lg: 'h-16 w-[300px]',
  xl: 'h-24 w-[440px] max-w-[85vw]',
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
    <span
      className={`relative inline-block overflow-hidden select-none ${
        isLight ? 'mix-blend-multiply' : 'mix-blend-screen'
      } ${SIZE_CLASSES[size]} ${className}`}
      aria-label="THE CREATIVE SOCIAL HOUSE"
    >
      <img
        src="/brand/logo.png"
        alt="THE CREATIVE SOCIAL HOUSE"
        draggable={false}
        className={`h-full w-full object-cover object-center scale-[1.28] ${
          isLight ? 'invert contrast-150 brightness-105' : 'contrast-125'
        }`}
      />
    </span>
  );
}
