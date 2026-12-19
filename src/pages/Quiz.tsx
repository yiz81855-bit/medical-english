import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, CheckCircle2, CircleHelp, X } from 'lucide-react'
import { recordAnswer, type Library } from '../core/db'
import { createQuiz, matches, quizModes, type Question, type QuizMode } from '../core/quiz'
import { hasFullCard, matchesDepth, subjects, type StudyDepth, type Subject, type Term } from '../core/types'
import { chapterFromQuery, chapterLabel, chapters, inChapter } from '../core/chapters'
import { Empty, PageHeading } from '../components/shared'

export function Quiz({ library, go, termSets, notify, openTerm, wrongOnly }: {
  library: Library; go: (path: string) => void; termSets: Term[]; notify: (message: string) => void
  openTerm: (term: Term) => void; wrongOnly: boolean
}) {
  const [set, setSet] = useState<{ mode: QuizMode; questions: Question[] }>()
  const [subject, setSubject] = useState('')
  const [chapter, setChapter] = useState('')
  const [depth, setDepth] = useState<StudyDepth>(() => !wrongOnly && termSets.some(hasFullCard) ? 'full' : 'all')
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState('')
  const [result, setResult] = useState<boolean>()
  const [score, setScore] = useState(0)
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)
  const attempt = useRef(crypto.randomUUID())
  const question = set?.questions[index]
  const selectedChapter = chapterFromQuery(chapter)
  const pool = termSets.filter(term => (!subject || term.subjects.includes(subject as Subject)) &&
    (!selectedChapter || inChapter(term, selectedChapter)) && matchesDepth(term, depth))

  function start(mode: QuizMode) {
    const distractors = mode === 'contrast' ? library.terms : library.terms.filter(term => matchesDepth(term, depth))
    const questions = createQuiz(pool, distractors, library.roots, mode, library.statuses)
    if (!questions.length) { notify('当前范围没有可生成的题目，请换一种题型或学科。'); return }
    setSet({ mode, questions })
    setScore(0)
    setIndex(0)
    setAnswer('')
    setResult(undefined)
    attempt.current = crypto.randomUUID()
  }

  async function submit(value: string) {
    if (!question || !set || !value.trim() || result !== undefined || lock.current) return
    lock.current = true
    setBusy(true)
    const correct = matches(value, question)
    try {
      await recordAnswer(question.term.id, set.mode, value, correct, attempt.current)
      setAnswer(value)
      setResult(correct)
      if (correct) setScore(previous => previous + 1)
    } catch { notify('练习记录写入失败，请重试。') }
    finally { setBusy(false); lock.current = false }
  }
  function next() {
    setIndex(index + 1); setAnswer(''); setResult(undefined); attempt.current = crypto.randomUUID()
  }

  return <>
    <PageHeading english="Practice" title={wrongOnly ? '错词专项' : '专项练习'} subtitle="每轮最多 8 题，优先练习反复出错的词汇。"
      action={set && <button className="button outline" onClick={() => setSet(undefined)}><ArrowLeft size={16}/> 选择题型</button>}/>
    {!set && (termSets.length ? <>
      <div className="library-tools">
        <label className="row selector">系统 <select value={subject} onChange={event => setSubject(event.target.value)}><option value="">全部系统</option>
          {subjects.filter(([id]) => termSets.some(term => term.subjects.includes(id))).map(([id, title]) => <option key={id} value={id}>{title}</option>)}</select></label>
        <label className="row selector">原书 <select value={chapter} onChange={event => setChapter(event.target.value)}><option value="">全部章节</option>
          {chapters.map(item => <option key={item.number} value={item.number}>{chapterLabel(item)}</option>)}</select></label>
        <label className="row selector">内容 <select value={depth} onChange={event => setDepth(event.target.value as StudyDepth)}>
          <option value="all">全部词条</option><option value="full">完整卡片</option><option value="basic">基础释义</option></select></label>
      </div>
      <p className="result-count">{pool.length} 个词条符合当前范围</p>
      <div className="module-grid">{quizModes.map(([id, title, hint]) => <button key={id} onClick={() => start(id)} className="panel module-card">
        <span className="metric-icon clay"><CircleHelp size={19}/></span><h2>{title}</h2><p>{hint}</p><ArrowRight size={17}/></button>)}</div>
    </> : <Empty title={wrongOnly ? '暂无待练错词' : '词库尚未导入'} message={wrongOnly ? '练习中的错误会自动进入生词本。' : '导入本地词库后即可生成题目。'}
      action={<button className="button primary" onClick={() => go(wrongOnly ? 'quiz' : 'settings')}>{wrongOnly ? '去做练习' : '导入词库'}</button>}/>)}
    {set && !question && <Empty title={`答对 ${score} / ${set.questions.length} 道`} message="答题记录已保存，错题可在生词本集中练习。"
      action={<button className="button primary" onClick={() => go('notebook?view=wrong')}>查看错词 <ArrowRight size={16}/></button>}/>}
    {set && question && <section className="panel quiz-panel">
      <div className="row spread"><span className="pill accent">{quizModes.find(([id]) => id === set.mode)?.[1]}</span><span>{index + 1} / {set.questions.length}</span></div>
      <h2 key={question.term.id} className={set.mode === 'en-zh' || set.mode === 'context' || set.mode === 'root' ? 'english quiz-prompt' : 'quiz-prompt'}>{question.prompt}</h2>
      {question.hint && <p className="muted">{question.hint}</p>}
      {question.options ? <div className="options">{question.options.map((option, optionIndex) =>
        <button type="button" key={option} onClick={() => void submit(option)} disabled={busy || result !== undefined}
          className={result === undefined ? '' : option === question.answer ? 'correct' : option === answer ? 'incorrect' : ''}>
          <kbd>{String.fromCharCode(65 + optionIndex)}</kbd> {option}</button>)}</div> :
        <form className="row answer-form" onSubmit={event => { event.preventDefault(); void submit(answer) }}>
          <input key={question.term.id + index} autoFocus aria-label="输入英文答案" value={answer} disabled={result !== undefined} autoComplete="off" spellCheck={false}
            placeholder="输入英文术语" onKeyDown={event => { if (event.key === 'Enter' && event.nativeEvent.isComposing) event.preventDefault() }}
            onChange={event => setAnswer(event.target.value)}/>
          <button className="button primary" disabled={busy || result !== undefined || !answer.trim()}><Check size={16}/> 提交</button>
        </form>}
      {result !== undefined && <div className={`quiz-result ${result ? 'correct' : 'incorrect'}`} role="status">
        {result ? <CheckCircle2 size={19}/> : <X size={19}/>}<span>{result ? '回答正确' : `正确答案是 ${question.answer}`}</span>
        <button className="text-button" onClick={() => openTerm(question.term)}>查看词条</button>
      </div>}
      {result !== undefined && <button className="button primary" onClick={next}>{index + 1 === set.questions.length ? '完成练习' : '下一题'}<ArrowRight size={16}/></button>}
    </section>}
  </>
}
