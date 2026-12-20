import { useCallback, useEffect, useRef, useState } from 'react'
import { Activity, ArrowLeft, ArrowRight, Bookmark, BookOpen, Braces, ChartNoAxesColumnIncreasing, ChevronRight, CircleHelp, Command, Download, FileText, House, Menu, Moon, Pencil, RotateCcw, Search, Settings2, Stethoscope, Sun, Upload, WifiOff, X } from 'lucide-react'
import { blankLibrary, importLocalPack, importPack, libraryChanges, setPreferences, toggleFavorite, type Library } from './core/db'
import { download, makePack, readPack, termToMarkdown, validatePack } from './core/exchange'
import { makeQueue } from './core/scheduler'
import { chapterFromQuery, chapterLabel, inChapter, type BookChapter } from './core/chapters'
import { isbn, normalize, subjectName, subjects, type PendingTerm, type StudyDepth, type Subject, type Term } from './core/types'
import { Empty, PortalDialog, SearchInput, TermBody, TermHeader } from './components/shared'
import { Home } from './pages/Home'
import { LibraryPage, searchTerms, TermsList } from './pages/Library'
import { RootsPage, StatsPage } from './pages/Modules'
import { Quiz } from './pages/Quiz'
import { ReadingPage } from './pages/Reading'
import { Settings, type InstallEvent } from './pages/Settings'
import { Study } from './pages/Study'

