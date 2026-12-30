import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { MathText } from '../components/learning/MathText'
import { TrigonometryReferenceTable } from '../components/learning/TrigonometryReferenceTable'
import { ContentRenderer, resolveAssetSrc } from '../components/question/ContentRenderer'
import { ProgressBar } from '../components/ui/Primitives'
import { directoryHref, progressKey, sessionHref } from '../domain/geometryDirectory'
import type { PracticeAnswerResult, PublicPracticeQuestion as Question } from '../domain/practice'
import { useI18n } from '../i18n/runtime'
import { exerciseLayout, figureKey } from './geometryExerciseLayout'
import { initialFigure } from './GeometryRows'
import { GeometryPracticeFlow } from './TriangleRatioSample'
import { lookupRanges } from './PracticeTrigTable'

type Answer = PracticeAnswerResult & { selectedLabel: string }
export type LoadedPart = { question: Question; answers: Record<string, Answer> }
type Props = { parts: LoadedPart[]; requestedId: string; order: string[]; nextId?: string }

function prepare(parts: LoadedPart[]) {
  const questions = parts.map(item => item.question)
  const layout = exerciseLayout(questions)
  const figures = questions.map(q => {
    const figure = initialFigure(q)
    const asset = figure && q.assets?.find(a => a.id === figure.assetId)
    return asset && { ...asset, caption: figure.caption, key: figureKey(asset.src) }
  })
  const present = figures.filter(f => !!f)
  const shared = present.length > 1 && present.every(f => f.key === present[0].key) ? present[0] : undefined
  return { ...layout, figure: shared }
}

function Completion({question, answers}: LoadedPart) {
  const { text } = useI18n()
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
  const zoom = useRef<HTMLDialogElement>(null)
  const target = useRef<HTMLElement>(null)
  const layout = useMemo(() => prepare(parts), [parts])
  const {figure} = layout
  const first = parts[0].question
  const list = directoryHref(requestedId)
  const counts = items.map(({question,answers}) => question.blanks.filter(b => answers[b.id]?.resolved).length)
  const total = items.reduce((sum,item) => sum + item.question.blanks.length,0)
  const done = counts.reduce((sum,n) => sum + n,0)
  const complete = items.map(({question},i) => counts[i] === question.blanks.length)

  useEffect(() => {
    if (requestedId === first.questionId) return
    const frame = requestAnimationFrame(() => target.current?.scrollIntoView?.({block:'start'}))
    return () => cancelAnimationFrame(frame)
  }, [first.questionId, requestedId])

  function record(i: number, id: string, answer: Answer) {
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
    {(layout.shared.length > 0 || figure) && <article className="question-paper">
      <div className="geo-stem-label"><strong>{text('問題','题目')}</strong></div>
      {layout.shared.length > 0 && <ContentRenderer blocks={layout.shared} mathInText />}
      {figure && <div className="tr-sample tr-general">
        <figure className="tr-figure">
          <button type="button" onClick={() => zoom.current?.showModal()}>
            <img src={resolveAssetSrc(figure.src)} alt={figure.alt}/>
            <span>{text('図を拡大','放大图形')}</span>
          </button>
          {figure.caption && <figcaption><MathText value={figure.caption}/></figcaption>}
        </figure>
        <dialog ref={zoom} className="tr-dialog" aria-label={text('図の拡大','放大图形')}>
          <header><strong>{text('図の拡大','放大图形')}</strong>
            <button type="button" onClick={() => zoom.current?.close()}>{text('閉じる','关闭')}</button></header>
          <img src={resolveAssetSrc(figure.src)} alt={figure.alt}/>
        </dialog>
      </div>}
    </article>}
    {items.map(({question,answers},i) => {
      const {questionId:id, assets} = question
      const {prompt, previous, requires, starred} = layout.parts[i]
      const ready = requires.every(part => complete[part]) || counts[i] > 0
      const images = question.referenceTable?.flatMap(key => assets?.filter(a => a.id === key) ?? [])
      return <section key={id} ref={requestedId===id ? target : undefined} className="geo-part"
        aria-label={text('小問 ', '小问 ') + (i+1)}>
        <div className="geo-part-prompt">
          <strong>{starred && '＊'}({i+1})</strong>
          {!!prompt.length && <ContentRenderer blocks={prompt} assets={assets} mathInText />}
        </div>
        {ready ? <>
          {!!previous.length && <ContentRenderer blocks={previous} mathInText />}
          {!!images?.length && !question.blanks.some(b => lookupRanges[b.id]) &&
            <TrigonometryReferenceTable images={images} />}
          <GeometryPracticeFlow key={attempt} question={question} partId={id} sharedFigure={!!figure}
            answers={answers} busy={!!busy} onBusyChange={setBusy}
            onAnswered={(blankId,answer) => record(i,blankId,answer)} />
          {complete[i] && <Completion question={question} answers={answers} />}
        </> : <p className="geo-wait">{text('前の小問の結果を使います。','本问将用到前面小问的结果。')}</p>}
      </section>
    })}
    {done === total && <div className="v2-empty-card">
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
