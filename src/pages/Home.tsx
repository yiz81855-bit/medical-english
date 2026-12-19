import { useState } from 'react'
import { ArrowDownRight, ArrowRight, ArrowUpRight, Bookmark, BookOpen, CalendarDays, CircleCheck, Clock3, History, Layers3, Plus, Play, RotateCcw, Sparkles, Target } from 'lucide-react'
import { setPreferences, type Library } from '../core/db'
import { isMastered, makeQueue } from '../core/scheduler'
import { bookParts, chapterForPage, chapterLabel, chapters, type BookPart } from '../core/chapters'
import { hasFullCard } from '../core/types'
import { SectionHeading, relativeDate } from '../components/shared'
import heart from '../assets/heart.webp'

export function Home({ library, now, go, start, notify, load, openTerm }: {
  library: Library; now: number; go: (page: string) => void
  notify: (message: string) => void
  start: (kind: 'new' | 'review') => void; load: () => void; openTerm: (id: string) => void
}) {
  const { terms, cards, statuses, events, preferences } = library
  const queue = makeQueue(terms, cards, events, preferences, now)
  const size = preferences.batchSize ?? 20
  const full = terms.filter(hasFullCard).length
  const saved = Object.values(statuses).filter(item => item.favorite).length
  const learned = terms.filter(term => isMastered(cards[term.id])).length
  const wrong = Object.values(statuses).filter(item => item.wrong > 0 && item.consecutiveCorrect < 2).length
  const date = new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' }).format(now)
  const recent = events.slice(0, 3)
  const hasTerms = !!terms.length
  const [part, setPart] = useState<BookPart>(1)
  const counts = new Map<number, { total: number; studied: number }>()
  for (const term of terms) {
    const memberships = new Set([term.page, ...(term.sourcePages ?? [])].map(page => chapterForPage(page)?.number))
    for (const number of memberships) {
      if (!number) continue
      const count = counts.get(number) ?? { total: 0, studied: 0 }
      count.total += 1
      if (cards[term.id]) count.studied += 1
      counts.set(number, count)
    }
  }

  return <>
    <div className="welcome">
      <div><div className="eyebrow"><ActivityMark/> 学习空间</div><h1>学习概览</h1><p>按《医学英语词汇学习手册（第 2 版）》章节积累术语。</p></div>
      <span className="date-label"><CalendarDays size={16}/>{date}</span>
    </div>
    <div className="hero-grid">
      <section className="hero">
        <div className="hero-orbit" aria-hidden="true"><span/><span/><i/><b/></div>
        <img className="heart" src={heart} alt="" width="690" height="690"/>
        <div className="hero-content"><div className="hero-label"><span/> DAILY PRACTICE</div>
          <h2>从一个术语，<br/>读懂一个病例。</h2>
          <p>{hasTerms ? '优先安排到期卡片和带例句的新词。' : '导入本地词库，开始你的第一组医学英语卡片。'}</p>
          <button className="button hero-button" onClick={() => {
            if (!hasTerms) load()
            else if (queue.reviewBatch.length || queue.newBatch.length) start(queue.reviewBatch.length ? 'review' : 'new')
            else go('library')
          }}>
            {hasTerms ? <Play size={15} fill="currentColor"/> : <Plus size={17}/>}
            {hasTerms ? (queue.reviewBatch.length || queue.newBatch.length ? (queue.learned || queue.reviewed ? '继续学习' : '开始学习') : '浏览医学词库') : '导入本地词库'}<ArrowRight size={16}/>
          </button>
        </div>
      </section>
      <section className="panel today">
        <div className="row spread"><h2>今日计划</h2><button className="icon-button" aria-label="每日学习设置" title="每日学习设置" onClick={() => go('settings')}><Target size={18}/></button></div>
        <div className="batch-options" role="group" aria-label="每轮新词数量">
          <span>每轮新词</span>
          {Array.from(new Set([10, 20, 30, 50, size])).sort((a,b) => a-b).map(n =>
            <button key={n} aria-pressed={size === n} onClick={() => void setPreferences({ batchSize: n }).catch(() => notify('每轮数量保存失败'))}>{n}</button>)}
        </div>
        <button className="today-item" onClick={() => start('new')}><span className="metric-icon clay"><Layers3 size={18}/></span>
          <span><b>学习新词</b><small>今天已学 {queue.learned} 个 · {queue.learned >= preferences.dailyNew ? '已达标' : `目标 ${preferences.dailyNew}`}</small></span><strong>{queue.newBatch.length}</strong><ArrowUpRight size={14}/></button>
        <button className="today-item" onClick={() => start('review')}><span className="metric-icon sage"><RotateCcw size={18}/></span>
          <span><b>间隔复习</b><small>今天已复习 {queue.reviewed} 次</small></span><strong>{queue.due.length}</strong><ArrowUpRight size={14}/></button>
        <button className="text-button today-link" onClick={() => go('stats')}>查看学习记录 <ArrowRight size={15}/></button>
      </section>
    </div>
    <div className="metrics">
      {[
        { label: '词库收录', value: terms.length, Icon: BookOpen, color: 'sand', page: 'library' },
        { label: '已掌握词汇', value: learned, Icon: CircleCheck, color: 'sage', page: 'stats' },
        { label: '待巩固错词', value: wrong, Icon: Target, color: 'clay', page: 'notebook?view=wrong' },
        { label: '收藏词汇', value: saved, Icon: Bookmark, color: 'lavender', page: 'notebook' },
      ].map(({ label, value, Icon, color, page }) => <button key={label} className="panel metric" onClick={() => go(page)}>
        <div className="row spread"><span className={`metric-icon ${color}`}><Icon size={18}/></span><ArrowUpRight size={15} className="metric-arrow"/></div>
        <span className="metric-value">{value.toLocaleString('zh-CN')}</span><span className="metric-label">{label}
          {page === 'library' && full > 0 && <span className="metric-detail"> · {full} 张完整卡</span>}</span></button>)}
    </div>
    <div className="home-bottom">
      <section><SectionHeading title="按原书章节学习" subtitle="按原书顺序浏览 28 章，点进去可只学这一章。"
        action={<button className="text-button" onClick={() => go('library')}>全部词条 <ArrowRight size={15}/></button>}/>
        <div className="tabs chapter-tabs" aria-label="原书分部">
          {bookParts.map(item => <button key={item.id} type="button" aria-pressed={part === item.id}
            className={part === item.id ? 'active' : ''} onClick={() => setPart(item.id)}>{item.label}</button>)}
        </div>
        <div className="system-grid">
          {chapters.filter(chapter => chapter.part === part).map(chapter => {
            const { total, studied } = counts.get(chapter.number) ?? { total: 0, studied: 0 }
            return <button className="panel system" key={chapter.number} aria-label={chapterLabel(chapter)}
              onClick={() => go(`library?chapter=${chapter.number}`)}>
              <span className={`metric-icon ${part === 1 ? 'clay' : 'sage'}`} aria-hidden="true"><BookOpen size={17}/></span>
              <span className="system-ident"><strong>{chapterLabel(chapter)}</strong><small lang="en">{chapter.english}</small></span>
              <ArrowDownRight size={16} className="metric-arrow"/>
              <span className="progress-bar" role="progressbar" aria-label={`${chapter.title}学习进度`} aria-valuemin={0}
                aria-valuemax={total || 1} aria-valuenow={studied}><i style={{ width: `${total ? 100 * studied / total : 0}%` }}/></span>
              <small className="system-count">{studied} / {total} 个已学</small>
            </button>
          })}
        </div>
      </section>
      <section><SectionHeading title="最近学习" action={<button className="icon-button" aria-label="全部学习记录" onClick={() => go('stats')}><History size={18}/></button>}/>
        <div className="panel recent">
          {recent.length ? recent.map(event => {
            const term = terms.find(item => item.id === event.termId)
            return term && <button key={event.id} className="activity-row" onClick={() => openTerm(term.id)}><Clock3 size={17}/>
              <span><b lang="en">{term.en}</b><small>{relativeDate(event.at)}</small></span><ArrowUpRight size={14}/></button>
          }) : <div className="recent-empty"><span className="metric-icon sand"><Sparkles size={16}/></span><b>还没有学习记录</b><p>完成一张卡片后，学习记录会出现在这里。</p></div>}
        </div>
      </section>
    </div>
  </>
}

function ActivityMark() { return <span className="eyebrow-mark" aria-hidden="true"/> }
