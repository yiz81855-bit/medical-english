import { normalize, type Root, type Term, type TermStatus } from './types'

export const quizModes = [
  ['en-zh', '英选中', '根据英文选中文义项'],
  ['zh-en', '中选英', '根据中文选英文术语'],
  ['spelling', '术语拼写', '回忆并输入完整术语'],
  ['context', '临床填空', '根据句意补出重点术语'],
  ['root', '词根辨析', '根据词素选择含义'],
  ['contrast', '易混辨析', '区分临床意义相近的术语'],
] as const
export type QuizMode = typeof quizModes[number][0]
export interface Question {
  term: Term
  prompt: string
  answer: string
  options?: string[]
  accepted: string[]
  hint?: string
}

function shuffled<T>(input: T[]) {
  const items = [...input]
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[items[i], items[j]] = [items[j], items[i]]
  }
  return items
}

export function matches(answer: string, question: Question) {
  const clean = (text: string) => normalize(text).replace(/[- ]+/g, ' ')
  return question.accepted.some(option => clean(option) === clean(answer))
}

export function createQuiz(terms: Term[], all: Term[], roots: Root[], mode: QuizMode, statuses: Record<string, TermStatus>) {
  const candidates = shuffled(terms).sort((a, b) =>
    (statuses[b.id]?.wrong ?? 0) - 2 * (statuses[b.id]?.consecutiveCorrect ?? 0) -
    (statuses[a.id]?.wrong ?? 0) + 2 * (statuses[a.id]?.consecutiveCorrect ?? 0))
  const usedRoots = new Set<string>()
  const questions: Question[] = []
  for (const term of candidates) {
    if (questions.length === 8) break
    const aliases = [term.en, ...term.aliases]
    if (mode === 'spelling') {
      questions.push({ term, prompt: term.zh, answer: term.en, accepted: aliases, hint: term.definition })
      continue
    }
    if (mode === 'context') {
      const escaped = term.en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const pattern = new RegExp(`\\b${escaped}\\b`, 'i')
      if (pattern.test(term.example)) questions.push({ term, prompt: term.example.replace(pattern, '_______'), answer: term.en, accepted: aliases })
      continue
    }
    if (mode === 'root') {
      const root = roots.find(item => term.parts.includes(item.id) && !usedRoots.has(item.id))
      if (!root) continue
      const alternatives = [...new Set(shuffled(roots).map(item => item.zh))].filter(value => value !== root.zh).slice(0, 3)
      if (!alternatives.length) continue
      usedRoots.add(root.id)
      questions.push({ term, prompt: root.label, answer: root.zh, accepted: [root.zh], options: shuffled([root.zh, ...alternatives]) })
      continue
    }
    if (mode === 'contrast') {
      const related = all.find(candidate => term.related.includes(candidate.id) && candidate.zh !== term.zh &&
        candidate.en !== term.en && !aliases.includes(candidate.en))
      if (related && term.definition) questions.push({ term, prompt: term.definition, answer: term.en,
        accepted: [term.en], options: shuffled([term.en, related.en]) })
      continue
    }
    const english = mode === 'zh-en'
    const answer = english ? term.en : term.zh
    const related = shuffled(all.filter(item => item.id !== term.id && item.en !== term.en && item.zh !== term.zh))
      .sort((a, b) => Number(b.subjects.some(s => term.subjects.includes(s))) - Number(a.subjects.some(s => term.subjects.includes(s))))
    const options = [...new Set(related.map(item => english ? item.en : item.zh))].filter(item => item !== answer).slice(0, 3)
    if (options.length) questions.push({ term, prompt: english ? term.zh : term.en, answer, accepted: [answer], options: shuffled([answer, ...options]) })
  }
  return questions
}
