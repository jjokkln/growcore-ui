import Image from 'next/image'

// „Designed and developed by lenny helps" mit Bildmarke, verlinkt auf lennyhelps.de. Steht im Footer
// jeder Website, die Lenny Helps gebaut hat (Lenny, 2026-12-14; Pilot corpus-contour).
// - Die Marke liegt lokal unter public/lennyhelps/logo-marke.png (Datei aus diesem Ordner
//   kopieren): kein Request an einen Dritten, kein Eintrag in der Datenschutzerklärung.
// - Metall-PNG wie auf lennyhelps.de, nie unter 20 px. Eine flache SVG fehlt noch.
// - Text erbt Farbe, Größe und Versalien vom Footer; die Wortmarke bleibt klein geschrieben.
// - Logo und Wortmarke bleiben zusammen und rutschen auf schmalen Bildschirmen gemeinsam in die
//   zweite Zeile.
//   <AgenturVermerk className="text-muted-foreground" />
export function AgenturVermerk({ className = '' }: { className?: string }) {
  return (
    <a
      href="https://lennyhelps.de"
      target="_blank"
      rel="noopener"
      aria-label="Designed and developed by lenny helps (öffnet lennyhelps.de in neuem Tab)"
      className={`group inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 opacity-80 transition-opacity hover:opacity-100 ${className}`}
    >
      <span className="whitespace-nowrap">Designed and developed by</span>
      <span className="inline-flex items-center gap-2 whitespace-nowrap">
        <Image src="/lennyhelps/logo-marke.png" alt="" width={218} height={256} className="h-5 w-auto" />
        <span className="text-sm font-semibold normal-case tracking-normal underline-offset-4 group-hover:underline">
          lenny helps
        </span>
      </span>
    </a>
  )
}
