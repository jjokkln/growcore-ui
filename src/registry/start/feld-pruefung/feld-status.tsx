'use client'

import type { FeldPruefung } from '@/hooks/use-feld-pruefung'

// Anzeige zu useFeldPruefung: Haken im Feld, Fehlerzeile darunter.
// - Der Haken zeichnet sich und federt einmal leicht nach (kleine Dosis Feder, DECISIONS
//   2026-12-13: einmaliges Überschwingen bei Erfolg). Bei „Bewegung reduzieren“ steht er sofort.
// - Die Fehlerzeile ist immer im DOM und aria-live, damit Screenreader den Fehler vorlesen. Sie
//   bekommt erst Text, wenn der Hook „fehler“ meldet, also nach der Tipp-Pause: Das entprellt
//   die Ansage von selbst. Leer ist sie nur unsichtbar (nicht `hidden`), sonst fällt sie aus dem
//   Barrierefreiheitsbaum und die erste Ansage geht verloren. Sie nimmt dann keinen Platz ein.
// - Der Haken animiert `scale`, nicht `transform`: So bleibt eine Positionierung per
//   `-translate-y-1/2` (Tailwind 3 und 4) unberührt.
// Platzierung: Feld in einen `relative`-Rahmen, Haken absolut rechts, Feld mit Innenabstand rechts.
//   <div className="relative">
//     <input {...name.feld} className="… pr-10" />
//     <FeldHaken sichtbar={name.zustand === 'ok'} className="absolute right-3 top-1/2 -translate-y-1/2" />
//   </div>
const STIL = `
.gc-fp-haken{width:1.125rem;height:1.125rem;color:var(--feld-ok,#1f7a4d);pointer-events:none}
.gc-fp-haken path{stroke-dasharray:24;stroke-dashoffset:0}
.gc-fp-haken[data-an]{animation:gc-fp-feder .45s cubic-bezier(.34,1.56,.64,1) both}
.gc-fp-haken[data-an] path{animation:gc-fp-zeichnen .3s ease-out both}
@keyframes gc-fp-feder{from{scale:.6;opacity:0}to{scale:1;opacity:1}}
@keyframes gc-fp-zeichnen{from{stroke-dashoffset:24}to{stroke-dashoffset:0}}
@media (prefers-reduced-motion:reduce){.gc-fp-haken[data-an],.gc-fp-haken[data-an] path{animation:none}}
`

/** `groesse` (px oder CSS-Länge) für große Erfolgs-Haken, etwa in einer Danke-Ansicht. */
export function FeldHaken({
  sichtbar,
  className,
  groesse,
}: {
  sichtbar: boolean
  className?: string
  groesse?: number | string
}) {
  if (!sichtbar) return null
  return (
    <>
      <style href="gc-feld-pruefung" precedence="default">
        {STIL}
      </style>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        data-an=""
        style={groesse === undefined ? undefined : { width: groesse, height: groesse }}
        className={['gc-fp-haken', className].filter(Boolean).join(' ')}
      >
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    </>
  )
}

const LEER = {
  position: 'absolute',
  width: 1,
  height: 1,
  margin: -1,
  padding: 0,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  border: 0,
} as const

export function FeldFehler({
  id,
  pruefung,
  className,
}: {
  id: string
  pruefung: Pick<FeldPruefung, 'zustand' | 'fehler'>
  className?: string
}) {
  const text = pruefung.zustand === 'fehler' ? pruefung.fehler : ''
  return (
    <p id={id} aria-live="polite" className={text ? className : undefined} style={text ? undefined : LEER}>
      {text}
    </p>
  )
}
