import type { ReactNode } from 'react';

/** Shared chapter title block: number, kicker, display heading and lead. */
export function ChapterHeading({
  id,
  number,
  kicker,
  title,
  lead,
  align = 'left',
}: {
  id: string;
  number: string;
  kicker: string;
  title: ReactNode;
  lead?: ReactNode;
  align?: 'left' | 'center';
}) {
  const center = align === 'center';
  return (
    <header className={center ? 'mx-auto max-w-3xl text-center' : 'max-w-4xl'}>
      <p data-reveal className={`eyebrow mb-5 flex items-center gap-3 ${center ? 'justify-center' : ''}`}>
        <span className="font-display text-[0.8rem] tracking-normal text-ink/60">{number}</span>
        <span className="h-px w-8 bg-gradient-to-r from-cyan to-transparent" aria-hidden="true" />
        {kicker}
      </p>
      <h2 id={id} data-reveal className="font-display text-[clamp(2rem,5.6vw,4.4rem)] leading-[1.02] font-semibold tracking-[-0.025em]">
        {title}
      </h2>
      {lead && (
        <p data-reveal className={`mt-5 text-base leading-relaxed text-mist md:text-lg ${center ? 'mx-auto max-w-2xl' : 'max-w-2xl'}`}>
          {lead}
        </p>
      )}
    </header>
  );
}
