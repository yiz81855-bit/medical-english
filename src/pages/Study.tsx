import { useEffect, useState, useRef } from 'react'
import { ArrowLeft, ArrowRight, Check, Keyboard, Eye, EyeOff, RotateCcw, Repeat2 } from 'lucide-react'
import { estimateReviews, recordReview, setPreferences, type Library } from '../core/db'
import { ratingLabels, subjectName, type RatingIndex, type Term } from '../core/types'
import { Empty, PageHeading, SaveButton, Speak, TermBody } from '../components/shared'

export function Study({ ids, type, library, notify, back, context, selectTerm, toggle }: {
  ids: string[]; type: 'new' | 'review'; library: Library; notify: (s: string) => void
  back: () => void; context?: string; selectTerm: (term: Term) => void; toggle: (id: string) => void
}) {
  const [position, setPosition] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [busy, setBusy] = useState(false)
  const [intervals, setIntervals] = useState<number[]>([])
  const guard = useRef(false)
  const eventId = useRef(crypto.randomUUID())
  const { preferences } = library
  const term = library.terms.find(item => item.id === ids[position])
  const card = term ? library.cards[term.id] : undefined

  useEffect(() => {
    let alive = true
    if (term) estimateReviews(term.id, card, new Date()).then(result => { if (alive) setIntervals(result) }, () => { if (alive) setIntervals([]) })
    return () => { alive = false }
  }, [term, card])

  async function rate(grade: RatingIndex) {
    if (!term || !flipped || guard.current) return
    guard.current = true
    setBusy(true)
    try {
      await recordReview(term.id, grade, eventId.current)
      eventId.current = crypto.randomUUID()
      setFlipped(false)
      setIntervals([])
      setPosition(position + 1)
    } catch (error) { notify(error instanceof Error ? error.message : '保存失败') }
    finally { guard.current = false; setBusy(false) }
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.repeat || event.isComposing ||
        document.querySelector('dialog[open]') || (event.target instanceof HTMLElement && event.target.closest('input,textarea,select,[contenteditable]'))) return
      if (event.code === 'Space' && !(event.target instanceof HTMLElement && event.target.closest('button,a'))) {
        event.preventDefault()
        if (term) setFlipped(value => !value)
      }
      if (flipped && /^[1-4]$/.test(event.key)) {
        event.preventDefault()
        void rate((Number(event.key) - 1) as RatingIndex)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!term) return <><PageHeading english="Study Session" title={type === 'new' ? '学习新词' : '间隔复习'}/>
    <Empty title={position ? '本轮学习完成' : ids.length ? '本轮词条已变更' : '当前没有可学习的卡片'}
      message={position ? `已保存 ${position} 次评分。到期后再来复习。` : '可以返回概览，或者在词库按系统浏览。'}
      action={<button className="button primary" onClick={back}><Check size={16}/> {context ? '返回词库' : '返回概览'}</button>}/></>
  const newToEnglish = preferences.direction === 'zh-en'
  const linked = library.terms.filter(item => term.related.includes(item.id))

  return <div className="study-screen">
    <PageHeading english={type === 'new' ? 'New Terms' : 'Spaced Repetition'} title={type === 'new' ? '学习新词' : '间隔复习'}
      subtitle={context ? `${context} · 先回忆，再翻面。` : '先回忆，再翻面。按这一次的回忆难度评分。'}
      action={<button className="button outline" onClick={back}><ArrowLeft size={16}/> {context ? '返回词库' : '返回概览'}</button>}/>
    <div className="study-workspace">
      <div className="study-toolbar row spread">
        <div className="row"><RotateCcw size={15}/><span>第 {position + 1} / {ids.length} 张</span></div>
        <div className="row"><button className="button quiet" onClick={() => void setPreferences({ direction: newToEnglish ? 'en-zh' : 'zh-en' }).catch(() => notify('设置保存失败。'))}><Repeat2 size={16}/>{newToEnglish ? '中 → 英' : '英 → 中'}</button>
          <button className="icon-button" aria-label={preferences.hideChinese ? '显示中文解释' : '隐藏中文解释'} title={preferences.hideChinese ? '显示中文解释' : '隐藏中文解释'}
            onClick={() => void setPreferences({ hideChinese: !preferences.hideChinese }).catch(() => notify('设置保存失败。'))}>
            {preferences.hideChinese ? <EyeOff size={18}/> : <Eye size={18}/>}</button></div>
      </div>
      <div className="progress-bar"><i style={{ width: `${100 * position / ids.length}%` }}/></div>
      <article className={`panel flashcard ${flipped ? 'is-flipped' : ''}`} key={term.id}>
        <header className="row spread"><span className="pill accent">{subjectName(term.subjects[0])}</span>
          <SaveButton saved={library.statuses[term.id]?.favorite} onClick={() => toggle(term.id)}/></header>
        {!flipped ? <div className="flash-front">
          <button className="flash-term" type="button" aria-label="翻开卡片" onClick={() => setFlipped(true)}>
            <span className={newToEnglish ? '' : 'english'} lang={newToEnglish ? 'zh-CN' : 'en'}>{newToEnglish ? term.zh : term.en}</span>
            {!newToEnglish && term.ipa && <small>{term.ipa}</small>}
          </button>
          {!newToEnglish && <Speak term={term} onError={notify}/>}
          <button className="button outline flip-btn" onClick={() => setFlipped(true)}>显示答案 <kbd>Space</kbd></button>
        </div> : <div className="flash-answer">
          <div className="row term-ipa"><h2 className="english term-title" lang="en">{term.en}</h2><Speak term={term} onError={notify}/></div>
          <span className="muted">{term.ipa || '音标待校对'}</span>
          <TermBody term={term} roots={library.roots} linked={linked} onFollow={selectTerm} showChinese={!preferences.hideChinese}/>
          <button className="text-button" onClick={() => setFlipped(false)}>回到正面 <ArrowRight size={15}/></button>
        </div>}
      </article>
      {flipped && <div className="ratings">{ratingLabels.map((label, index) => <button className={`rating r${index}`} key={label} disabled={busy} onClick={() => void rate(index as RatingIndex)}>
        <kbd>{index + 1}</kbd><b>{label}</b><small>{formatInterval(intervals[index])}</small>
      </button>)}</div>}
      <p className="key-hint"><Keyboard size={15}/> 空格翻面 · 1–4 评分</p>
    </div>
  </div>
}

function formatInterval(duration: number) {
  if (!Number.isFinite(duration)) return '计算中'
  const minutes = Math.max(1, Math.round(duration / 60000))
  if (minutes < 60) return `${minutes} 分钟`
  if (minutes < 1440) return `${Math.round(minutes / 60)} 小时`
  return `${Math.round(minutes / 1440)} 天`
}
