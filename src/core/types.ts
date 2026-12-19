export const subjects = [
  ['cardio', '心血管系统', 'Cardiovascular'],
  ['respiratory', '呼吸系统', 'Respiratory'],
  ['neuro', '神经系统', 'Neurology'],
  ['digestive', '消化系统', 'Gastrointestinal'],
  ['renal', '泌尿系统', 'Renal & Urinary'],
  ['musculoskeletal', '肌肉骨骼系统', 'Musculoskeletal'],
  ['anatomy', '人体解剖学', 'Anatomy'],
  ['physiology', '生理学与病理生理学', 'Physiology'],
  ['pathology', '病理学', 'Pathology'],
  ['pharmacology', '药理学', 'Pharmacology'],
  ['diagnostics', '诊断学', 'Diagnostics'],
  ['imaging', '医学影像学', 'Medical Imaging'],
  ['endocrine', '内分泌系统', 'Endocrinology'],
  ['hematology', '血液系统', 'Hematology'],
  ['infectious', '感染性疾病', 'Infectious Diseases'],
  ['surgery', '外科学', 'Surgery'],
  ['pediatrics', '儿科学', 'Pediatrics'],
  ['interview', '常用临床问诊', 'Clinical Interview'],
  ['literature', '医学文献高频词汇', 'Research English'],
] as const

export type Subject = typeof subjects[number][0]
export type Theme = 'system' | 'light' | 'dark'
export type Direction = 'en-zh' | 'zh-en'
export type TermFilter = 'all' | 'saved' | 'wrong'
export type StudyDepth = 'all' | 'full' | 'basic'
export const book = '医学英语词汇学习手册（第 2 版）'
export const isbn = '978-7-81136-477-4'
export const subjectName = (id: Subject) => subjects.find(subject => subject[0] === id)?.[1] ?? id

export interface Term {
  id: string
  en: string
  zh: string
  ipa: string
  definition: string
  collocations: string[]
  example: string
  translation: string
  parts: string[]
  related: string[]
  aliases: string[]
  subjects: Subject[]
  difficulty: '基础' | '进阶' | '专业'
  frequency?: '高频' | '常见' | '专科常见'
  page: number
  sourcePages?: number[]
  source?: { kind: string; image?: number; chapter?: number }
  note?: string
}

export function hasFullCard(term: Term) {
  return Boolean(term.ipa.trim() && term.definition.trim() && term.collocations.some(item => item.trim()) &&
    term.example.trim() && term.translation.trim())
}

export function matchesDepth(term: Term, depth: StudyDepth) {
  return depth === 'all' || (depth === 'full') === hasFullCard(term)
}

export interface Root {
  id: string
  label: string
  zh: string
  kind: '词根' | '前缀' | '后缀'
  note: string
  page: number
}
export interface LocalCorrection { id: string; en: string; zh: string; page: number }
export interface PendingTerm { en: string; preview: string; page: number; reason: string }

export interface StudyPack {
  format: 'medical-english/terms'
  version: 1
  isbn: string
  terms: Term[]
  roots: Root[]
  corrections?: LocalCorrection[]
  pending?: PendingTerm[]
}

export const ratingLabels = ['陌生', '模糊', '熟悉', '轻松'] as const
export type RatingIndex = 0 | 1 | 2 | 3
export interface Preferences {
  batchSize?: number
  dailyNew: number
  dailyReview: number
  theme: Theme
  direction: Direction
  hideChinese: boolean
}
export const defaults: Preferences = { batchSize: 20, dailyNew: 6, dailyReview: 12, theme: 'system', direction: 'en-zh', hideChinese: false }

export interface TermStatus {
  id: string
  favorite: boolean
  wrong: number
  consecutiveCorrect: number
}
export interface EntryEvent {
  id: string
  at: number
  termId: string
  type: 'new' | 'review' | 'correct' | 'wrong'
  mode?: string
  answer?: string
  grade?: RatingIndex
  fsrsLog?: object
}

export function normalize(value: string) {
  return value.normalize('NFKC').trim().toLowerCase().replace(/[‘’]/g, "'").replace(/[‐‑–—]/g, '-').replace(/\s+/g, ' ')
}

export function localDay(timestamp: number) {
  const date = new Date(timestamp)
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].join('-')
}

export function statusFor(id: string): TermStatus {
  return { id, favorite: false, wrong: 0, consecutiveCorrect: 0 }
}
