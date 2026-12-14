export type Urteil = { ok: true } | { ok: false; fehler: string; endgueltig?: boolean }

// Eingaben annehmen, wie sie kommen, und einheitlich speichern (Postel). Lange Nummern in Gruppen
// zeigen (Chunking). Jede Prüfung liefert ein Urteil für useFeldPruefung:
//   ok                      Haken sofort
//   fehler, endgueltig      Eingabe kann nicht mehr stimmen, Fehler sofort
//   fehler                  nur unfertig, Fehler nach der Tipp-Pause oder beim Verlassen
// Regel: Handbuch formular.md, „Prüfen beim Tippen“ (2026-12-13). Gespeichert wird immer der
// normalisierte Wert, angezeigt darf der gruppierte. Auf dem Server dieselben Funktionen nutzen:
// Der Browser ist Komfort, die Prüfung zählt dort.
// Nie ein Fehlertext, der ein Format verlangt, das der Code selbst herstellen kann.

const OK: Urteil = { ok: true }

/** Pflichtfeld: leer ist unfertig, nicht endgültig falsch. */
export function pflicht(wert: string, text = 'Bitte ausfüllen.'): Urteil {
  return wert.trim() ? OK : { ok: false, fehler: text }
}

/** Mindestlänge für Freitext (Name, Nachricht). */
export function mindestens(wert: string, zeichen: number, text: string): Urteil {
  return wert.trim().length >= zeichen ? OK : { ok: false, fehler: text }
}

// ── E-Mail ──────────────────────────────────────────────────────────────────

/** Ränder weg, Domain klein. Der Teil vor dem @ bleibt, wie er ist. */
export function mailNormal(wert: string): string {
  const roh = wert.trim().replace(/\s+/g, '')
  const at = roh.lastIndexOf('@')
  return at < 0 ? roh : roh.slice(0, at) + '@' + roh.slice(at + 1).toLowerCase()
}

const MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function mailPruefen(wert: string, { pflichtfeld = false } = {}): Urteil {
  const v = mailNormal(wert)
  if (!v) return pflichtfeld ? { ok: false, fehler: 'Bitte eine E-Mail-Adresse angeben.' } : OK
  if ((v.match(/@/g) ?? []).length > 1) return { ok: false, fehler: 'Eine E-Mail-Adresse hat genau ein @.', endgueltig: true }
  if (MAIL.test(v)) return OK
  return { ok: false, fehler: 'Bitte die vollständige E-Mail-Adresse angeben, z. B. name@beispiel.de.' }
}

// ── Telefon ─────────────────────────────────────────────────────────────────

/** Leerzeichen, Striche, Klammern, Schrägstriche, Punkte weg. 0049 wird +49. */
export function telefonNormal(wert: string): string {
  let v = wert.trim().replace(/[\s()/.\-–]/g, '')
  if (v.startsWith('00')) v = '+' + v.slice(2)
  return v
}

export function telefonPruefen(wert: string, { pflichtfeld = false } = {}): Urteil {
  const v = telefonNormal(wert)
  if (!v) return pflichtfeld ? { ok: false, fehler: 'Bitte eine Telefonnummer angeben.' } : OK
  if (/[^+\d]/.test(v) || v.indexOf('+') > 0) {
    return { ok: false, fehler: 'Eine Telefonnummer enthält nur Ziffern, vorne darf ein + stehen.', endgueltig: true }
  }
  const ziffern = v.replace('+', '').length
  if (ziffern > 15) return { ok: false, fehler: 'Diese Telefonnummer ist zu lang.', endgueltig: true }
  if (ziffern >= 6) return OK
  return { ok: false, fehler: 'Die Telefonnummer ist noch zu kurz.' }
}

// ── PLZ ─────────────────────────────────────────────────────────────────────

export function plzNormal(wert: string): string {
  return wert.replace(/\D/g, '')
}

