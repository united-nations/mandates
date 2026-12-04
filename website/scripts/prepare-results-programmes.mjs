// Snapshot of the Results site's Secretariat programme structure, for the
// "Across the sites" links (Mandates -> Results). Results does the same in the
// other direction (results/scripts/prepare-secretariat-mandates.mjs).
//
// Usage (from website/): node scripts/prepare-results-programmes.mjs ../../results
// Reads <results>/data/ppb-2027.json and writes
// src/data/results-programmes-2027.json with the source digest. Only ids,
// codes, names, sections, subprogramme numbers and the main priority area are
// kept; matching happens at run time in src/lib/results-programmes.ts.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const [resultsRoot = '../../results'] = process.argv.slice(2)
const sourcePath = 'data/ppb-2027.json'
const bytes = readFileSync(resolve(resultsRoot, sourcePath))
const source = JSON.parse(bytes)
assert.equal(source.edition, 2027, 'Unexpected Results budget edition')
assert(Array.isArray(source.entities) && source.entities.length > 0)

// The alias table of results/scripts/prepare-secretariat-mandates.mjs:
// Results entity id -> names the Mandate Registry uses for that entity.
// Copied, not inferred; keep in step with Results.
const aliases = {
  'asm-aqmt': ['ASMT'],
  eo: ['Ethics Office', 'UNEO'],
  ombud: ['UNOMS'],
  sweo: ['UNSDG-SWEO', 'UNSDG SWEO'],
  'osrsg-caac': ['SRSG-CAAC'],
  'osrsg-svc': ['SRSG-SVC'],
  'osrsg-vac': ['SRSG-VAC'],
  unyo: ['UN Youth'],
  rcs: ['RC system'],
  'gom-cyprus': ['OSASG-Cyprus'],
}

const snapshot = {
  edition: source.edition,
  source: {
    repository: 'https://github.com/united-nations/results',
    file: sourcePath,
    sha256: createHash('sha256').update(bytes).digest('hex'),
  },
  preparedAt: new Date().toISOString(),
  aliases,
  entities: source.entities.map((entity) => ({
    id: entity.id,
    code: entity.code,
    name: entity.name,
    names: [...new Set(entity.overview.map((section) => section.name))],
    mainPriority: entity.mainPriority,
    sections: [
      ...new Set(
        [
          ...entity.overview,
          ...entity.subprogrammes.flatMap((programme) => programme.sections),
        ].map((content) => content.section)
      ),
    ],
    subprogrammes: entity.subprogrammes.map((programme) => ({
      id: programme.id,
      number: programme.number,
      name: programme.name,
      sections: [
        ...new Set(programme.sections.map((section) => section.section)),
      ],
    })),
  })),
}
writeFileSync(
  'src/data/results-programmes-2027.json',
  `${JSON.stringify(snapshot, null, 2)}\n`
)
process.stdout.write(
  `Results ${snapshot.edition}: ${snapshot.entities.length} entities, ${snapshot.entities.reduce((n, e) => n + e.subprogrammes.length, 0)} subprogrammes.\n`
)
