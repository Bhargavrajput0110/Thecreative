interface SectionLabelProps {
  index: string;
  title: string;
  aside?: string;
}

/** Consistent numbered editorial section label used across every spread. */
export function SectionLabel({ index, title, aside }: SectionLabelProps) {
  return (
    <div className="label flex items-center justify-between border-t border-[var(--border-subtle)] pt-5 text-[var(--ink-muted)]">
      <span>
        <span className="text-[var(--ink-primary)]">({index})</span>
        <span className="ml-3">{title}</span>
      </span>
      {aside && <span className="hidden sm:inline">{aside}</span>}
    </div>
  );
}

