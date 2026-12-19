import { DefaultScheduler, Rating, State } from 'ts-fsrs'
import { hasFullCard, localDay, matchesDepth, type EntryEvent, type Preferences, type RatingIndex, type StudyDepth, type Subject, type Term } from './types'

export const fsrsModel = 'FSRS-7'
const scheduler = DefaultScheduler({
  version: fsrsModel, desiredRetention: 0.9, enableFuzz: false, allowModelOverride: false,
  learningSteps: ['1m', '10m'], relearningSteps: ['10m'],
})
const grades = [Rating.Again, Rating.Hard, Rating.Good, Rating.Easy] as const
type Scheduler = Awaited<typeof scheduler>
export type FsrsCard = ReturnType<Scheduler['newCard']>
export interface ScheduledCard {
  id: string
  model: typeof fsrsModel
  card: FsrsCard
}

export async function getScheduler() { return scheduler }

export async function nextReview(id: string, existing: ScheduledCard | undefined, index: RatingIndex, now: Date) {
  const engine = await scheduler
  const card = existing?.card ?? engine.newCard({ cardId: id, now })
  return engine.review({ card, grade: grades[index], now })
}

export async function estimateReviews(id: string, existing: ScheduledCard | undefined, now: Date) {
  const engine = await scheduler
  const card = existing?.card ?? engine.newCard({ cardId: id, now })
  return engine.preview({ card, now }).map(({ card: result }) => result.dueAt.getTime() - now.getTime())
}

export function isMastered(entry: ScheduledCard | undefined) {
  return entry?.card.state === State.Review && entry.card.scheduledDays >= 21
}

export function makeQueue(terms: Term[], cards: Record<string, ScheduledCard>, events: EntryEvent[], config: Preferences, now: number, subject?: Subject, depth: StudyDepth = 'all') {
  const recent = events.filter(event => localDay(event.at) === localDay(now))
  const reviewed = recent.filter(event => event.type === 'review').length
  const learned = recent.filter(event => event.type === 'new').length
  const matching = terms.filter(term => (!subject || term.subjects.includes(subject)) && matchesDepth(term, depth))
  const due = matching.filter(term => cards[term.id]?.card.dueAt.getTime() <= now)
    .sort((a, b) => cards[a.id].card.dueAt.getTime() - cards[b.id].card.dueAt.getTime())
  const available = matching.filter(term => !cards[term.id]).sort((a, b) =>
    Number(hasFullCard(b)) - Number(hasFullCard(a)) || a.page - b.page || a.en.localeCompare(b.en))
  return {
    due, available, learned, reviewed,
    reviewBatch: due.slice(0, Math.max(0, config.dailyReview - reviewed)),
    newBatch: available.slice(0, Math.max(0, config.dailyNew - learned)),
  }
}
