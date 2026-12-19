import { normalize, type StudyPack, type Term } from './types'

const sense = (term: Pick<Term, 'en' | 'zh'>) => normalize(term.en) + '|' + normalize(term.zh)

export function planLocalPack(existing: Term[], pack: StudyPack) {
  const byId = new Map(existing.map(term => [term.id, term]))
  const bySense = new Map(existing.map(term => [sense(term), term.id]))
  const prior = new Map(pack.corrections?.map(item => [item.id, item]) ?? [])
  const terms: Term[] = []
  let added = 0, fixed = 0, linked = 0, enriched = 0, skipped = 0
  for (const next of pack.terms) {
    const current = byId.get(next.id)
    const from = prior.get(next.id)
    let update: Term
    let changedMeaning = false
    let changedPages = false
    let changedAliases = false
    let changedContent = false
    if (!current) {
      update = next
    } else {
      update = current
      if (from && (current.en !== next.en || current.zh !== next.zh)) {
        if (current.en === from.en && current.zh === from.zh && current.page === from.page) {
          update = { ...current, en: next.en, zh: next.zh }
          changedMeaning = true
        } else skipped++
      }
      const sameRecord = current.page === next.page && sense(update) === sense(next)
      if (next.sourcePages?.length && sameRecord) {
        const priorPages = new Set(current.sourcePages ?? [])
        const union = [...new Set([...priorPages, ...next.sourcePages])].sort((a, b) => a - b)
        if (union.length > priorPages.size) {
          update = { ...update, sourcePages: union }
          changedPages = true
        }
      }
      if (next.aliases.length && sameRecord) {
        const addedAliases = new Set(update.aliases.map(normalize))
        const aliases = [...update.aliases]
        for (const alias of next.aliases) {
          const k = normalize(alias)
          if (k && !addedAliases.has(k)) { aliases.push(alias); addedAliases.add(k) }
        }
        if (aliases.length > update.aliases.length) {
          update = { ...update, aliases }
          changedAliases = true
        }
      }
      if (sameRecord) {
        for (const field of ['ipa', 'definition', 'example', 'translation'] as const) {
          if (!update[field].trim() && next[field].trim()) {
            update = { ...update, [field]: next[field] }
            changedContent = true
          }
        }
        for (const field of ['collocations', 'parts', 'related'] as const) {
          if (update[field].length === 0 && next[field].length) {
            update = { ...update, [field]: next[field] }
            changedContent = true
          }
        }
        const subjects = [...new Set([...update.subjects, ...next.subjects])]
        if (subjects.length > update.subjects.length) {
          update = { ...update, subjects }
          changedContent = true
        }
      }
      if (!changedMeaning && !changedPages && !changedAliases && !changedContent) continue
    }
    const before = current && sense(current)
    const after = sense(update)
    const occupied = bySense.get(after)
    if (occupied && occupied !== update.id) { skipped++; continue }
    if (before && bySense.get(before) === update.id) bySense.delete(before)
    bySense.set(after, update.id)
    terms.push(update)
    if (!current) added++
    if (changedMeaning) fixed++
    if (changedPages) linked++
    if (changedContent) enriched++
  }
  return { terms, added, fixed, linked, enriched, skipped }
}
