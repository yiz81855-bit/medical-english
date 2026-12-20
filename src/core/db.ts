import Dexie, { liveQuery, type EntityTable } from 'dexie'
import { estimateReviews, fsrsModel, getScheduler, nextReview, type ScheduledCard } from './scheduler'
import { defaults, statusFor, type EntryEvent, type PendingTerm, type Preferences, type RatingIndex, type Root, type StudyPack, type Term, type TermStatus } from './types'
import { normalize } from './types'
import { planLocalPack } from './local-pack'

class StudyDatabase extends Dexie {
  terms!: EntityTable<Term, 'id'>
  roots!: EntityTable<Root, 'id'>
  cards!: EntityTable<ScheduledCard, 'id'>
  statuses!: EntityTable<TermStatus, 'id'>
  events!: EntityTable<EntryEvent, 'id'>
  settings!: EntityTable<{ id: string; preferences: Preferences }, 'id'>
  sources!: EntityTable<{ id: string; pending: PendingTerm[] }, 'id'>
  constructor() {
    super('clinical-medical-english')
    this.version(1).stores({ terms: 'id,en', roots: 'id', cards: 'id', statuses: 'id', events: 'id,at,termId', settings: 'id' })
    this.version(2).stores({ sources: 'id' })
  }
}
export const db = new StudyDatabase()

export async function readLibrary() {
  const [terms, roots, cards, statuses, events, settings, source] = await Promise.all([
    db.terms.toArray(), db.roots.toArray(), db.cards.toArray(), db.statuses.toArray(), db.events.orderBy('at').reverse().toArray(), db.settings.get('app'), db.sources.get('book'),
  ])
  return {
    terms, roots, events, pending: source?.pending ?? [],
    cards: Object.fromEntries(cards.map(card => [card.id, card])),
    statuses: Object.fromEntries(statuses.map(status => [status.id, status])),
    preferences: { ...defaults, ...settings?.preferences },
  }
}
export type Library = Awaited<ReturnType<typeof readLibrary>>
export const libraryChanges = () => liveQuery(() => db.transaction('r', [db.terms, db.roots, db.cards, db.statuses, db.events, db.settings, db.sources], readLibrary))
export const blankLibrary: Library = { terms: [], roots: [], events: [], pending: [], cards: {}, statuses: {}, preferences: defaults }

export async function setPreferences(patch: Partial<Preferences>) {
  await db.transaction('rw', db.settings, async () => {
    const existing = await db.settings.get('app')
    await db.settings.put({ id: 'app', preferences: { ...defaults, ...existing?.preferences, ...patch } })
  })
}

export async function toggleFavorite(id: string) {
  await db.transaction('rw', [db.terms, db.statuses], async () => {
    if (!await db.terms.get(id)) throw new Error('请先导入该词条。')
    const current = await db.statuses.get(id) ?? statusFor(id)
    await db.statuses.put({ ...current, favorite: !current.favorite })
  })
}

export async function recordReview(id: string, grade: RatingIndex, eventId: string) {
  await getScheduler()
  await db.transaction('rw', [db.cards, db.events, db.terms], async () => {
    if (await db.events.get(eventId)) return
    if (!await db.terms.get(id)) throw new Error('请先导入该词条。')
    const previous = await db.cards.get(id)
    const now = new Date()
    if (previous && previous.card.dueAt.getTime() > now.getTime()) throw new Error('这张卡片已安排下次复习。')
    const { card, revlog } = await nextReview(id, previous, grade, now)
    await db.cards.put({ id, model: fsrsModel, card })
    await db.events.add({ id: eventId, at: now.getTime(), type: previous ? 'review' : 'new', grade, termId: id, fsrsLog: revlog })
  })
}

export async function recordAnswer(id: string, mode: string, answer: string, correct: boolean, eventId: string) {
  await db.transaction('rw', [db.terms, db.events, db.statuses], async () => {
    if (await db.events.get(eventId)) return
    if (!await db.terms.get(id)) throw new Error('请先导入该词条。')
    const status = await db.statuses.get(id) ?? statusFor(id)
    status.wrong += correct ? 0 : 1
    status.consecutiveCorrect = correct ? status.consecutiveCorrect + 1 : 0
    await db.statuses.put(status)
    await db.events.add({ id: eventId, at: Date.now(), type: correct ? 'correct' : 'wrong', mode, answer, termId: id })
  })
}

export async function importPack(pack: StudyPack) {
  await db.transaction('rw', [db.terms, db.roots], async () => {
    const records = new Map((await db.terms.toArray()).map(term => [term.id, term]))
    const terms = pack.terms.map(term => {
      const previous = records.get(term.id)
      return { ...term, sourcePages: term.sourcePages ?? previous?.sourcePages, source: term.source ?? previous?.source,
        note: term.note ?? previous?.note }
    })
    for (const term of terms) records.set(term.id, term)
    const ids = new Map<string, string>()
    for (const term of records.values()) {
      const key = normalize(term.en) + '|' + normalize(term.zh)
      const prior = ids.get(key)
      if (prior && prior !== term.id) throw new Error(`重复义项「${term.en}」，请沿用现有词条 ID。`)
      ids.set(key, term.id)
    }
    await db.terms.bulkPut(terms)
    if (pack.roots.length) await db.roots.bulkPut(pack.roots)
  })
}

export async function importLocalPack(pack: StudyPack) {
  return db.transaction('rw', [db.terms, db.roots, db.sources], async () => {
    const result = planLocalPack(await db.terms.toArray(), pack)
    if (result.terms.length) await db.terms.bulkPut(result.terms)
    let rootsAdded = 0
    if (pack.roots.length) {
      const roots = new Set((await db.roots.toArray()).map(root => root.id))
      const additions = pack.roots.filter(root => !roots.has(root.id))
      rootsAdded = additions.length
      if (additions.length) await db.roots.bulkAdd(additions)
    }
    if (pack.pending) await db.sources.put({ id: 'book', pending: pack.pending })
    return { ...result, rootsAdded }
  })
}

export async function saveTerm(term: Term, isbn: string) {
  await importPack({ format: 'medical-english/terms', version: 1, isbn, terms: [term], roots: [] })
}

export { estimateReviews }
