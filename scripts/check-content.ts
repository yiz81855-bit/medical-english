import { readFileSync } from 'node:fs'
import { validatePack } from '../src/core/exchange'
import { articles, cases } from '../src/data/readings'
import { hasFullCard } from '../src/core/types'

const ids = new Set<string>()
for (const entry of [...articles, ...cases]) {
  if (ids.has(entry.id) || !entry.paragraphs.length || entry.correct < 0 || entry.correct >= entry.options.length ||
    !entry.paragraphs.every(part => part.en && part.zh)) throw new Error(`阅读材料不完整或重复：${entry.id}`)
  ids.add(entry.id)
}

if (process.argv[2]) {
  const pack = validatePack(JSON.parse(readFileSync(process.argv[2], 'utf8')))
  const termIds = new Set(pack.terms.map(term => term.id))
  const rootIds = new Set(pack.roots.map(root => root.id))
  for (const term of pack.terms) {
    if (term.related.some(id => !termIds.has(id)) || term.parts.some(id => !rootIds.has(id))) throw new Error(`未解析的词条或词素引用：${term.id}`)
  }
  console.log(`Checked ${pack.terms.length} terms (${pack.terms.filter(hasFullCard).length} full cards), ${pack.roots.length} word elements, and ${pack.pending?.length ?? 0} pending fragments`)
}
console.log(`Checked ${ids.size} reading exercises`)