export function plzPruefen(wert: string, { pflichtfeld = false } = {}): Urteil {
  const roh = wert.trim()
  if (!roh) return pflichtfeld ? { ok: false, fehler: 'Bitte die Postleitzahl angeben.' } : OK
  if (/[^\d\s]/.test(roh)) return { ok: false, fehler: 'Eine Postleitzahl besteht aus Ziffern.', endgueltig: true }
  const v = plzNormal(roh)
  if (v.length > 5) return { ok: false, fehler: 'Eine Postleitzahl hat fünf Ziffern.', endgueltig: true }
  return v.length === 5 ? OK : { ok: false, fehler: 'Eine Postleitzahl hat fünf Ziffern.' }
}

// ── IBAN ────────────────────────────────────────────────────────────────────

/** Groß, ohne Leerzeichen. So wird gespeichert. */
export function ibanNormal(wert: string): string {
  return wert.replace(/\s+/g, '').toUpperCase()
}

/** In Vierergruppen, so wird angezeigt: DE89 3704 0044 0532 0130 00 */
export function ibanAnzeige(wert: string): string {
  return ibanNormal(wert).replace(/(.{4})(?=.)/g, '$1 ')
}

function ibanPruefsumme(iban: string): boolean {
  const umgestellt = iban.slice(4) + iban.slice(0, 4)
  let rest = 0
  for (const zeichen of umgestellt) {
    const zahl = /\d/.test(zeichen) ? zeichen : String(zeichen.charCodeAt(0) - 55)
    for (const ziffer of zahl) rest = (rest * 10 + Number(ziffer)) % 97
  }
  return rest === 1
}

const IBAN_LAENGE: Record<string, number> = { DE: 22, AT: 20, CH: 21, NL: 18, BE: 16, LU: 20, FR: 27, IT: 27, ES: 24 }

export function ibanPruefen(wert: string, { pflichtfeld = false } = {}): Urteil {
  const v = ibanNormal(wert)
  if (!v) return pflichtfeld ? { ok: false, fehler: 'Bitte die IBAN angeben.' } : OK
  if (/[^A-Z0-9]/.test(v) || (v.length >= 2 && !/^[A-Z]{2}/.test(v))) {
    return { ok: false, fehler: 'Eine IBAN beginnt mit dem Länderkürzel, z. B. DE, danach nur Ziffern und Buchstaben.', endgueltig: true }
  }
  const soll = IBAN_LAENGE[v.slice(0, 2)] ?? 34
  if (v.length > soll) return { ok: false, fehler: `Diese IBAN hat ${soll} Zeichen, eingegeben sind ${v.length}.`, endgueltig: true }
  if (v.length < soll) return { ok: false, fehler: `Die IBAN ist noch unvollständig (${v.length} von ${soll} Zeichen).` }
  return ibanPruefsumme(v) ? OK : { ok: false, fehler: 'Diese IBAN stimmt nicht. Bitte noch einmal vergleichen.', endgueltig: true }
}

// ── Betrag ──────────────────────────────────────────────────────────────────

/** „1.234,50“, „1234.5“, „1 234,50 €“ → 1234.5. Unlesbar → null. */
export function betragNormal(wert: string): number | null {
  let v = wert.replace(/[\s€]/g, '')
  if (!v) return null
  const komma = v.lastIndexOf(',')
  const punkt = v.lastIndexOf('.')
  if (komma > punkt) v = v.replace(/\./g, '').replace(',', '.')
  else if (punkt > komma && komma >= 0) v = v.replace(/,/g, '')
  else if (punkt >= 0 && v.length - punkt - 1 === 3 && !v.slice(punkt + 1).includes('.')) v = v.replace(/\./g, '')
  const zahl = Number(v)
  return Number.isFinite(zahl) ? zahl : null
}

/** Mit Tausenderpunkt, zwei Nachkommastellen: 1.234,50 */
export function betragAnzeige(zahl: number): string {
  return new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(zahl)
}
