import { AlternativeSolution } from './TrigReview'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { MathText } from '../components/learning/MathText'
import { TrigonometryReferenceTable } from '../components/learning/TrigonometryReferenceTable'
import { ContentRenderer, resolveAssetSrc } from '../components/question/ContentRenderer'
import { ProgressBar } from '../components/ui/Primitives'
import { directoryHref, progressKey, sessionHref } from '../domain/geometryDirectory'
import type { PracticeAnswerResult, PublicPracticeQuestion as Question } from '../domain/practice'
import { useI18n } from '../i18n/runtime'
import { exerciseLayout, supplementaryFigure } from './geometryExerciseLayout'
import { initialFigure } from './GeometryRows'
import { GeometryPracticeFlow } from './TriangleRatioSample'
import { lookupRanges } from './PracticeTrigTable'

type Answer = PracticeAnswerResult & { selectedLabel: string }
export type LoadedPart = { question: Question; answers: Record<string, Answer> }
type Props = { parts: LoadedPart[]; requestedId: string; order: string[]; nextId?: string }

// Each revealed part has its own drawing. Construction steps stay in GeometryPracticeFlow.
function PartDiagram({question}: {question: Question}) {
  const { text } = useI18n()
  const zoom = useRef<HTMLDialogElement>(null)
  const given = initialFigure(question)
  const figure = given ? question.assets?.find(a => a.id === given.assetId) : supplementaryFigure(question.questionId)
  if (!figure) return null
  const src = resolveAssetSrc(figure.src)
  const alt = given?.alt ?? figure.alt
  return <div className="tr-sample tr-general geo-part-diagram">
    <figure className="tr-figure">
      <button type="button" onClick={() => zoom.current?.showModal()}>
        <img src={src} alt={alt} />
        <span>{text('図を拡大','放大图形')}</span>
      </button>
      {given?.caption && <figcaption><MathText value={given.caption}/></figcaption>}
    </figure>
    <dialog ref={zoom} className="tr-dialog" aria-label={text('図の拡大','放大图形')}>
      <header><strong>{text('図の拡大','放大图形')}</strong>
        <button type="button" onClick={() => zoom.current?.close()}>{text('閉じる','关闭')}</button></header>
      <img src={src} alt={alt} />
    </dialog>
  </div>
}

function Completion({question, answers}: LoadedPart) {
  const { text } = useI18n()
  if (question.questionId === 'math-trig-practice-practice-265-2') return <AlternativeSolution part={2} />
  if (question.questionId === 'math-trig-practice-practice-265-3') return <AlternativeSolution part={3} />
  const saved = question.solutionSteps.flatMap(s => s.blankIds.map(id => answers[id]))
  const blocks = [...new Map(saved.flatMap(a => (a?.completionContent ?? []).map(b => [b.id,b] as const))).values()]
  const assets = [...(question.assets ?? []), ...saved.flatMap(a => a?.completionAssets ?? [])]
  const explanation = saved.find(a => a?.fullExplanation)?.fullExplanation
  return <>
    {blocks.length > 0 && <ContentRenderer blocks={blocks} assets={assets} mathInText />}
    {explanation && <details className="practice-full-explanation">
      <summary>{text('解答を通して読む', '通读完整解答')}</summary>
      {explanation.split('\n').map((line, i) => <p key={i}><MathText value={line} /></p>)}
    </details>}
  </>
}

