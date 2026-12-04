// Snapshot of the two sister sites' UN System organizations, for the links
// of the System directory (Mandates -> Results, Mandates -> Open UN).
//
// Usage (from website/):
//   node scripts/prepare-system-links.mjs ../../results ../../open
// Reads, at the committed HEAD of each repository (never the working tree):
//   <results>/data/system-entities.json      Results Organizations cards
//   <open>/public/data/entity-spending-2025.json  Open UN organizations (CEB)
//   <open>/public/data/entities.json          UN System Chart grouping
// and writes src/data/system-links.json. Matching is by exact code only (the
// CEB short name that Results and Open both use); no match, no link.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'

const [resultsRoot = '../../results', openRoot = '../../open'] =
  process.argv.slice(2)
const year = 2025
const git = (root, ...args) =>
  execFileSync('git', ['-C', root, ...args], { encoding: 'utf8' })
const commit = (root) => git(root, 'rev-parse', 'HEAD').trim()
function readAtHead(root, file, repository) {
  const text = git(root, 'show', `HEAD:${file}`)
  return {
    data: JSON.parse(text),
    source: {
      repository,
      commit: commit(root),
      file,
      sha256: createHash('sha256').update(text).digest('hex'),
    },
  }
}

const results = readAtHead(
  resultsRoot,
  'data/system-entities.json',
  'https://github.com/united-nations/results'
)
const spending = readAtHead(
  openRoot,
  `public/data/entity-spending-${year}.json`,
  'https://github.com/united-nations/transparency'
)
const chart = readAtHead(
  openRoot,
  'public/data/entities.json',
  'https://github.com/united-nations/transparency'
)
assert.equal(results.data.year, year, 'Unexpected Results snapshot year')
const organizations = JSON.parse(
  readFileSync('src/data/un-system-airtable.json', 'utf8')
).organizations
assert(organizations.length > 0)

const resultsByCode = new Map(results.data.entities.map((e) => [e.code, e]))
const openRows = spending.data.filter((row) => row.source === 'ceb')
const openByCode = new Map(openRows.map((row) => [row.entity, row]))
const chartByCode = new Map(chart.data.map((e) => [e.entity, e]))

const entries = {}
for (const { code } of organizations) {
  const onResults = resultsByCode.get(code)
  const onOpen = openByCode.get(code)
  const goals = onResults
    ? Object.entries(onResults.sdgSpending)
        .map(([goal, amount]) => [Number(goal), amount])
        .filter(([, amount]) => amount > 0)
        .sort((a, b) => b[1] - a[1])
    : []
  const goalTotal = goals.reduce((sum, [, amount]) => sum + amount, 0)
  entries[code] = {
    systemGrouping: chartByCode.get(code)?.system_grouping || null,
    results: onResults
      ? {
          category: onResults.category,
          primaryGoal: onResults.primarySdg,
          // Shares of its Goal-coded expenditure, largest first.
          goals: goals.map(([goal, amount]) => [
            goal,
            Math.round((amount / goalTotal) * 1000) / 1000,
          ]),
        }
      : null,
    open: onOpen ? { expenditure: onOpen.amount } : null,
  }
}

const snapshot = {
  year,
  sources: {
    results: results.source,
    openExpenditure: spending.source,
    openChart: chart.source,
  },
  organizations: entries,
}
writeFileSync(
  'src/data/system-links.json',
  `${JSON.stringify(snapshot, null, 2)}\n`
)
const count = (key) =>
  Object.values(entries).filter((entry) => entry[key]).length
const unmatched = (key) =>
  Object.entries(entries)
    .filter(([, entry]) => !entry[key])
    .map(([code]) => code)
process.stdout.write(
  [
    `${organizations.length} organizations in this registry.`,
    `Results: ${count('results')} matched; unmatched: ${unmatched('results').join(', ')}.`,
    `Open UN: ${count('open')} matched; unmatched: ${unmatched('open').join(', ')}.`,
    `UN System Chart grouping: ${count('systemGrouping')} found; not found: ${unmatched('systemGrouping').join(', ')}.`,
    '',
  ].join('\n')
)
