import { useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Eye, EyeOff, FileText, Stethoscope } from 'lucide-react'
import { articles, cases, type Reading } from '../data/readings'
import { type Library } from '../core/db'
import { type Term } from '../core/types'
import { PageHeading, SubjectIcon } from '../components/shared'

export function ReadingPage({ kind, id, library, go, openTerm }: {
  kind: 'cases' | 'literature'; id?: string; library: Library; go: (path: string) => void; openTerm: (term: Term) => void
}) {
  const list = kind === 'cases' ? cases : articles
  const current = list.find(item => item.id === id)
  return current ? <ReadText key={current.id} current={current} kind={kind} terms={library.terms} go={go} openTerm={openTerm}/> : <>
    <PageHeading english={kind === 'cases' ? 'Clinical Reading' : 'Research English'} title={kind === 'cases' ? '临床病例' : '文献英语'}/>
    <div className="module-grid">{list.map(item => <button className="panel module-card reading-card" key={item.id} onClick={() => go(`${kind}/${item.id}`)}>
      <span className="metric-icon sage">{kind === 'cases' ? <SubjectIcon id={item.subject}/> : <FileText size={18}/>}</span>
      <div className="english" lang="en">{item.title}</div><h2>{item.titleZh}</h2><ArrowRight size={17}/></button>)}</div>
  </>
}

function ReadText({ current, kind, terms, go, openTerm }: {
  current: Reading; kind: 'cases' | 'literature'; terms: Term[]; go: (path: string) => void; openTerm: (term: Term) => void
}) {
  const [translate, setTranslate] = useState(false)
  const [answer, setAnswer] = useState<number>()
  const list = kind === 'cases' ? cases : articles
  const next = list[list.indexOf(current) + 1]
  const focusedTerms = current.termIds
  const lookup = focusedTerms ? terms.filter(term => focusedTerms.includes(term.id)) : terms
  return <>
    <PageHeading english={kind === 'cases' ? 'Clinical Reading' : 'Research English'} title={current.titleZh}
      action={<button className="button outline" onClick={() => go(kind)}><ArrowLeft size={16}/> 返回列表</button>}/>
    <article className="panel reader">
      <div className="row spread"><span className="pill accent">{kind === 'cases' ? <Stethoscope size={14}/> : <BookOpen size={14}/>}
        {kind === 'cases' ? '教学用模拟病例' : '原创教学材料'}</span>
        <button className="button quiet" onClick={() => setTranslate(value => !value)}>{translate ? <EyeOff size={16}/> : <Eye size={16}/>}
          {translate ? '隐藏译文' : '显示译文'}</button></div>
      <h2 className="english" lang="en">{current.title}</h2>
      {current.paragraphs.map(paragraph => <section key={paragraph.label}>
        <h3 lang="en">{paragraph.label}</h3>
        <p className="reader-text" lang="en">{linkText(paragraph.en, lookup, openTerm)}</p>
        {translate && <p className="reader-translation">{paragraph.zh}</p>}
      </section>)}
      <section><h3>重点表达</h3><dl className="expression-list">{current.expressions.map(([eng, zh]) =>
        <div key={eng}><dt lang="en">{eng}</dt><dd>{zh}</dd></div>)}</dl></section>
      <section><h3>阅读理解</h3><p lang="en">{current.question}</p><div className="options">
        {current.options.map((option, index) => <button key={option} lang="en" onClick={() => setAnswer(index)}
          className={answer === undefined ? '' : index === current.correct ? 'correct' : index === answer ? 'incorrect' : ''}>{option}</button>)}
      </div>{answer !== undefined && <p role="status" className="reader-translation">{answer === current.correct ? '回答正确。' : '再看看原文。'}{current.explanation}</p>}</section>
      <div className="row spread reader-nav"><a className="text-button" href={current.source} target="_blank" rel="noreferrer">阅读参考来源 <ArrowRight size={15}/></a>
        <button className="button outline" onClick={() => go(next ? `${kind}/${next.id}` : kind)}>
          {next ? '下一篇' : '返回列表'} <ArrowRight size={16}/>
        </button></div>
    </article>
  </>
}

export function linkText(text: string, terms: Term[], openTerm: (term: Term) => void) {
  const lookup = new Map<string, Term>()
  const ambiguous = new Set<string>()
  for (const term of terms) for (const word of [term.en, ...term.aliases]) {
    const value = word.toLowerCase()
    if (lookup.has(value) && lookup.get(value)?.id !== term.id) ambiguous.add(value)
    lookup.set(value, term)
  }
  const forms = [...lookup.keys()].filter(value => value && !ambiguous.has(value)).sort((a, b) => b.length - a.length)
  if (!forms.length) return text
  const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const pattern = new RegExp(`(?<![a-z0-9])(${forms.map(escape).join('|')})(?![a-z0-9])`, 'gi')
  return text.split(pattern).map((value, index) => {
    const term = index % 2 ? lookup.get(value.toLowerCase()) : undefined
    return term ? <button className="term-link" key={index} onClick={() => openTerm(term)}>{value}</button> : value
  })
}
