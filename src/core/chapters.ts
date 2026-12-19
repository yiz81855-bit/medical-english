const rows = [
  [1,'肌肉骨骼系统','The Musculoskeletal System'],
  [40,'消化系统','The Digestive System'],
  [67,'呼吸系统','The Respiratory System'],
  [86,'泌尿系统','The Urinary System'],
  [102,'男性生殖系统','The Male Reproductive System'],
  [114,'女性生殖系统','The Female Reproductive System'],
  [132,'心血管系统','The Cardiovascular System'],
  [155,'感觉器官','The Sense Organs'],
  [179,'神经系统','The Nervous System'],
  [199,'内分泌系统','The Endocrine System'],
  [214,'皮肤','The Skin'],
  [240,'口腔科学','Stomatology'],
  [271,'产科学','Obstetrics'],
  [286,'儿科学','Pediatrics'],
  [306,'精神病学','Psychiatry'],
  [333,'生物学','Biology'],
  [372,'解剖学','Anatomy'],
  [416,'组织胚胎学','Histology and Embryology'],
  [438,'生理学','Physiology'],
  [482,'生物化学','Biochemistry'],
  [546,'免疫学','Immunology'],
  [569,'微生物学','Microbiology'],
  [609,'寄生虫学','Parasitology'],
  [637,'遗传学','Genetics'],
  [684,'病理学','Pathology'],
  [700,'病理生理学','Pathophysiology'],
  [723,'药理学','Pharmacology'],
  [758,'公共卫生学','Public Health'],
] as const

export const bookParts = [
  { id: 1, label: '第一部分 · 身心术语' },
  { id: 2, label: '第二部分 · 基础医学术语' },
] as const
export type BookPart = typeof bookParts[number]['id']
export interface BookChapter {
  number: number; start: number; end: number; title: string; english: string; part: BookPart
}
export const chapters: BookChapter[] = rows.map(([start, title, english], i) => ({
  number: i + 1, start, end: (rows[i+1]?.[0] ?? 805) - 1, title, english, part: i < 15 ? 1 : 2,
}))
export const chapterLabel = (chapter: BookChapter) => `第 ${chapter.number} 章 · ${chapter.title}`
export const chapterForPage = (page: number) => Number.isInteger(page)
  ? chapters.find(chapter => page >= chapter.start && page <= chapter.end) : undefined
export const chapterFromQuery = (query: string | null) => query && /^\d{1,2}$/.test(query)
  ? chapters.find(chapter => chapter.number === Number(query)) : undefined
export const termPageInChapter = (term: { page: number; sourcePages?: number[] }, chapter: BookChapter) =>
  [term.page, ...(term.sourcePages ?? [])].find(page => Number.isInteger(page) && page >= chapter.start && page <= chapter.end)
export const inChapter = (term: { page: number; sourcePages?: number[] }, chapter: BookChapter) =>
  termPageInChapter(term, chapter) !== undefined