const sections = [
  { label: '学习', items: [
    ['home', '学习概览', House], ['library', '医学词库', BookOpen], ['study', '间隔复习', RotateCcw],
    ['quiz', '专项练习', CircleHelp], ['notebook', '生词本', Bookmark],
  ] as const },
  { label: '阅读与拓展', items: [
    ['roots', '词根词缀', Braces], ['cases', '临床病例', Stethoscope], ['literature', '文献英语', FileText],
  ] as const },
  { label: '个人', items: [
    ['stats', '学习记录', ChartNoAxesColumnIncreasing], ['settings', '偏好与数据', Settings2],
  ] as const },
]
const localPackUrl = new URL('local-study-pack.json', new URL(import.meta.env.BASE_URL, location.origin)).href
const onLocalhost = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
const currentPath = () => location.hash.replace(/^#\/?/, '') || 'home'

export function App() {
  const [library, setLibrary] = useState<Library>(blankLibrary)
  const [ready, setReady] = useState(false)
  const [storeError, setStoreError] = useState(false)
  const [path, setPath] = useState(currentPath)
  const [now, setNow] = useState(Date.now())
  const [dialog, setDialog] = useState<'search' | 'import' | 'pending' | 'new-term' | undefined>()
  const [pending, setPending] = useState<PendingTerm[]>([])
  const [pendingQuery, setPendingQuery] = useState('')
  const [pendingLimit, setPendingLimit] = useState(40)
  const [termId, setTermId] = useState<string>()
  const [showEditor, setShowEditor] = useState(false)
  const [mobileNav, setMobileNav] = useState(false)
  const [compactNav, setCompactNav] = useState(() => matchMedia('(max-width: 850px)').matches)
  const [query, setQuery] = useState('')
  const [toast, setToast] = useState('')
  const [localPack, setLocalPack] = useState(false)
  const [loadingPack, setLoadingPack] = useState(false)
  const [online, setOnline] = useState(navigator.onLine)
  const [prefersDark, setPrefersDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches)
  const [standalone, setStandalone] = useState(matchMedia('(display-mode: standalone)').matches)
  const [install, setInstall] = useState<InstallEvent | null>(null)
  const [session, setSession] = useState<{ key: string; ids: string[]; type: 'new' | 'review'; backTo: string; context?: string; subject?: Subject; chapter?: BookChapter; depth: StudyDepth; fromLibrary: boolean }>()
  const file = useRef<HTMLInputElement>(null)
  const menuTrigger = useRef<HTMLButtonElement>(null)
  const navRegion = useRef<HTMLElement>(null)
  const toastTimer = useRef(0)
  const importLock = useRef(false)
  const [route, queryString] = path.split('?')
  const [page, child] = route.split('/')
  const params = new URLSearchParams(queryString)
  const selectedChapter = page === 'library' ? chapterFromQuery(params.get('chapter')) || undefined : undefined
  const selectedSubject = !selectedChapter ? subjects.find(subject => subject[0] === params.get('subject'))?.[0] : undefined
  const term = library.terms.find(item => item.id === termId)
  const title = sections.flatMap(section => [...section.items]).find(item => item[0] === page)?.[1] ?? '学习概览'
  const dark = library.preferences.theme === 'dark' || (library.preferences.theme === 'system' && prefersDark)

  const notify = useCallback((message: string) => {
    setToast(message)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(''), 4300)
  }, [])

  useEffect(() => {
    const changes = libraryChanges().subscribe({
      next: result => { setLibrary(result); setReady(true); setNow(Date.now()) },
      error: () => { setStoreError(true); setReady(true) },
    })
    const changePage = () => {
      setPath(currentPath()); setMobileNav(false); setDialog(undefined); setTermId(undefined); setShowEditor(false)
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
    const onConnection = () => setOnline(navigator.onLine)
    const onInstall = (event: Event) => { event.preventDefault(); setInstall(event as InstallEvent) }
    const onInstalled = () => { setInstall(null); setStandalone(true) }
    window.addEventListener('hashchange', changePage)
    window.addEventListener('online', onConnection); window.addEventListener('offline', onConnection)
    window.addEventListener('beforeinstallprompt', onInstall); window.addEventListener('appinstalled', onInstalled)
    const tick = window.setInterval(() => setNow(Date.now()), 15000)
    if (onLocalhost) void fetch(localPackUrl, { method: 'HEAD' }).then(response => {
      setLocalPack(response.ok && response.headers.get('x-local-medical-pack') === 'true')
    }).catch(() => undefined)
    return () => {
      changes.unsubscribe(); window.clearInterval(tick); window.clearTimeout(toastTimer.current)
      window.removeEventListener('hashchange', changePage)
      window.removeEventListener('online', onConnection); window.removeEventListener('offline', onConnection)
      window.removeEventListener('beforeinstallprompt', onInstall); window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => setPrefersDark(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#20201e' : '#f8f7f4')
  }, [dark])
  useEffect(() => {
    const media = matchMedia('(max-width: 850px)')
    const onChange = () => { setCompactNav(media.matches); setMobileNav(false) }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])
  useEffect(() => {
    if (compactNav && mobileNav) navRegion.current?.querySelector<HTMLAnchorElement>('a[aria-current="page"], a')?.focus()
  }, [compactNav, mobileNav])

  const openSearch = useCallback(() => { setTermId(undefined); setShowEditor(false); setQuery(''); setDialog('search') }, [])
  useEffect(() => {
    function quickSearch(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); openSearch() }
      if (event.key === 'Escape' && mobileNav) { setMobileNav(false); menuTrigger.current?.focus() }
    }
    window.addEventListener('keydown', quickSearch)
    return () => window.removeEventListener('keydown', quickSearch)
  }, [mobileNav, openSearch])

  function go(target: string) {
    setMobileNav(false)
    if (target !== currentPath()) location.hash = '/' + target
  }
  function subjectPath(subject?: Subject) { go(subject ? `library?subject=${subject}` : 'library') }
  function chapterPath(chapter?: number) { go(chapter ? `library?chapter=${chapter}` : 'library') }
  function start(type: 'new' | 'review', subject?: Subject, chapter?: BookChapter, depth: StudyDepth = 'all', fromLibrary = false) {
    if (!library.terms.length) { setDialog('import'); return }
    const pool = chapter ? library.terms.filter(term => inChapter(term, chapter)) : library.terms
    const queue = makeQueue(pool, library.cards, library.events, library.preferences, Date.now(), subject, depth)
    const terms = type === 'new' ? queue.newBatch : queue.reviewBatch
    const context = chapter ? chapterLabel(chapter) : subject ? subjectName(subject) : fromLibrary ? '医学词库' : undefined
    window.scrollTo(0, 0)
    setSession({ type, subject, chapter, depth, fromLibrary, key: crypto.randomUUID(), ids: terms.map(item => item.id),
      backTo: chapter ? `library?chapter=${chapter.number}` : subject ? `library?subject=${subject}` : fromLibrary ? 'library' : 'home', context })
    go('study')
  }

  function openTerm(item: Term) { setDialog(undefined); setShowEditor(false); setTermId(item.id) }
  function openTermId(id: string) { const item = library.terms.find(record => record.id === id); if (item) openTerm(item) }
  function save(id: string) {
    void toggleFavorite(id).catch(error => notify(error instanceof Error ? error.message : '保存收藏失败。'))
  }
  async function loadFiles(files: File[]) {
    if (!files.length || importLock.current) return
    importLock.current = true
    setLoadingPack(true)
    try {
      if (files.some(item => item.size > 25 * 1024 * 1024)) throw new Error('单个词库文件应小于 25 MB。')
      const packs = await Promise.all(files.map(async item => readPack(await item.text(), item.name)))
      if (packs.some(pack => pack.pending || pack.corrections)) {
        if (packs.length !== 1) throw new Error('请选择一份原书整理包单独导入。')
        await applyBookPack(packs[0])
        return
      }
      const combined = validatePack(makePack(packs.flatMap(pack => pack.terms), packs.flatMap(pack => pack.roots)))
      await importPack(combined)
      notify(`已导入或更新 ${combined.terms.length} 个词条。`)
      setDialog(undefined)
    } catch (error) { notify(error instanceof Error ? error.message : '无法读取词库文件。') }
    finally { importLock.current = false; setLoadingPack(false) }
  }
  async function readLocalPack() {
    const response = await fetch(localPackUrl, { cache: 'no-store' })
    if (!response.ok || response.headers.get('x-local-medical-pack') !== 'true') throw new Error('本机词库当前无法读取，请手动选择词库文件。')
    return validatePack(await response.json())
  }
  async function showPending() {
    try {
      const items = library.pending.length ? library.pending : (await readLocalPack()).pending ?? []
      setPending(items); setPendingQuery(''); setPendingLimit(40); setDialog('pending')
    } catch (error) { notify(error instanceof Error ? error.message : '读取待核片段失败。') }
  }
  async function applyBookPack(pack: Awaited<ReturnType<typeof readLocalPack>>) {
    const { added, fixed, linked, enriched, skipped, rootsAdded } = await importLocalPack(pack)
    const updates = [rootsAdded ? `新增 ${rootsAdded} 项词根词缀` : '', added ? `已导入 ${added} 个词条` : '', fixed ? `已校正 ${fixed} 个词条` : '', linked ? `已补齐 ${linked} 个词的章节` : '',
      enriched ? `已补齐 ${enriched} 个词的学习字段` : '', skipped ? `保留 ${skipped} 个本地词条` : ''].filter(Boolean)
    notify(updates.length ? updates.join('，') + '。' : '本机词库已经是当前版本。')
    setDialog(undefined)
  }
  async function loadLocal() {
    if (importLock.current) return
    importLock.current = true
    setLoadingPack(true)
    try {
      await applyBookPack(await readLocalPack())
    } catch (error) { notify(error instanceof Error ? error.message : '导入失败。') }
    finally { importLock.current = false; setLoadingPack(false) }
  }

  const showImport = () => setDialog('import')
  const matchingPending = pending.filter(item => !pendingQuery.trim() || `${item.en} ${item.preview} ${item.page}`.toLowerCase().includes(pendingQuery.trim().toLowerCase()))
  const due = makeQueue(library.terms, library.cards, library.events, library.preferences, now)
  const wrongPool = library.terms.filter(item => library.statuses[item.id]?.wrong > 0 && library.statuses[item.id].consecutiveCorrect < 2)

  let main
  if (!ready) main = <div className="loading">正在打开本机学习空间…</div>
  else if (storeError) main = <Empty title="无法打开本机存储" message="检查浏览器是否允许本站使用 IndexedDB，然后重新打开学习空间。"/>
  else if (page === 'library' || page === 'notebook') main = <LibraryPage key={page} library={library} subject={selectedSubject} changeSubject={subjectPath} chapter={selectedChapter} changeChapter={chapterPath}
    filter={page === 'library' ? 'all' : params.get('view') === 'wrong' ? 'wrong' : 'saved'} load={showImport} go={go}
    start={(type, depth) => start(type, selectedSubject, selectedChapter, depth, true)} openTerm={openTerm} save={save}
    add={() => setDialog('new-term')}/>
  else if (page === 'study') main = session ? <Study key={session.key} ids={session.ids} type={session.type} library={library} notify={notify}
    context={session.context} subject={session.subject} chapter={session.chapter} depth={session.depth} now={now}
    more={kind => start(kind, session.subject, session.chapter, session.depth, session.fromLibrary)} back={() => { setSession(undefined); go(session.backTo) }} selectTerm={openTerm} toggle={save}/> : <Empty title="开始间隔复习"
      message={library.terms.length ? `有 ${due.due.length} 张卡片到期，每轮最多复习 ${library.preferences.dailyReview} 张。` : '导入词库后，即可回顾到期卡片。'}
      action={<button className="button primary" onClick={() => start('review')}>开始复习 <ArrowRight size={16}/></button>}/>
  else if (page === 'quiz') main = <Quiz key={path} library={library} termSets={params.get('view') === 'wrong' ? wrongPool : library.terms}
    wrongOnly={params.get('view') === 'wrong'} go={go} notify={notify} openTerm={openTerm}/>
  else if (page === 'roots') main = <RootsPage library={library} openTerm={openTerm} load={showImport}/>
  else if (page === 'cases' || page === 'literature') main = <ReadingPage kind={page} id={child} library={library} go={go} openTerm={openTerm}/>
  else if (page === 'stats') main = <StatsPage library={library} now={now} openTerm={openTerm}/>
  else if (page === 'settings') main = <Settings library={library} load={showImport} notify={notify} install={install} standalone={standalone}/>
  else main = <Home notify={notify} library={library} now={now} go={go} start={start} load={showImport} openTerm={openTermId}/>

  const searchResults = query.trim() ? searchTerms(library.terms, query).slice(0, 12) : []
  return <div className="app-shell">
    <a className="skip-link" href="#main" onClick={event => { event.preventDefault(); document.getElementById('main')?.focus() }}>跳转到主要内容</a>
    {mobileNav && <button className="nav-overlay" aria-label="关闭菜单" onClick={() => { setMobileNav(false); menuTrigger.current?.focus() }}/>}
    <aside id="study-navigation" ref={navRegion} inert={compactNav && !mobileNav} className={`sidebar ${mobileNav ? 'open' : ''}`}>
      <a className="brand" href="#/home" onClick={() => setMobileNav(false)} aria-label="Medical English 首页"><span className="mark"><Activity size={23}/></span>
        <span><b lang="en">Medical English</b><small>医学英语工作台</small></span></a>
      <nav aria-label="主导航">{sections.map(section => <div className="nav-group" key={section.label}>
        <div className="nav-label">{section.label}</div>
        {section.items.map(([id, name, Icon]) => <a key={id} href={`#/${id}`} onClick={() => {
          setMobileNav(false); if (id === 'study') setSession(undefined)
        }} className={page === id ? 'active' : ''} aria-current={page === id ? 'page' : undefined}><Icon size={18} strokeWidth={1.75}/>
          <span>{name}</span>{id === 'study' && due.due.length > 0 && <small className="nav-count">{due.due.length}</small>}</a>)}
      </div>)}</nav>
      <div className="sidebar-end"><span className="storage-indicator"/><span>本地学习空间<small>记录保存在当前设备</small></span></div>
    </aside>
    <div className="workspace">
      <header className="topbar">
        <div className="row">
          <button ref={menuTrigger} className="icon-button menu-trigger" onClick={() => setMobileNav(value => !value)} aria-label="打开菜单"
            aria-controls="study-navigation" aria-expanded={mobileNav}><Menu size={21}/></button>
          <div className="breadcrumb"><span>学习空间</span><ChevronRight size={13}/><b>{title}</b></div>
        </div>
        <div className="row header-actions">
          {!online && <span className="offline-label" title="离线模式"><WifiOff size={17}/></span>}
          <button className="top-search" aria-label="搜索医学术语" onClick={openSearch}><Search size={17}/><span>搜索医学术语</span><kbd><Command size={11}/> K</kbd></button>
          <button className="icon-button theme-button" aria-label="切换深浅色" title="切换深浅色" onClick={() => void setPreferences({ theme: dark ? 'light' : 'dark' }).catch(() => notify('设置保存失败。'))}>
            {dark ? <Sun size={18}/> : <Moon size={18}/>}</button>
          <button className="profile" aria-label="个人偏好" title="个人偏好" onClick={() => go('settings')}>ME</button>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="content">{main}</main>
    </div>
    {dialog === 'search' && <PortalDialog title="全局查词" onClose={() => setDialog(undefined)}>
      <div className="dialog-content"><div className="search-field search-dialog"><Search size={18}/><SearchInput value={query} change={setQuery} autoFocus/></div>
        {searchResults.length ? <TermsList terms={searchResults} library={library} openTerm={openTerm} save={save}/> :
          <p className="dialog-help">{query ? '没有匹配的词条。' : '输入英文术语、拼写变体或中文医学释义。'}</p>}</div>
    </PortalDialog>}
    {dialog === 'pending' && <PortalDialog title="待核片段" onClose={() => setDialog('import')}>
      <div className="dialog-content pending-panel">
        <p className="muted">保留原书页码，供核对时搜索。</p>
        <div className="search-field search-dialog"><Search size={17}/><SearchInput value={pendingQuery} placeholder="检索英文、中文或页码"
          change={value => { setPendingQuery(value); setPendingLimit(40) }}/></div>
        <p className="muted">{matchingPending.length} 条待核片段</p>
        <ul>{matchingPending.slice(0, pendingLimit).map((item, i) => <li key={`${item.page}-${item.en}-${i}`}>
          <b lang="en">{item.en}</b><span>{item.preview || '释义待确认'}</span><small>第 {item.page} 页 · {item.reason}</small></li>)}</ul>
        {matchingPending.length > pendingLimit && <button className="button outline" onClick={() => setPendingLimit(n => n + 40)}>显示更多</button>}
      </div>
    </PortalDialog>}
    {dialog === 'import' && <PortalDialog title="导入本地词库" onClose={() => { if (!loadingPack) setDialog(undefined) }}>
      <div className="dialog-text"><span className="metric-icon clay"><Upload size={20}/></span>
        <p>选择《医学英语词汇学习手册（第 2 版）》的本地整理包，或导入本站导出的 JSON、CSV、Markdown 文件。</p>
        <p>同 ID 的词条会更新，原有的学习进度会保留。</p></div>
      <div className="row dialog-actions">
        {localPack && <button className="button primary" disabled={loadingPack} onClick={() => void loadLocal()}>载入本机词库 <ArrowRight size={16}/></button>}
        {(localPack || library.pending.length > 0) && <button className="button quiet" disabled={loadingPack} onClick={() => void showPending()}>查看待核片段</button>}
        <button className={`button ${localPack ? 'outline' : 'primary'}`} disabled={loadingPack} onClick={() => file.current?.click()}><Upload size={16}/> 选择文件</button></div>
      <input hidden ref={file} type="file" accept=".json,.csv,.md" multiple onChange={event => {
        void loadFiles(Array.from(event.target.files ?? [])); event.target.value = ''
      }}/>
    </PortalDialog>}
    {dialog === 'new-term' && <PortalDialog wide title="添加原书词条" onClose={() => setDialog(undefined)}>
      <TermEditor close={() => setDialog(undefined)} notify={notify} subject={selectedSubject} chapter={selectedChapter}/>
    </PortalDialog>}
    {term && <PortalDialog wide title={showEditor ? '编辑本地词条' : '词条详情'} onClose={() => { setTermId(undefined); setShowEditor(false) }}>
      {showEditor ? <TermEditor key={term.id} term={term} close={() => setShowEditor(false)} notify={notify}/> : <div className="dialog-content term-details">
        <TermHeader term={term} saved={library.statuses[term.id]?.favorite} save={() => save(term.id)} notify={notify}/>
        <TermBody term={term} roots={library.roots} linked={library.terms.filter(item => term.related.includes(item.id))} onFollow={openTerm}/>
        <div className="row term-actions"><button type="button" className="button outline" onClick={() => setShowEditor(true)}><Pencil size={15}/> 编辑本地词条</button>
          <button type="button" className="button outline" onClick={() => download(`${term.id}.md`, termToMarkdown(term))}><Download size={16}/> Obsidian Markdown</button></div></div>}
    </PortalDialog>}
    {toast && <div className="toast" role="status">{toast}<button className="icon-button" aria-label="关闭提示" onClick={() => setToast('')}><X size={16}/></button></div>}
  </div>
}

function TermEditor({ term, close, notify, subject, chapter }: {
  term?: Term; close: () => void; notify: (s: string) => void; subject?: Subject; chapter?: BookChapter
}) {
  const [draft, setDraft] = useState<Term>(() => term ?? {
    id: `personal-${crypto.randomUUID()}`, en: '', zh: '', ipa: '', definition: '', example: '', translation: '',
    collocations: [], aliases: [], parts: [], related: [], subjects: subject ? [subject] : [], page: chapter?.start ?? 0, difficulty: '进阶',
  })
  const [busy, setBusy] = useState(false)
  const fields = [
    ['en', '英文术语'], ['zh', '中文释义'], ['ipa', '音标'], ['definition', '概念解释'],
    ['example', '英文临床例句'], ['translation', '例句中文翻译'], ['note', '我的笔记'],
  ] as const
  return <form className="dialog-content term-editor" onSubmit={async event => {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    try {
      const record = { ...draft, en: draft.en.trim(), zh: draft.zh.trim(), collocations: draft.collocations.map(value => value.trim()).filter(Boolean) }
      await importPack(validatePack({ format: 'medical-english/terms', version: 1, isbn, terms: [record], roots: [] }))
      notify(term ? '本地词条已更新。' : `已添加 ${normalize(record.en)}。`); close()
    } catch (error) { notify(error instanceof Error ? error.message : '词条保存失败。') }
    finally { setBusy(false) }
  }}>
    {!term && <div className="term-editor-meta"><label>原书页码<input type="number" min={1} max={900} value={draft.page || ''} required
      onChange={event => setDraft({ ...draft, page: Number(event.target.value) })}/></label>
      <label>学科<select value={draft.subjects[0] ?? ''} required onChange={event => setDraft({ ...draft, subjects: [event.target.value as Subject] })}>
        <option value="">选择学科</option>{subjects.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label></div>}
    {fields.map(([key, label], i) => <label key={key}>{label}{i < 3 ? <input value={draft[key] ?? ''} required={i < 2}
      onChange={event => setDraft({ ...draft, [key]: event.target.value })}/> : <textarea value={draft[key] ?? ''} rows={2}
      onChange={event => setDraft({ ...draft, [key]: event.target.value })}/>}</label>)}
    <label>临床搭配（每行一条）<textarea rows={2} value={draft.collocations.join('\n')} onChange={event => setDraft({ ...draft, collocations: event.target.value.split('\n') })}/></label>
    <div className="row"><button type="button" className="button outline" onClick={close}><ArrowLeft size={15}/> 返回</button>
      <button className="button primary" type="submit" disabled={busy}>保存词条</button></div>
  </form>
}
