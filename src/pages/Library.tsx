import { useMemo, useState } from 'react'
import { ArrowRight, Bookmark, BookOpen, Plus, Search, SlidersHorizontal, Upload } from 'lucide-react'
import { chapterLabel, chapters, inChapter, termPageInChapter, type BookChapter } from '../core/chapters'
import { type Library as LibraryData } from '../core/db'
import { hasFullCard, matchesDepth, normalize, subjectName, subjects, type StudyDepth, type Subject, type Term, type TermFilter } from '../core/types'
import { Empty, PageHeading, SaveButton, SearchInput, SubjectIcon } from '../components/shared'

function searchScore(term: Term, query: string) {
  const keys = [term.en, term.zh, ...term.aliases].map(normalize)
  if (keys.includes(query)) return 3
  if (keys.some(key => key.startsWith(query))) return 2
  return keys.some(key => key.includes(query)) || normalize(term.definition).includes(query) ? 1 : 0
}

export function searchTerms(terms: Term[], raw: string) {
  const query = normalize(raw)
  return terms.map(term => ({ term, score: query ? searchScore(term, query) : 1 }))
    .filter(item => item.score)
    .sort((a, b) => b.score - a.score || Number(hasFullCard(b.term)) - Number(hasFullCard(a.term)) || a.term.en.localeCompare(b.term.en))
    .map(item => item.term)
}

export function TermsList({ terms, library, openTerm, save, chapter }: {
  terms: Term[]; library: LibraryData; openTerm: (term: Term) => void; save: (id: string) => void; chapter?: BookChapter
}) {
  return <div className="panel terms-list">{terms.map(term => <div className="term-row" key={term.id}>
    <button type="button" className="term-entry" onClick={() => openTerm(term)}>
      <span className="metric-icon sand"><SubjectIcon id={term.subjects[0]} size={17}/></span>
      <span className="term-entry-text"><b lang="en">{term.en}</b><small>{term.zh}{hasFullCard(term) && <span className="term-complete"> · 完整卡</span>}</small></span>
      <span className="term-entry-meta">{chapter ? `第 ${termPageInChapter(term, chapter) ?? term.page} 页` : subjectName(term.subjects[0])}</span><ArrowRight size={16}/></button>
    <SaveButton saved={library.statuses[term.id]?.favorite} onClick={() => save(term.id)}/>
  </div>)}</div>
}

