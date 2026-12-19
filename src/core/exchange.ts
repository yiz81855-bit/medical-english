import Papa from 'papaparse'
import { parse, stringify } from 'yaml'
import { isbn, normalize, subjects, type Root, type StudyPack, type Term } from './types'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

const textFields = ['id', 'en', 'zh', 'ipa', 'definition', 'example', 'translation'] as const
const listFields = ['collocations', 'parts', 'related', 'aliases', 'subjects'] as const
const columns = [...textFields, ...listFields, 'difficulty', 'frequency', 'page', 'sourcePages', 'source', 'note', 'isbn']
const formulaPrefix = /^'*[=+\-@\t\r]/
const knownSubjects = new Set<string>(subjects.map(subject => subject[0]))
const shortId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function validatePack(data: unknown): StudyPack {
  const pack = data as StudyPack
  assert(pack && pack.format === 'medical-english/terms' && pack.version === 1 && pack.isbn === isbn,
    '文件版本或 ISBN 不匹配。本词库使用《医学英语词汇学习手册（第 2 版）》。')
  assert(Array.isArray(pack.terms) && pack.terms.length > 0 && pack.terms.length <= 20000 && Array.isArray(pack.roots),
    '词库文件应包含 1–20,000 条有效记录。')
  const ids = new Set<string>()
  const senses = new Set<string>()
  for (const term of pack.terms) {
    assert(term && textFields.every(key => typeof term[key] === 'string'), '词条文本字段格式有误。')
    assert(shortId.test(term.id) && term.en.trim() && term.zh.trim(), '词条 ID、英文和中文释义必填。')
    assert(Number.isInteger(term.page) && term.page > 0 && term.page <= 900, `请核对「${term.en}」的正文页码。`)
    assert(term.sourcePages === undefined || (Array.isArray(term.sourcePages) && term.sourcePages.length <= 150 && term.sourcePages.every(p => Number.isInteger(p) && p > 0 && p <= 900)), `请核对「${term.en}」的其他原书页码。`)
    const origin = term.source
    assert(origin === undefined || (origin && typeof origin === 'object' && typeof origin.kind === 'string' && origin.kind.length > 0 &&
      [origin.image, origin.chapter].every(value => value === undefined || (Number.isInteger(value) && value > 0))), `「${term.en}」的来源记录有误。`)
    assert(listFields.every(key => Array.isArray(term[key]) && term[key].every(item => typeof item === 'string')), `「${term.en}」的列表字段格式有误。`)
    assert(term.subjects.length && term.subjects.every(subject => knownSubjects.has(subject)), `「${term.en}」的学科有误。`)
    assert(['基础', '进阶', '专业'].includes(term.difficulty), `「${term.en}」的难度有误。`)
    assert(!term.frequency || ['高频', '常见', '专科常见'].includes(term.frequency), `「${term.en}」的频率标注有误。`)
    assert(term.note === undefined || typeof term.note === 'string', '笔记格式有误。')
    const sense = normalize(term.en) + '|' + normalize(term.zh)
    assert(!ids.has(term.id) && !senses.has(sense), `重复词条或 ID「${term.en}」。`)
    ids.add(term.id)
    senses.add(sense)
  }
  const roots = new Set<string>()
  for (const root of pack.roots) {
    assert(root && typeof root.id === 'string' && shortId.test(root.id) && typeof root.label === 'string' &&
      typeof root.zh === 'string' && typeof root.note === 'string' && ['词根', '前缀', '后缀'].includes(root.kind) &&
      Number.isInteger(root.page) && root.page > 0 && root.page <= 900 && !roots.has(root.id), '词素数据有误或重复。')
    roots.add(root.id)
  }
  if (pack.corrections !== undefined) {
    assert(Array.isArray(pack.corrections) && pack.corrections.length <= pack.terms.length, '校对记录格式有误。')
    const seen = new Set<string>()
    for (const item of pack.corrections) {
      assert(item && ids.has(item.id) && !seen.has(item.id) && typeof item.en === 'string' && typeof item.zh === 'string' && Number.isInteger(item.page) && item.page > 0 && item.page <= 900, '校对记录缺少原词条。')
      seen.add(item.id)
    }
  }
  if (pack.pending !== undefined) {
    assert(Array.isArray(pack.pending) && pack.pending.length <= 20000, '待核清单格式有误。')
    for (const item of pack.pending) assert(item && typeof item.en === 'string' && typeof item.preview === 'string' && typeof item.reason === 'string' && Number.isInteger(item.page) && item.page > 0 && item.page <= 900, '待核片段格式有误。')
  }
  return pack
}

