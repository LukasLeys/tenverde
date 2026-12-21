'use client';

import { BEAMY_OEFFNEN } from '@/lib/beamy/texte';

/** Knopf, der das Beamy-Fenster öffnet (Beamy selbst sitzt im Layout). */
export function BeamyFragen({ text, className }: { text: string; className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new CustomEvent(BEAMY_OEFFNEN))}>
      <span>{text}</span>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 6h14v9H9l-4 4z" />
      </svg>
    </button>
  );
}