export function LibraryPage({ library, subject, changeSubject, chapter, changeChapter, openTerm, save, load, start, go, filter, add }: {
  library: LibraryData; subject?: Subject; changeSubject: (value?: Subject) => void; chapter?: BookChapter; changeChapter: (value?: number) => void;
  openTerm: (term: Term) => void; save: (id: string) => void; load: () => void; add: () => void; start: (type: 'new' | 'review', depth: StudyDepth) => void;
  go: (path: string) => void; filter: TermFilter
}) {
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(50)
  const [depth, setDepth] = useState<StudyDepth>('all')
  const isLibrary = filter === 'all'
  const pool = useMemo(() => library.terms.filter(term => {
    if (chapter && !inChapter(term, chapter)) return false
    if (!chapter && subject && !term.subjects.includes(subject)) return false
    const status = library.statuses[term.id]
    if (filter === 'saved' && !status?.favorite) return false
    if (filter === 'wrong' && !(status?.wrong && status.consecutiveCorrect < 2)) return false
    return true
  }), [library, chapter, subject, filter])
  const selected = useMemo(() => {
    const terms = searchTerms(pool.filter(term => !isLibrary || matchesDepth(term, depth)), query)
    if (filter === 'wrong' && !query.trim()) terms.sort((a, b) => (library.statuses[b.id]?.wrong ?? 0) - (library.statuses[a.id]?.wrong ?? 0))
    return terms
  }, [pool, query, isLibrary, depth, filter, library.statuses])
  const fullCount = pool.filter(hasFullCard).length

  return <>
    <PageHeading english={chapter?.english ?? (isLibrary ? 'Medical Lexicon' : 'My Notebook')} title={chapter ? chapterLabel(chapter) : isLibrary ? '医学词库' : '生词本'}
      subtitle={chapter ? `原书第 ${chapter.start}–${chapter.end} 页，搜索范围限本章。` : isLibrary ? '按原书章节浏览，并按英文、中文或拼写变体搜索。' : '收藏想记住的词，集中练习还不熟悉的义项。'}
      action={isLibrary ? <div className="row page-actions"><button className="button outline" onClick={load}><Upload size={17}/> 导入词库</button>
        <button className="button outline" onClick={add}><Plus size={17}/> 添加原书词条</button></div> :
        filter === 'wrong' && <button className="button primary" onClick={() => go('quiz?view=wrong')}>练习错词 <ArrowRight size={16}/></button>}/>
    {!isLibrary && <div className="tabs">
      <button className={filter === 'saved' ? 'active' : ''} onClick={() => go('notebook')}><Bookmark size={16}/> 收藏</button>
      <button className={filter === 'wrong' ? 'active' : ''} onClick={() => go('notebook?view=wrong')}><BookOpen size={16}/> 错词</button>
    </div>}
    <div className="library-tools">
      <div className="search-field"><Search size={17}/><SearchInput value={query} change={value => { setQuery(value); setLimit(50) }}/></div>
      {isLibrary && <label className="row selector"><BookOpen size={15}/><select aria-label="筛选原书章节" value={chapter?.number ?? ''} onChange={event => {
        changeChapter(event.target.value ? Number(event.target.value) : undefined); setLimit(50)
      }}><option value="">全书章节</option>{chapters.map(item => <option key={item.number} value={item.number}>{chapterLabel(item)}</option>)}</select></label>}
      {isLibrary && !chapter && <label className="row selector"><SlidersHorizontal size={15}/><select aria-label="筛选学科" value={subject ?? ''} onChange={event => {
        changeSubject((event.target.value || undefined) as Subject | undefined); setLimit(50)
      }}><option value="">全部学科</option>{subjects.map(([id, name]) => <option key={id} value={id}>{name} ({library.terms.filter(term => term.subjects.includes(id)).length})</option>)}</select></label>}
    </div>
    {isLibrary && library.terms.length > 0 && <div className="tabs depth-tabs" aria-label="卡片内容筛选">
      {([
        ['all', '全部', pool.length], ['full', '完整卡片', fullCount], ['basic', '基础释义', pool.length - fullCount],
      ] as const).map(([id, label, count]) => <button type="button" aria-pressed={depth === id} className={depth === id ? 'active' : ''} key={id}
        onClick={() => { setDepth(id); setLimit(50) }}>{label}<span>{count}</span></button>)}
    </div>}
    <div className="row spread result-count"><span>{selected.length} 个词条{subject ? ` · ${subjectName(subject)}` : ''}</span>
      {isLibrary && selected.length > 0 && <div className="row"><button className="text-button" onClick={() => start('new', depth)}>{chapter ? '学习本章新词' : subject ? '学习本系统新词' : '学习新词'}</button>
        <button className="text-button" onClick={() => start('review', depth)}>{chapter ? '复习本章' : subject ? '复习本系统' : '复习当前范围'}</button></div>}
    </div>
    {selected.length ? <TermsList terms={selected.slice(0, limit)} library={library} openTerm={openTerm} save={save} chapter={chapter}/> :
      <Empty title={isLibrary ? (library.terms.length ? '没有匹配词条' : '导入你的医学词库') : filter === 'saved' ? '还没有收藏' : '暂无待巩固的错词'}
        message={isLibrary ? (library.terms.length ? '试试其他关键词，或切换章节查看。' : '选择本机的词库包。导入内容保存在当前浏览器。') : '学习时收藏词条，答错的词会自动记录。'}
        action={isLibrary && !library.terms.length && <button className="button primary" onClick={load}><Upload size={17}/> 选择词库文件</button>}/>}
    {selected.length > limit && <button className="button outline more" onClick={() => setLimit(limit + 50)}>继续加载</button>}
  </>
}
