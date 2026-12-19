import { Volume2, Bookmark, ArrowRight, X, BookOpen, Activity, Brain, Bone, Droplets, Wind, HeartPulse, Pill, Microscope, Stethoscope, ScanLine, FileText, FlaskConical, Baby, MessageSquare, ShieldPlus, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { book, hasFullCard, subjectName, type Subject, type Term } from '../core/types'

export const subjectIcon: Record<Subject, LucideIcon> = {
  cardio: HeartPulse, respiratory: Wind, neuro: Brain, digestive: Activity, renal: Droplets,
  musculoskeletal: Bone, anatomy: Bone, physiology: Activity, pathology: Microscope, pharmacology: Pill,
  diagnostics: Stethoscope, imaging: ScanLine, endocrine: FlaskConical, hematology: Droplets,
  infectious: ShieldPlus, surgery: Stethoscope, pediatrics: Baby, interview: MessageSquare, literature: FileText,
}
export function SubjectIcon({ id, size = 19 }: { id: Subject; size?: number }) {
  const Icon = subjectIcon[id]
  return <Icon size={size} strokeWidth={1.75} />
}

export function Speak({ term, onError }: { term: Term; onError: (message: string) => void }) {
  return <button type="button" className="icon-button speak" aria-label="播放英文发音" title="播放英文发音"
    onClick={event => {
      event.stopPropagation()
      if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
        onError('设备无法播放发音，请查看词条音标。')
        return
      }
      const synth = window.speechSynthesis
      const voices = synth.getVoices()
      const localUS = voices.find(voice => /^en[-_]US$/i.test(voice.lang) && voice.localService)
      const onlineUS = voices.find(voice => /^en[-_]US$/i.test(voice.lang))
      if (!navigator.onLine && !localUS) { onError('离线美式语音不可用，请查看词条音标。'); return }
      const message = new SpeechSynthesisUtterance(term.en)
      message.lang = 'en-US'
      message.voice = localUS ?? onlineUS ?? null
      message.rate = 0.87
      message.onerror = event => {
        if (event.error !== 'canceled' && event.error !== 'interrupted') onError('暂时无法播放发音，请查看词条音标。')
      }
      synth.cancel()
      synth.speak(message)
    }}><Volume2 size={18}/></button>
}

export function SaveButton({ saved, onClick, label = false }: { saved?: boolean; onClick: () => void; label?: boolean }) {
  return <button type="button" className={label ? 'button outline' : 'icon-button'} aria-label={saved ? '取消收藏' : '加入生词本'}
    title={saved ? '取消收藏' : '加入生词本'} aria-pressed={!!saved} onClick={onClick}>
    <Bookmark size={17} fill={saved ? 'currentColor' : 'none'}/>{label && (saved ? '已收藏' : '加入生词本')}
  </button>
}

export function SectionHeading({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return <div className="section-heading"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action}</div>
}

export function PageHeading({ english, title, subtitle, action }: { english: string; title: string; subtitle?: string; action?: ReactNode }) {
  return <div className="page-heading"><div><div className="eyebrow">{english}</div><h1>{title}</h1>
    {subtitle && <p>{subtitle}</p>}</div>{action}</div>
}

export function Empty({ title, message, action }: { title: string; message: string; action?: ReactNode }) {
  return <div className="empty panel"><span className="metric-icon"><BookOpen size={22}/></span><h2>{title}</h2><p>{message}</p>{action}</div>
}

export function PortalDialog({ title, children, onClose, wide = false }: { title: string; children: ReactNode; onClose: () => void; wide?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => { if (element?.open) element.close() }
  }, [])
  return <dialog ref={dialog} className={wide ? 'dialog wide' : 'dialog'} aria-label={title}
    onCancel={event => { event.preventDefault(); onClose() }} onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <div className="dialog-shell">
      <div className="dialog-heading"><h2>{title}</h2><button className="icon-button" aria-label="关闭" onClick={onClose}><X size={20}/></button></div>
      {children}
    </div>
  </dialog>
}

export function TermBody({ term, showChinese = true, linked, onFollow, roots }: {
  term: Term; showChinese?: boolean; roots: { id: string; label: string; zh: string }[]; linked: Term[]; onFollow: (term: Term) => void
}) {
  const parts = term.parts.map(part => roots.find(root => root.id === part)).filter(root => root !== undefined)
  return <div className="term-body">
    {showChinese && <div className="term-meaning"><h3>{term.zh}</h3>{term.definition && <p>{term.definition}</p>}</div>}
    {!!parts.length && <section><h4>词根词缀</h4><div className="part-list">{parts.map(part =>
      <span key={part.id} className="part"><b lang="en">{part.label}</b><span>{showChinese ? part.zh : ''}</span></span>)}</div></section>}
    {!!term.collocations.length && <section><h4>临床搭配</h4><ul className="chips">{term.collocations.map(value => <li key={value} lang="en">{value}</li>)}</ul></section>}
    {term.example && <section><h4>临床例句 <span className="muted">原创教学语境</span></h4><blockquote lang="en">{term.example}</blockquote>
      {showChinese && <p>{term.translation}</p>}</section>}
    {!!term.aliases.length && <section><h4>拼写变体</h4><p lang="en">{term.aliases.join(' · ')}</p></section>}
    {!!linked.length && <section><h4>关联术语</h4><div className="chips">{linked.map(item =>
      <button key={item.id} onClick={() => onFollow(item)} lang="en">{item.en}<ArrowRight size={12}/></button>)}</div></section>}
    {term.note && <section><h4>我的笔记</h4><p className="preserve">{term.note}</p></section>}
    <p className="term-source">《{book}》 第 {[...new Set([term.page, ...(term.sourcePages ?? [])])].sort((a, b) => a - b).join('、')} 页
      {' · '}{hasFullCard(term) ? '完整卡片' : '基础释义'}{' · '}{term.difficulty}{term.frequency && ` · ${term.frequency}`}</p>
  </div>
}

export function TermHeader({ term, saved, save, notify }: { term: Term; saved?: boolean; save: () => void; notify: (s: string) => void }) {
  return <><div className="row spread"><span className="pill accent">{subjectName(term.subjects[0])}</span><SaveButton saved={saved} onClick={save}/></div>
    <h2 className="english term-title" lang="en">{term.en}</h2>
    <div className="row term-ipa"><span>{term.ipa || '音标待校对'}</span><Speak term={term} onError={notify}/></div></>
}

export function SearchInput({ value, change, placeholder = '搜索术语或中文释义', autoFocus = false }: {
  value: string; change: (value: string) => void; placeholder?: string; autoFocus?: boolean
}) {
  const [composing, setComposing] = useState(false)
  return <input type="search" autoFocus={autoFocus} value={value} aria-label={placeholder} placeholder={placeholder}
    data-composing={composing || undefined} onCompositionStart={() => setComposing(true)} onCompositionEnd={() => setComposing(false)}
    onChange={event => change(event.target.value)}/>
}

export function relativeDate(at: number) {
  return new Intl.DateTimeFormat('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(at)
}
