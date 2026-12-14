import Image from 'next/image'
import type { CSSProperties } from 'react'

// „Designed and developed by lenny helps" mit Bildmarke, verlinkt auf lennyhelps.de. Steht im Footer
// jeder Website, die Lenny Helps gebaut hat (Lenny, 2026-12-14; Pilot corpus-contour).
// - Die Marke liegt lokal unter public/lennyhelps/logo-marke.png (Datei aus diesem Ordner
//   kopieren): kein Request an einen Dritten, kein Eintrag in der Datenschutzerklärung.
// - Metall-PNG wie auf lennyhelps.de, 20 px hoch. Eine flache SVG fehlt noch.
// - Läuft mit und ohne Tailwind: Das eigene Stylesheet steht in `@layer components`. Tailwind-
//   Klassen über `className` (Farbe, `md:justify-end`) gewinnen deshalb, Seiten ohne Tailwind
//   bekommen trotzdem Abstände, Umbruch und Hover.
// - Text erbt Farbe, Größe und Versalien vom Footer; die Wortmarke bleibt klein geschrieben.
//   Logo und Wortmarke bleiben zusammen und rutschen auf schmalen Bildschirmen gemeinsam in die
//   zweite Zeile.
//   <AgenturVermerk className="text-muted-foreground md:justify-end" />
// - Überschreibt eine globale Linkregel der Seite (`a { color: … }`) die Farbe, die Farbe über
//   `style` setzen: Inline gewinnt immer.   <AgenturVermerk style={{ color: '#C8CDFA' }} />
const STIL = `@layer components{
.gc-av{display:inline-flex;flex-wrap:wrap;align-items:center;justify-content:center;column-gap:.5rem;row-gap:.25rem;color:inherit;text-decoration:none;opacity:.8;transition:opacity .2s}
.gc-av:hover,.gc-av:focus-visible{opacity:1}
.gc-av-satz,.gc-av-marke{white-space:nowrap}
.gc-av-marke{display:inline-flex;align-items:center;gap:.5rem}
.gc-av-wort{font-size:.875rem;font-weight:600;text-transform:none;letter-spacing:normal;text-underline-offset:4px}
.gc-av:hover .gc-av-wort{text-decoration:underline}
}`

export function AgenturVermerk({ className = '', style }: { className?: string; style?: CSSProperties }) {
  return (
    <>
      <style href="gc-agentur-vermerk" precedence="default">
        {STIL}
      </style>
      <a
        href="https://lennyhelps.de"
        target="_blank"
        rel="noopener"
        aria-label="Designed and developed by lenny helps (öffnet lennyhelps.de in neuem Tab)"
        className={`gc-av ${className}`}
        style={style}
      >
        <span className="gc-av-satz">Designed and developed by</span>
        <span className="gc-av-marke">
          {/* Größe direkt am Element: Ein Grundstylesheet (Tailwind-Preflight img{height:auto}) könnte die Ebene sonst überstimmen. */}
          <Image src="/lennyhelps/logo-marke.png" alt="" width={218} height={256} style={{ height: 20, width: 'auto' }} />
          <span className="gc-av-wort">lenny helps</span>
        </span>
      </a>
    </>
  )
}
