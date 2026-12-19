import { db, readLibrary } from './db'
import { makePack, validatePack } from './exchange'
import { fsrsModel, type ScheduledCard } from './scheduler'
import type { EntryEvent, Preferences, TermStatus } from './types'

export async function backup() {
  const library = await db.transaction('r', [db.terms, db.roots, db.cards, db.statuses, db.events, db.settings, db.sources], readLibrary)
  return JSON.stringify({
    format: 'medical-english/backup', version: 1, model: fsrsModel,
    pack: { ...makePack(library.terms, library.roots), pending: library.pending }, preferences: library.preferences,
    cards: Object.values(library.cards), statuses: Object.values(library.statuses), events: library.events,
  }, null, 2)
}

const integer = (value: unknown, minimum = 0, max = Number.MAX_SAFE_INTEGER) =>
  typeof value === 'number' && Number.isInteger(value) && value >= minimum && value <= max

export async function restoreBackup(raw: string) {
  const data = JSON.parse(raw)
  if (data?.format !== 'medical-english/backup' || data.version !== 1 || data.model !== fsrsModel)
    throw new Error('无法识别备份格式或 FSRS 版本。')
  const pack = Array.isArray(data.pack?.terms) && !data.pack.terms.length && Array.isArray(data.pack.roots) && !data.pack.roots.length &&
    data.pack.isbn === makePack([]).isbn ? makePack([]) : validatePack(data.pack)
  const termIds = new Set(pack.terms.map(term => term.id))
  const prefs = data.preferences as Preferences
  if (!prefs || (prefs.batchSize !== undefined && !integer(prefs.batchSize, 1, 100)) || !integer(prefs.dailyNew, 1, 100) || !integer(prefs.dailyReview, 1, 300) ||
    !['system', 'light', 'dark'].includes(prefs.theme) || !['en-zh', 'zh-en'].includes(prefs.direction) || typeof prefs.hideChinese !== 'boolean')
    throw new Error('备份的学习设置有误。')
  if (!Array.isArray(data.cards) || !Array.isArray(data.statuses) || !Array.isArray(data.events))
    throw new Error('备份缺少学习记录。')

  const cards: ScheduledCard[] = data.cards.map((entry: ScheduledCard) => {
    const card = entry?.card
    if (!termIds.has(entry?.id) || entry.model !== fsrsModel || card?.cardId !== entry.id || !card.dueAt ||
      !['new', 'review', 'learning'].includes(card.scheduleStatus) || !integer(card.state, 0, 3) ||
      ![card.stability, card.stabilityFast, card.difficulty].every(value => typeof value === 'number' && Number.isFinite(value)) ||
      ![card.reps, card.lapses, card.learningStep].every(value => integer(value)) || !Number.isFinite(card.scheduledDays))
      throw new Error('备份的卡片状态有误。')
    const dueAt = new Date(card.dueAt)
    const lastReviewAt = card.lastReviewAt ? new Date(card.lastReviewAt) : null
    if (!Number.isFinite(dueAt.getTime()) || (lastReviewAt && !Number.isFinite(lastReviewAt.getTime()))) throw new Error('复习时间格式有误。')
    return { ...entry, card: { ...card, dueAt, lastReviewAt } }
  })
  const statuses: TermStatus[] = data.statuses
  const events: EntryEvent[] = data.events
  if (statuses.some(status => !termIds.has(status?.id) || typeof status.favorite !== 'boolean' || !integer(status.wrong) || !integer(status.consecutiveCorrect)) ||
    events.some(event => typeof event?.id !== 'string' || !termIds.has(event.termId) || !integer(event.at) ||
      !['new', 'review', 'correct', 'wrong'].includes(event.type)) ||
    [cards, statuses, events].some(items => new Set(items.map(item => item.id)).size !== items.length))
    throw new Error('备份含有重复或无效的学习记录。')
  await db.transaction('rw', [db.terms, db.roots, db.cards, db.statuses, db.events, db.settings, db.sources], async () => {
    await Promise.all([db.terms.clear(), db.roots.clear(), db.cards.clear(), db.statuses.clear(), db.events.clear(), db.sources.clear()])
    await db.terms.bulkAdd(pack.terms)
    await db.roots.bulkAdd(pack.roots)
    await db.cards.bulkAdd(cards)
    await db.statuses.bulkAdd(statuses)
    await db.events.bulkAdd(events)
    if (pack.pending) await db.sources.put({ id: 'book', pending: pack.pending })
    await db.settings.put({ id: 'app', preferences: prefs })
  })
}
