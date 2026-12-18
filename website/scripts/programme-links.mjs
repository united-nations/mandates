// Result counts per budget location of the proposed programme budget 2027
// (A/81/6), from the cross-site programme links of results.un.org.
//
// The results site publishes, for each section, office and subprogramme, its
// mandates (this site), 2025 expenditure (Open UN) and results, keyed among
// others by this site's budget-location row ids (`byMandatesRow`). This site
// needs only the results: a slim copy with {count, href} per row id goes to
// src/lib/data/programme-results-2027.json, with the sha256 of the source.
//
// Usage (from website/):
//   node scripts/programme-links.mjs <path-or-url>          write the slim file
//   node scripts/programme-links.mjs <path-or-url> --check  fail if it is stale
// The source is served at https://results.un.org/data/programme-links-2027.json.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'

export const SOURCE_URL =
  'https://results.un.org/data/programme-links-2027.json'
export const OUTPUT = new URL(
  '../src/lib/data/programme-results-2027.json',
  import.meta.url
)
const RESULTS_HOST = 'https://results.un.org/'
// This site's row kind → the results site's level.
const LEVEL = {
  section: 'section',
  entity: 'office',
  subprogramme: 'subprogramme',
}

export const sha256 = (bytes) =>
  createHash('sha256').update(bytes).digest('hex')

/** Hash of the results map as written, so that hand edits fail the tests. */
export const resultsDigest = (results) => sha256(JSON.stringify(results))

/** Slim, deterministic projection of the source bytes. Fails on any surprise. */
export function slimProgrammeLinks(bytes) {
  const source = JSON.parse(Buffer.from(bytes).toString('utf8'))
  assert.equal(source.edition, 2027, 'Unexpected programme links edition')
  assert.ok(
    source.rows && source.byMandatesRow,
    'Missing rows or byMandatesRow'
  )
  const results = {}
  for (const id of Object.keys(source.byMandatesRow).sort()) {
    const path = JSON.parse(id)
    assert.ok(
      Array.isArray(path) && path[0] === 'stream' && path[1] === 'ppb',
      `Not a PPB row id: ${id}`
    )
    const kind = path[path.length - 2]
    assert.ok(kind in LEVEL, `Unexpected row kind ${kind}: ${id}`)
    const keys = source.byMandatesRow[id]
    assert.ok(Array.isArray(keys) && keys.length > 0, `No rows for ${id}`)
    for (const key of keys) assert.ok(source.rows[key], `Missing row ${key}`)
    const preferred = keys.filter(
      (key) => source.rows[key].level === LEVEL[kind]
    )
    const chosen = keys.length === 1 ? keys : preferred
    assert.equal(
      chosen.length,
      1,
      `Ambiguous rows for ${id}: ${keys.join(', ')}`
    )
    const row = source.rows[chosen[0]]
    if (!row.results) continue
    const { count, href } = row.results
    assert.ok(
      Number.isInteger(count) && count >= 0,
      `Bad result count for ${id}`
    )
    assert.ok(
      typeof href === 'string' && href.startsWith(RESULTS_HOST),
      `Bad results link for ${id}`
    )
    results[id] = { count, href }
  }
  assert.ok(Object.keys(results).length > 0, 'No result counts')
  return {
    source: {
      url: SOURCE_URL,
      sha256: sha256(bytes),
      edition: source.edition,
      budgetVersion: 'ppb2027',
    },
    resultsSha256: resultsDigest(results),
    results,
  }
}

async function readSource(location) {
  if (/^https?:\/\//.test(location)) {
    const response = await fetch(location)
    if (!response.ok) throw new Error(`${location} returned ${response.status}`)
    return Buffer.from(await response.arrayBuffer())
  }
  return readFile(location)
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [location, flag] = process.argv.slice(2)
  if (!location || (flag && flag !== '--check'))
    throw new Error(
      'Usage: node scripts/programme-links.mjs <path-or-url> [--check]'
    )
  const text = `${JSON.stringify(slimProgrammeLinks(await readSource(location)), null, 2)}\n`
  if (flag === '--check') {
    assert.equal(
      await readFile(OUTPUT, 'utf8'),
      text,
      'Stale programme results; rerun node scripts/programme-links.mjs <source>'
    )
    process.stdout.write('Programme results match the source.\n')
  } else {
    await writeFile(OUTPUT, text)
    process.stdout.write(`Wrote ${OUTPUT.pathname}\n`)
  }
}