export function GeometryExercise({parts, requestedId, order, nextId}: Props) {
  const { text } = useI18n()
  const [items, setItems] = useState(parts)
  const [attempt, setAttempt] = useState(0)
  const [busy, setBusy] = useState<string | null>(null)
  const target = useRef<HTMLElement>(null)
  const layout = useMemo(() => exerciseLayout(parts.map(item => item.question)), [parts])
  const first = parts[0].question
  const list = directoryHref(requestedId)
  const counts = items.map(({question,answers}) => question.blanks.filter(b => answers[b.id]?.resolved).length)
  const total = items.reduce((sum,item) => sum + item.question.blanks.length,0)
  // A legacy session may have answers beyond a gap. Keep them in storage,
  // but expose only the completed prefix and the first unfinished part.
  const active = counts.findIndex((n,i) => n < items[i].question.blanks.length)
  const visible = active < 0 ? items.length : active + 1
  const done = counts.slice(0,visible).reduce((sum,n) => sum+n,0)
  const focusIndex = active < 0 ? items.findIndex(item => item.question.questionId === requestedId) : active
  const lastActive = useRef(active)

  useEffect(() => {
    const prior = lastActive.current
    lastActive.current = active
    if (focusIndex <= 0 || (active < 0 && prior >= 0)) return
    const frame = requestAnimationFrame(() => {
      const section = target.current
      if (!section) return
      if (prior === active) {
        section.scrollIntoView?.({block:'start'})
      } else {
        // Leave room above the next prompt for the last graded answer.
        const delta = section.getBoundingClientRect().top - Math.max(180, window.innerHeight * .38)
        if (delta > 0) window.scrollBy({top:delta, behavior:'instant'})
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [active, focusIndex])

  function record(i: number, id: string, answer: Answer) {
    if (i !== active) return
    const {question, answers} = items[i]
    const next = {...answers, [id]:answer}
    setItems(current => current.map((item,j) => j === i ? {...item, answers:next} : item))
    try {
      localStorage.setItem(progressKey(question), JSON.stringify(next))
      localStorage.removeItem(progressKey(question) + ':retry')
    } catch { /* Answers remain available in memory. */ }
    setBusy(null)
  }
  function restart() {
    for (const {question} of items) {
      try {
        const key = progressKey(question)
        localStorage.removeItem(key + ':retry')
        if (question.previousVersions) localStorage.setItem(key,'{}')
        else localStorage.removeItem(key)
      } catch { /* Reset the in-memory session as well. */ }
    }
    setItems(items.map(({question}) => ({question,answers:{}})))
    setAttempt(n => n+1)
  }
  return <div className="page-stack learning-page practice-session-page geo-practice geo-exercise">
    <Link className="geo-list-back" to={list}>{text('← 問題一覧へ', '← 返回题目列表')}</Link>
    <header className="session-header">
      <div><p className="eyebrow">{text('問題練習','练习')}</p><h1>{first.title}</h1></div>
      <div className="tag-row"><span className="status-badge">{first.knowledgeGroupTitle ?? first.subcategoryLabel ?? first.subcategory}</span></div>
    </header>
    <ProgressBar label={text('空欄の進み具合','填空进度')} value={done} max={total} />
    {done > 0 && <button className="v2-secondary-action" type="button" disabled={!!busy} onClick={restart}>
      {text('この問題を最初から','重做本题')}
    </button>}
    {layout.shared.length > 0 && <article className="question-paper">
      <div className="geo-stem-label"><strong>{text('問題','题目')}</strong></div>
      <ContentRenderer blocks={layout.shared} mathInText />
    </article>}
    {items.slice(0,visible).map(({question,answers},i) => {
      const {questionId:id, assets} = question
      const {prompt, previous, starred} = layout.parts[i]
      const images = question.referenceTable?.flatMap(key => assets?.filter(a => a.id === key) ?? [])
      return <section key={id} ref={focusIndex === i ? target : undefined} className="geo-part"
        aria-label={text('小問 ', '小问 ') + (i+1)}>
        <div className="geo-part-prompt">
          <strong>{starred && '＊'}({i+1})</strong>
          {!!prompt.length && <ContentRenderer blocks={prompt} assets={assets} mathInText />}
        </div>
        <PartDiagram question={question} />
        {!!previous.length && <ContentRenderer blocks={previous} mathInText />}
        {!!images?.length && !question.blanks.some(b => lookupRanges[b.id]) &&
          <TrigonometryReferenceTable images={images} />}
        <GeometryPracticeFlow key={attempt} question={question} partId={id}
          answers={answers} busy={!!busy} onBusyChange={setBusy}
          onAnswered={(blankId,answer) => record(i,blankId,answer)} />
        {i !== active && <Completion question={question} answers={answers} />}
      </section>
    })}
    {active < 0 && <div className="v2-empty-card">
      <strong>{text('この問題は完了しました。','这道题已完成。')}</strong>
      <div className="geo-complete-actions">
        <Link className="v2-secondary-action" to={list}>{text('問題一覧へ戻る','返回题目列表')}</Link>
        {nextId && <Link className="v2-primary-action" to={sessionHref(nextId)} state={{geometryOrder:order}}>
          {text('次の問題へ','下一题')}
        </Link>}
      </div>
    </div>}
  </div>
}
