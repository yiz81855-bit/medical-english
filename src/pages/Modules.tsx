import { Activity, ArrowRight, Hash, History } from 'lucide-react'
import { useState } from 'react'
import { type Library } from '../core/db'
import { isMastered } from '../core/scheduler'
import { localDay, subjects, type Term } from '../core/types'
import { Empty, PageHeading, SectionHeading, relativeDate } from '../components/shared'

export function RootsPage({ library, openTerm, load }: { library: Library; openTerm: (term: Term) => void; load: () => void }) {
  const [filter, setFilter] = useState('')
  const [kind, setKind] = useState('')
  const shown = library.roots.filter(root => (!kind || root.kind === kind) &&
    (root.label.toLowerCase().includes(filter.trim().toLowerCase()) || root.zh.includes(filter.trim())))
  return <>
    <PageHeading english="Word Formation" title="词根与词缀" action={<button className="button outline" onClick={load}>导入词库</button>}/>
    <div className="library-tools"><div className="search-field"><Hash size={17}/><input type="search" aria-label="搜索词素"
      placeholder="搜索词根、词缀或含义" value={filter} onChange={event => setFilter(event.target.value)}/></div>
      <select aria-label="筛选词素类型" value={kind} onChange={event => setKind(event.target.value)}><option value="">全部类型（{library.roots.length}）</option>
        {['词根','前缀','后缀'].map(type => <option key={type} value={type}>{type}（{library.roots.filter(item => item.kind === type).length}）</option>)}</select></div>
    {shown.length ? <div className="module-grid roots-grid">{shown.map(root => {
      const linked = library.terms.filter(term => term.parts.includes(root.id))
      return <article key={root.id} className="panel root-card"><div className="row spread"><span className="pill accent">{root.kind}</span><small className="muted">第 {root.page} 页</small></div>
        <h2 lang="en" className="english">{root.label}</h2><h3>{root.zh}</h3><p>{root.note}</p>
        <div className="chips">{linked.slice(0, 5).map(term => <button key={term.id} onClick={() => openTerm(term)}>{term.en}<ArrowRight size={13}/></button>)}{linked.length > 5 && <details><summary>更多例词（{linked.length - 5}）</summary><div className="chips">{linked.slice(5).map(term => <button key={term.id} onClick={() => openTerm(term)}>{term.en}</button>)}</div></details>}</div></article>
    })}</div> : <Empty title={library.roots.length ? '没有匹配的词素' : '尚无词根资料'} message={library.roots.length ? '试试其他关键词或类型。' : '导入含有词根资料的本地 JSON 词库。'}
      action={!library.roots.length && <button className="button primary" onClick={load}>前往导入</button>}/>}
  </>
}

const eventLabels = { new: '学习新词', review: '间隔复习', correct: '答题正确', wrong: '答题错误' }
export function StatsPage({ library, openTerm, now }: { library: Library; openTerm: (term: Term) => void; now: number }) {
  const [limit, setLimit] = useState(25)
  const totals = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now)
    date.setDate(date.getDate() - 6 + i)
    const count = library.events.filter(event => localDay(event.at) === localDay(date.getTime()) && ['new', 'review'].includes(event.type)).length
    return { label: new Intl.DateTimeFormat('zh-CN', { month: 'numeric', day: 'numeric' }).format(date), count }
  })
  const maximum = Math.max(1, ...totals.map(day => day.count))
  return <>
    <PageHeading english="Learning Activity" title="学习记录"/>
    <div className="stats-grid"><section className="panel statistics-card">
      <SectionHeading title="近七日学习" subtitle="新词和复习卡片评分次数" action={<Activity size={19}/>}/>
      <div className="bar-chart">{totals.map(day => <div key={day.label}><small>{day.count}</small><i
        style={{ height: `${Math.max(3, 102 * day.count / maximum)}px` }}/><span>{day.label}</span></div>)}</div>
    </section><section className="panel statistics-card">
      <SectionHeading title="各系统进度" subtitle="已掌握指已进入复习阶段，且当前间隔至少 21 天"/>
      <div className="systems-progress">{subjects.map(([id, name]) => {
        const terms = library.terms.filter(term => term.subjects.includes(id))
        if (!terms.length) return null
        const learned = terms.filter(term => library.cards[term.id]).length
        const mastered = terms.filter(term => isMastered(library.cards[term.id])).length
        return <div key={id}><div className="row spread"><b>{name}</b><small>已学 {learned}/{terms.length} · 掌握 {mastered}</small></div>
          <div className="progress-bar"><i style={{ width: `${learned / terms.length * 100}%` }}/></div></div>
      })}{!library.terms.length && <p className="muted">导入词库后显示系统进度。</p>}</div>
    </section></div>
    <SectionHeading title="活动明细" action={<History size={19}/>}/>
    {library.events.length ? <div className="panel terms-list">{library.events.slice(0, limit).map(event => {
      const term = library.terms.find(item => item.id === event.termId)
      return term && <button key={event.id} className="activity-row" onClick={() => openTerm(term)}>
        <History size={17}/><span><b lang="en">{term.en}</b><small>{eventLabels[event.type]}{event.answer && ` · ${event.answer}`}</small></span>
        <small>{relativeDate(event.at)}</small></button>
    })}</div> : <Empty title="暂无学习活动" message="完成卡片或练习后即可查看。"/>}
    {library.events.length > limit && <button className="button outline more" onClick={() => setLimit(limit + 25)}>加载更多</button>}
  </>
}