export function makePack(terms: Term[], roots: Root[] = []): StudyPack {
  return { format: 'medical-english/terms', version: 1, isbn, terms, roots }
}

export function termToMarkdown(term: Term) {
  const { note, ...fields } = term
  const details = [
    [term.zh, term.ipa].filter(Boolean).join(' · '),
    `原书页码：${[term.page, ...(term.sourcePages ?? [])].join('、')}`,
    term.definition && '## 概念解释\n\n' + term.definition,
    !!term.collocations.length && '## 临床搭配\n\n' + term.collocations.map(item => '- ' + item).join('\n'),
    term.example && '## 临床例句\n\n' + [term.example, term.translation].filter(Boolean).join('\n\n'),
    !!term.related.length && '## 关联词条\n\n' + term.related.map(id => `[[${id}]]`).join(' · '),
  ].filter(Boolean)
  return '---\n' + stringify({ schema: 'medical-english/term-v1', isbn, ...fields }) + '---\n\n# ' + term.en +
    '\n\n' + details.join('\n\n') + '\n\n## 笔记\n\n' + (note ?? '') + '\n'
}

export function toCsv(terms: Term[]) {
  return '\uFEFF' + Papa.unparse(terms.map(term => ({
    ...term, isbn, sourcePages: term.sourcePages ? JSON.stringify(term.sourcePages) : '',
    source: term.source ? JSON.stringify(term.source) : '',
    ...Object.fromEntries(listFields.map(field => [field, JSON.stringify(term[field])])),
  })), { columns, escapeFormulae: formulaPrefix })
}

export function readPack(contents: string, fileName: string): StudyPack {
  if (/\.md$/i.test(fileName)) {
    const input = contents.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
    const split = /^---\n([\s\S]+?)\n---\n([\s\S]*)$/.exec(input)
    assert(split, 'Markdown 文件缺少 YAML 属性。请从词库导出示例格式。')
    const data = parse(split[1], { maxAliasCount: 0 }) as Term & { schema: string; isbn: string }
    assert(data?.schema === 'medical-english/term-v1' && data.isbn === isbn, '无法识别 Markdown 的格式或 ISBN。')
    const { schema: _schema, isbn: _isbn, ...term } = data
    term.note = split[2].match(/(?:^|\n)## 笔记\n+([\s\S]*)$/)?.[1].trim() ?? ''
    return validatePack(makePack([term]))
  }
  if (/\.csv$/i.test(fileName)) {
    const result = Papa.parse<Record<string, string>>(contents, { header: true, skipEmptyLines: 'greedy' })
    assert(!result.errors.length && result.data.length && result.data.every(row => row.isbn === isbn),
      'CSV 格式有误或缺少指定 ISBN。请使用本站的导出模板。')
    const terms = result.data.map(row => {
      const { isbn: _isbn, sourcePages, source, ...fields } = row
      const term = { ...fields, page: Number(row.page),
        sourcePages: sourcePages ? JSON.parse(sourcePages) : undefined,
        source: source ? JSON.parse(source) : undefined }
      if (result.meta.fields?.includes('sourcePages')) {
        for (const key of [...textFields, 'note'] as const) {
          const value = row[key]
          if (value?.startsWith("'") && formulaPrefix.test(value.slice(1))) Object.assign(term, { [key]: value.slice(1) })
        }
      }
      for (const key of listFields) Object.assign(term, { [key]: JSON.parse(row[key] || '[]') })
      return term as unknown as Term
    })
    return validatePack(makePack(terms))
  }
  return validatePack(JSON.parse(contents))
}

export function download(filename: string, text: string, mime = 'text/plain;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([text], { type: mime }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
