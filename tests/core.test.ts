import assert from 'node:assert/strict'
import test from 'node:test'
import { makePack, readPack, termToMarkdown, toCsv, validatePack } from '../src/core/exchange'
import { createQuiz, matches } from '../src/core/quiz'
import { fsrsModel, makeQueue, nextReview, type ScheduledCard } from '../src/core/scheduler'
import { defaults, type Term } from '../src/core/types'

const term: Term = {
  id: 'test-term', en: 'alpha example', zh: '测试释义', aliases: ['alpha-example'], difficulty: '基础',
  page: 10, subjects: ['cardio'], ipa: '', collocations: ['alpha example, test'], definition: '测试用定义',
  example: 'The alpha example is available.', translation: '例句', parts: [], related: [], note: '内容\n\n第二段',
}

test('FSRS stores an actionable due date and respects new and review limits', async () => {
  const now = new Date('2026-06-07T09:00:00.000Z')
  const { card } = await nextReview(term.id, undefined, 0, now)
  assert.equal(card.dueAt.getTime() - now.getTime(), 60_000)
  const stored: ScheduledCard = { id: term.id, model: fsrsModel, card }
  const cards = { [term.id]: stored }
  assert.equal(makeQueue([term], cards, [], defaults, now.getTime()).due.length, 0)
  assert.equal(makeQueue([term], cards, [], defaults, card.dueAt.getTime()).reviewBatch.length, 1)
  const { card: reviewed } = await nextReview(term.id, stored, 2, card.dueAt)
  assert.ok(reviewed.dueAt > card.dueAt)
  assert.equal(makeQueue([term], {}, [], defaults, now.getTime(), 'respiratory').newBatch.length, 0)
})

test('Markdown and CSV preserve metadata, term meaning, and notes', () => {
  assert.deepEqual(readPack(termToMarkdown(term), 'entry.md').terms[0], term)
  const recovered = readPack(toCsv([term]), 'terms.csv').terms[0]
  assert.deepEqual(recovered.aliases, term.aliases)
  assert.deepEqual(recovered.collocations, term.collocations)
  assert.equal(recovered.page, term.page)
  assert.equal(recovered.note, term.note)
  assert.throws(() => validatePack(makePack([term, { ...term, id: 'duplicate' }])), /重复/)
})

test('context blanks only the source headword and handles accepted spelling variants', () => {
  const [question] = createQuiz([term], [term], [], 'context', {})
  assert.equal(question.prompt, 'The _______ is available.')
  assert.equal(matches(' ALPHA-EXAMPLE ', question), true)
  assert.equal(matches('alpha', question), false)
})

test('a CSV round trip keeps original chapter membership, provenance and formula-like notes', () => {
  const chapterTerm: Term = { ...term, sourcePages: [2, 140], source: { kind: 'epub-ocr-crossmatch', image: 24 }, note: '- 引用原页\n=手写备注' }
  const csv = toCsv([chapterTerm])
  assert.match(csv, /"'- 引用原页/)
  const [copy] = readPack(csv, 'terms.csv').terms
  assert.equal(copy.note, chapterTerm.note)
  assert.deepEqual(copy.sourcePages, chapterTerm.sourcePages)
  assert.deepEqual(copy.source, chapterTerm.source)
  const legacyCsv = 'id,en,zh,ipa,definition,example,translation,subjects,difficulty,page,note,isbn\nlegacy,alpha,测试,,,,,"[""cardio""]",基础,10,旧笔记,978-7-81136-477-4'
  assert.equal(readPack(legacyCsv, 'old.csv').terms[0].note, '旧笔记')
})

test('learn queue prioritizes enhanced cards and supports explicit content filters', () => {
  const full: Term = { ...term, ipa: '/ælfə/', page: 900 }
  const basic: Term = { ...term, id: 'basic', en: 'basic example', definition: '', page: 1 }
  const now = new Date('2026-06-07').getTime()
  assert.deepEqual(makeQueue([basic, full], {}, [], defaults, now).newBatch.map(item => item.id), [full.id, basic.id])
  assert.deepEqual(makeQueue([basic, full], {}, [], defaults, now, undefined, 'basic').newBatch.map(item => item.id), [basic.id])
})

test('daily goals do not cap fresh terms or due reviews, including legacy preferences', async () => {
  const at = Date.now()
  const terms = Array.from({length: 32}, (_, i) => ({...term, id: 'item-' + i}))
  const { card } = await nextReview(term.id, undefined, 0, new Date(at - 120000))
  const cards = { [term.id]: { id: term.id, card, model: fsrsModel } as ScheduledCard }
  const events = Array.from({length: 18}, (_, i) => ({
    at, id: String(i), termId: 'past-' + i, type: i < 6 ? 'new' as const : 'review' as const,
  }))
  const queue = makeQueue([term, ...terms], cards, events, {...defaults, batchSize: undefined}, at)
  assert.equal(queue.learned, 6)
  assert.equal(queue.reviewed, 12)
  assert.equal(queue.newBatch.length, 20)
  assert.ok(!queue.newBatch.includes(term))
  assert.deepEqual(queue.reviewBatch, [term])
  assert.equal(makeQueue(terms, {}, events, {...defaults, batchSize: 30}, at).newBatch.length, 30)
})
