import { describe, it, expect } from 'vitest'
import { createHash } from 'node:crypto'
import { inflateSync } from 'node:zlib'
import { readFile } from 'node:fs/promises'
import { globby } from 'globby'

// SHA-256 of lowercased forbidden tokens. Plaintext is deliberately absent:
// writing these terms here would publish exactly what the rule forbids.
// See docs/superpowers/specs/2026-09-07-portfolio-design.md §2.
const FORBIDDEN_TOKEN_HASHES = new Set([
  '869c1c6bf93ae05021205c3e8fbe60bcd289bee7e14b3f9125d2f1591f6597b6', // internal quotation product name
  // A hash for a publicly marketed third-party product name was deliberately
  // removed from this set: that name is public information (listed on its
  // own maker's public website), not a secret, so it is not a leak risk.
  // The rule governing it ("never claim it as the site owner's work") is an
  // accuracy rule, enforced by content review, not by this leak-scanning guard.
])

/**
 * Any UK mobile number, however it is spaced. The owner's own number is not
 * recorded here, not even as a hash: there are so few possible phone numbers
 * that hashing them all to find a match takes minutes.
 */
const UK_MOBILE = /(?<![\d.])(?:(?:\+|00)?44[\s().-]{0,3}(?:0[\s().-]{0,2})?|0)7(?:[\s().-]{0,2}\d){9}(?!\d)/

const sha = (s: string) => createHash('sha256').update(s).digest('hex')

/** Lowercase alphanumeric runs, plus digit-only runs with separators stripped. */
function tokenize(text: string): string[] {
  const lower = text.toLowerCase()
  const words = lower.match(/[a-z0-9+]+/g) ?? []
  const digitRuns = lower.replace(/[\s\-().]/g, '').match(/\+?\d{7,}/g) ?? []
  return [...words, ...digitRuns]
}

/** Joins the pieces of text drawn on each page. Enough for simple fonts, which
 *  is how Word writes a contact line, and for spotting digits. */
function pdfText(file: Buffer): string {
  const raw = file.toString('latin1')
  let text = ''
  for (const match of raw.matchAll(/\/Length (\d+)[^]*?stream\r?\n/g)) {
    const start = match.index + match[0].length
    let body: string
    try {
      body = inflateSync(file.subarray(start, start + Number(match[1]))).toString('latin1')
    } catch {
      continue
    }
    for (const run of body.matchAll(/\[([^\]]*)\] TJ/g)) {
      text += [...run[1].matchAll(/\(((?:\\.|[^\\)])*)\)/g)].map((piece) => piece[1]).join('')
    }
  }
  return text
}

async function projectTextFiles(): Promise<string[]> {
  return globby(['**/*.{ts,tsx,js,jsx,css,md,json,html,svg,txt}'], {
    gitignore: true,
    ignore: ['tests/guards/confidentiality.test.ts', 'package-lock.json'],
  })
}

describe('confidentiality guard', () => {
  it('finds no forbidden token in any project file', async () => {
    const files = await projectTextFiles()
    expect(files.length).toBeGreaterThan(0)

    const violations: string[] = []
    for (const file of files) {
      const text = await readFile(file, 'utf8')
      for (const token of tokenize(text)) {
        if (FORBIDDEN_TOKEN_HASHES.has(sha(token))) {
          violations.push(`${file}: forbidden token (hash ${sha(token).slice(0, 8)})`)
        }
      }
      if (UK_MOBILE.test(text)) violations.push(`${file}: a phone number`)
    }
    expect(violations).toEqual([])
  })

  // PDFs keep their text in compressed streams, split into small pieces, so the
  // scan above cannot see inside them. The site serves the CV as a PDF, and the
  // owner's phone number once went out that way.
  it('finds no forbidden token inside a served PDF', async () => {
    const files = await globby('public/**/*.pdf')
    expect(files.length).toBeGreaterThan(0)
    for (const file of files) {
      const text = pdfText(await readFile(file))
      expect(text).toContain('SUSHAN SUNUWAR')
      expect(tokenize(text).filter((t) => FORBIDDEN_TOKEN_HASHES.has(sha(t)))).toEqual([])
      // A yes or no, so a failure never prints the number into a build log.
      expect(UK_MOBILE.test(text)).toBe(false)
      expect(text).not.toMatch(/\+44\s?\d/)
    }
  })

  it('recognises a mobile number however it is written', () => {
    // Pieced together from Ofcom's range for drama, so this file passes its own rule.
    const rest = '7700' + '900123'
    for (const start of ['0', '+44', '+44 ', '0044 ', '+44 (0)']) {
      expect(UK_MOBILE.test(`Call ${start}${rest} today`)).toBe(true)
    }
    expect(UK_MOBILE.test('+44 7700 ' + '900 123')).toBe(true)
    expect(UK_MOBILE.test('3,600+ users, 5,260 placements, 2026-12-24')).toBe(false)
  })

  it('tokenizes and matches, proven with a sentinel', () => {
    // Proves the tokenize -> hash -> lookup path really fires, using a nonsense
    // sentinel. Never encode a real forbidden term here in any form: a reversible
    // encoding in a public repo defeats the guard entirely.
    const sentinel = 'zzqqxsentinel42'
    const localSet = new Set([sha(sentinel)])
    const tokens = tokenize(`some prose containing ${sentinel} inline.`)
    expect(tokens.some((t) => localSet.has(sha(t)))).toBe(true)
  })

  it('does not match on innocuous prose', () => {
    const localSet = new Set([sha('zzqqxsentinel42')])
    expect(tokenize('React TypeScript Proponent Javra').some((t) => localSet.has(sha(t)))).toBe(false)
  })
})
