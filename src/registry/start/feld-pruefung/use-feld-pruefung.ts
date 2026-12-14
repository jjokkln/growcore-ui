'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { Urteil } from '@/lib/feld-pruefung/eingabe'

// Prüfen beim Tippen (Handbuch formular.md, Lenny 2026-12-13):
//   stimmt die Eingabe          Haken sofort
//   kann sie nicht mehr stimmen Fehler sofort (Urteil.endgueltig)
//   ist sie nur unfertig        Fehler nach `pause` ms ohne Tastendruck oder beim Verlassen
//   steht ein Fehler            er verschwindet beim Tippen, sobald die Eingabe stimmt
//   nie rot, bevor jemand in dem Feld getippt hat
//
//   const name = useFeldPruefung((w) => mindestens(w, 2, 'Bitte den Namen angeben.'))
//   <input {...name.feld} aria-describedby={`${id}-name-fehler`} />
//   <FeldHaken sichtbar={name.zustand === 'ok'} />
//   <FeldFehler id={`${id}-name-fehler`} pruefung={name} />
//   beim Absenden: name.pruefeJetzt(formular.name.value) gibt true/false zurück
//
// Funktioniert mit freien (uncontrolled) und gebundenen Feldern: `feld` setzt nur onInput, onBlur
// und aria-invalid; ein vorhandenes onChange bleibt unberührt.
export type FeldZustand = 'frisch' | 'offen' | 'ok' | 'fehler'

export type FeldPruefung = ReturnType<typeof useFeldPruefung>

export function useFeldPruefung(pruefe: (wert: string) => Urteil, { pause = 600 } = {}) {
  const [zustand, setZustand] = useState<FeldZustand>('frisch')
  const [fehler, setFehler] = useState('')
  const uhr = useRef<ReturnType<typeof setTimeout> | null>(null)
  const beruehrt = useRef(false)

  function stoppen() {
    if (uhr.current) clearTimeout(uhr.current)
    uhr.current = null
  }
  useEffect(() => stoppen, [])

  function beurteile(wert: string, sofort: boolean): boolean {
    stoppen()
    const urteil = pruefe(wert)
    if (urteil.ok) {
      setZustand(wert.trim() ? 'ok' : 'frisch')
      setFehler('')
      return true
    }
    if (sofort || urteil.endgueltig || zustand === 'fehler') {
      setZustand('fehler')
      setFehler(urteil.fehler)
      return false
    }
    setZustand('offen')
    uhr.current = setTimeout(() => {
      setZustand('fehler')
      setFehler(urteil.fehler)
    }, pause)
    return false
  }

  return {
    zustand,
    fehler,
    feld: {
      onInput: (ereignis: FormEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        beruehrt.current = true
        beurteile(ereignis.currentTarget.value, false)
      },
      onBlur: (ereignis: FormEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        if (beruehrt.current) beurteile(ereignis.currentTarget.value, true)
      },
      'aria-invalid': zustand === 'fehler' ? (true as const) : undefined,
    },
    /** Beim Absenden: prüft sofort, zeigt den Fehler, gibt zurück, ob das Feld stimmt. */
    pruefeJetzt(wert: string): boolean {
      beruehrt.current = true
      return beurteile(wert, true)
    },
    /** Nach erfolgreichem Absenden oder form.reset(). */
    zuruecksetzen() {
      stoppen()
      beruehrt.current = false
      setZustand('frisch')
      setFehler('')
    },
  }
}
