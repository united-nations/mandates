/**
 * Text preparation and tokenisation for the paragraph diff.
 */

import type { DiffParagraph, PreparedParagraph } from '#lib/diff/core/types'

/** A leading paragraph number: "12.", "A.", "(a)", "(iv)", "(aa)". */
const LEADING_NUMBER = /^\s*((?:\d{1,3}|[A-Z])\.|\((?:[a-z]{1,2}|[ivxlc]{1,6}|\d{1,3})\))(?:\s+|(?=[A-Z“"‘']))/

/** Masthead, signature and vote-list lines that are not content. Only
 * applied to paragraphs of kind "other". */
const BOILERPLATE = [
  /^distr\.?:/i,
  /^original:\s/i,
  /^(in favour|against|abstaining|absent|non-voting)\s*:/i,
  /^\[?adopted (by|at|without|on)\b/i,
  /^\d+(st|nd|rd|th)\s+(plenary\s+)?meeting\b/i,
  /^agenda items?\s+[\d\w(), and]+$/i,
  /^(resolution|decision) adopted by the\b/i,
  /^[a-z]+(-[a-z]+)?\s+session$/i,
  /^\d{1,2}(\s*[–-]\s*\d{1,2})?\s+[A-Z][a-z]+(\s+\d{4})?\s*([–-]\s*\d{1,2}\s+[A-Z][a-z]+\s+\d{4})?$/,
  /^united nations\s*\|/i,
  /^[A-Z]\/[A-Z0-9/.()\s-]+$/,
]

export function isBoilerplate(text: string) {
  const t = text.trim()
  return t.length === 0 || BOILERPLATE.some((pattern) => pattern.test(t))
}

const QUOTES: [RegExp, string][] = [
  [/[‘’‛′]/g, "'"],
  [/[“”‟″]/g, '"'],
  [/[   ]/g, ' '],
]

/** Collapse whitespace and fold typographic quotes. */
export function normalizeText(text: string) {
  let t = text
  for (const [pattern, to] of QUOTES) t = t.replace(pattern, to)
  return t.replace(/\s+/g, ' ').trim()
}

/** Splits a leading number off the text. */
export function splitNumber(text: string): { number: string | null; text: string } {
  const match = text.match(LEADING_NUMBER)
  if (!match) return { number: null, text: text.trim() }
  return { number: match[1], text: text.slice(match[0].length).trim() }
}

/** Word tokens: letters and digits, with inner joiners kept ("70/1",
 * "COVID-19", "Member's", "14.5"). */
const WORD = /[\p{L}\p{N}]+(?:['’\-./][\p{L}\p{N}]+)*/gu

export function words(text: string): string[] {
  return normalizeText(text).toLowerCase().match(WORD) ?? []
}

/** Display tokens for highlights: words, single punctuation marks and
 * whitespace runs, in order. Joined, they give the text back exactly. */
const DISPLAY = /\s+|[\p{L}\p{N}]+(?:['’\-./][\p{L}\p{N}]+)*|[^\s\p{L}\p{N}]/gu

export interface DisplayToken {
  /** The token as printed. */
  text: string
  /** The comparison key (quotes folded, whitespace as one space). */
  key: string
  isWord: boolean
  isSpace: boolean
}

export function displayTokens(text: string): DisplayToken[] {
  const out: DisplayToken[] = []
  for (const match of text.matchAll(DISPLAY)) {
    const part = match[0]
    const isSpace = /^\s+$/.test(part)
    out.push({
      text: part,
      key: isSpace ? ' ' : normalizeText(part),
      isWord: !isSpace && /[\p{L}\p{N}]/u.test(part),
      isSpace,
    })
  }
  return out
}

/**
 * Turns source paragraphs into comparable ones: drops boilerplate (only in
 * "other" paragraphs, so a preambular "Recalling…" can never be dropped),
 * takes the number out of the text, collapses whitespace.
 */
export function prepare(paragraphs: DiffParagraph[]): PreparedParagraph[] {
  const out: PreparedParagraph[] = []
  for (const p of paragraphs) {
    const clean = p.text.replace(/\s+/g, ' ').trim()
    if (!clean) continue
    if (p.kind === 'other' && isBoilerplate(clean)) continue
    const split = splitNumber(clean)
    const number = p.number?.trim() || split.number
    const text = p.number?.trim() ? (split.number === p.number.trim() ? split.text : clean) : split.text
    if (!text) continue
    out.push({
      id: p.id,
      kind: p.kind,
      number: number || null,
      text,
      level: p.level ?? null,
      group: p.group ?? null,
      words: words(text).length,
    })
  }
  return out
}

const ORDINAL =
  /^((twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)-)?(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth|thirteenth|fourteenth|fifteenth|sixteenth|seventeenth|eighteenth|nineteenth|twentieth|thirtieth|fortieth|fiftieth|sixtieth|seventieth|eightieth|ninetieth|hundredth)$/i
const CARDINAL =
  /^((twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)-)?(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred)$/i
const MONTH =
  /^(january|february|march|april|may|june|july|august|september|october|november|december)$/i

/** True for a lower-case word that is a number, ordinal or month. */
export function isMinorWord(word: string) {
  return /\d/.test(word) || ORDINAL.test(word) || CARDINAL.test(word) || MONTH.test(word)
}

/** True for a token whose change does not change the meaning much: numbers,
 * symbols with numbers, ordinals, months, punctuation. */
export function isMinorToken(token: DisplayToken) {
  if (!token.isWord) return true
  return isMinorWord(token.key)
}
