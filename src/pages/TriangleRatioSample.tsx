import { useEffect, useRef, useState, type ReactNode } from 'react'
import { InlineMath } from 'react-katex'
import { MathText } from '../components/learning/MathText'
import { resolveAssetSrc } from '../components/question/ContentRenderer'
import type { PracticeAnswerResult, PublicPracticeQuestion } from '../domain/practice'
import { useI18n } from '../i18n/runtime'
import { practiceRepository } from '../repositories/practiceRepository'
import { progressKey } from '../domain/geometryDirectory'
import { GeometryRows, initialFigure } from './GeometryRows'
import { exerciseKey, geometryRows } from './geometryRowsPlan'
import './triangle-ratio-sample.css'

type Answer = PracticeAnswerResult & { selectedLabel: string; firstWrong?: Retry }
type Props = {
  question: PublicPracticeQuestion
  answers: Record<string, Answer>
  busy: boolean
  onBusyChange: (id: string | null) => void
  onAnswered: (id: string, answer: Answer) => void
}

type Retry = { blank: string; option: string; reason?: string }
function readRetry(key: string, blank?: PublicPracticeQuestion['blanks'][number]): Retry | undefined {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (blank && value?.blank === blank.id && blank.options.some(o => o.id === value.option)) return value
  } catch { /* The in-memory choice still works without persistent storage. */ }
}

const functions = ['sin', 'cos', 'tan']
const marks = Array.from('①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳㉑㉒㉓㉔㉕㉖㉗㉘㉙㉚')

export function GeometryPracticeFlow({ question, answers: saved, busy, onBusyChange, onAnswered }: Props) {
  const { text } = useI18n()
  const [expanded, setExpanded] = useState(true)
  const [failed, setFailed] = useState(false)
  const review = useRef<HTMLDialogElement>(null)
  const zoom = useRef<HTMLDialogElement>(null)
  const [zoomed, setZoomed] = useState('')
  const [hintCount, setHintCount] = useState(0)
  const key = exerciseKey(question.questionId)
  const triangle = (key === '238-1' || key === '238-2') && [15,17,21].includes(question.blanks.length)
  const second = key === '238-2'
  const extended = triangle && question.blanks.length > 15
  const lengthIndex = extended ? 4 : 2
  const ratioStarts = extended ? (second ? [5,10,15] : [5,9,13]) : [3,7,11]
  const figure = initialFigure(question)
  const large = question.assets?.find(asset => asset.id === zoomed)
  const rows = triangle ? [] : geometryRows(question)
  const blanks = question.solutionSteps.flatMap(step => step.blankIds)
    .map(id => question.blanks.find(blank => blank.id === id)!)
  const first = blanks.findIndex(blank => !saved[blank.id]?.resolved)
  // Keep later saved answers, but reveal them only after the missing calculation.
  const answers = first < 0 ? saved : Object.fromEntries(blanks.slice(0, first).map(b => [b.id, saved[b.id]]))
  const current = first < 0 ? blanks.length : first
  const retryKey = progressKey(question) + ':retry'
  const [retry, setRetry] = useState(() => readRetry(retryKey,blanks[current]))
  const [wrong, setWrong] = useState(retry?.option)
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!current || !panel.current) return
    const el = panel.current
    const rect = el.getBoundingClientRect()
    if (rect.bottom > window.innerHeight-85 || rect.top < 120) {
      window.scrollTo({top:window.scrollY+rect.top-Math.max(140,window.innerHeight*.42),behavior:'instant'})
    }
  }, [current])
  const mistakes = blanks.flatMap(({ id }, index) => {
    const a = answers[id]
    return a?.resolved && (!a.correct || a.firstWrong) ? [index] : []
  })

  const reviewed = retry ? [...mistakes,current] : mistakes
  function label(i: number) {
    const blank = blanks[i]
    const a = answers[blank.id]
    if (!a?.resolved) return ''
    return a.correct ? a.selectedLabel : blank.options.find(o => a.correctOptionIds?.includes(o.id))?.label ?? ''
  }

  function field(i: number) {
    if (!triangle) {
      const row = rows.find(r => r.start <= i && r.end >= i)
      if (row?.number) return text('式 ', '式 ') + '(' + row.number + ')'
      return text('空欄 ', '选择空 ') + (i + 1)
    }
    if (extended && i === 2) return text('平方の計算','计算平方和或差')
    if (extended && i === 3) return text('正の平方根','正平方根')
    if (i <= lengthIndex) return [text('求める辺', '待求边'), second ? text('直角辺の平方', '直角边的平方') : text('斜辺の平方', '斜边的平方'), second ? text('直角辺の長さ', '直角边长') : text('斜辺の長さ', '斜边长')][i === lengthIndex ? 2 : i]
    const index = i >= ratioStarts[2] ? 2 : i >= ratioStarts[1] ? 1 : 0
    const pos = i - ratioStarts[index]
    if (pos >= 4) return functions[index] + (pos === 5 ? text(' θ · 有理化',' θ · 有理化') : text(' θ · 約分',' θ · 约分'))
    return functions[index] + ' θ · ' +
      (pos % 4 < 2 ? text('辺の比', '边的比') : text('数値', '数值')) +
      (pos % 2 ? text('の分母', '的分母') : text('の分子', '的分子'))
  }

  async function choose(optionId: string) {
    const blank = blanks[current]
    const option = blank?.options.find(o => o.id === optionId)
    if (!option || busy) return
    setFailed(false)
    onBusyChange(blank.id)
    try {
      const result = await practiceRepository.submitAnswer(question.questionId, blank.id, [optionId])
      // Keep the first attempt for review, but advance only after the learner corrects it.
      if (!result.correct) {
        const firstTry = retry ?? {blank:blank.id, option:option.id, reason:result.wrongReason}
        setRetry(firstTry)
        setWrong(option.id)
        try { localStorage.setItem(retryKey, JSON.stringify(firstTry)) } catch { /* In memory only. */ }
        onBusyChange(null)
        return
      }
      setHintCount(0)
      setExpanded(true)
      setWrong(undefined)
      setRetry(undefined)
      try { localStorage.removeItem(retryKey) } catch { /* In memory only. */ }
      onAnswered(blank.id, { ...result, selectedLabel:option.label, ...(retry && {firstWrong:retry}) })
    } catch {
      onBusyChange(null)
      setFailed(true)
    }
  }

  function cell(i: number) {
    const a = answers[blanks[i].id]
    if (a?.resolved) return (
      <span data-testid={'practice-blank-resolved-' + blanks[i].id} className={'tr-cell ' + (a.correct ? 'tr-ok' : 'tr-error')}>
        {!a.correct && <span className="tr-sr">{text('誤答。正解は', '答错，正确答案为')}</span>}
        <MathText value={label(i)} />
      </span>
    )
    if (i !== current) return <span className="tr-cell tr-wait" aria-hidden="true">{marks[i]}</span>
    return <button type="button" className="tr-cell tr-active" aria-controls={expanded ? "practice-options-" + blanks[i].id : undefined} disabled={busy}
      aria-expanded={expanded} aria-label={marks[i] + ' ' + field(i)}
      onClick={() => setExpanded(open => !open)}>{marks[i]}</button>
  }

  function options(start: number, count = 1) {
    if (!expanded || current < start || current >= start + count) return null
    return <div ref={panel} key={blanks[current].id} className="tr-options" id={"practice-options-" + blanks[current].id} role="group" aria-label={field(current)}>
      {wrong && <span className="tr-retry" role="status">{text('もう一度', '再试一次')}</span>}
      {blanks[current].options.map((option, i) => (
        <button type="button" disabled={busy} aria-invalid={wrong === option.id} key={option.id} onClick={() => choose(option.id)}>
          <small>{i + 1}</small><span className={option.label.length > 26 ? 'tr-choice tr-choice-long' : 'tr-choice'}><MathText value={option.label} /></span>
        </button>
      ))}
      {!!blanks[current].hints?.length && <div className="tr-hints">
        <button type="button" disabled={hintCount >= blanks[current].hints!.length}
          onClick={() => setHintCount(n => n + 1)}>{text('ヒントを見る', '查看提示')} {hintCount}/{blanks[current].hints!.length}</button>
        {blanks[current].hints!.slice(0, hintCount).map((hint,i) => <p key={i}><MathText value={hint} /></p>)}
      </div>}
      {failed && <span role="alert">{text('送信できませんでした。もう一度お試しください。', '提交失败，请重试。')}</span>}
    </div>
  }

  function equation(number: number, content: ReactNode) {
    return <div className="tr-equation">
      <div className="tr-math">{content}</div>
      <span className="tr-tag">({number})</span>
    </div>
  }
  function fraction(i: number) {
    return <span className="tr-fraction">{cell(i)}{cell(i + 1)}</span>
  }

  function diagram(assetId: string, caption?: string, withLengths = false) {
    const asset = question.assets?.find(a => a.id === assetId)
    if (!asset) return null
    return <figure className="tr-figure">
      <button type="button" onClick={() => { setZoomed(asset.id); zoom.current?.showModal() }}>
        <img src={resolveAssetSrc(asset.src)} alt={asset.alt} />
        <span>{text('図を拡大', '放大图形')}</span>
      </button>
      {caption && <figcaption><MathText value={caption} /></figcaption>}
      {withLengths && <figcaption className="tr-sides">
        <InlineMath math={second ? 'AC=4' : 'AC=8'} /><InlineMath math={second ? 'AB=8' : 'BC=15'} />
        <span><InlineMath math={second ? 'BC=' : 'AB='} /><MathText value={label(lengthIndex)} /></span>
      </figcaption>}
    </figure>
  }

  return <section className={'tr-sample' + (triangle ? '' : ' tr-general')}>
    {figure && diagram(figure.assetId, figure.caption)}
    <div className="tr-top">
      <h2 className="solution-heading">{text('解答', '解答')}</h2>
      <button type="button" className="tr-review" disabled={!reviewed.length}
        onClick={() => review.current?.showModal()}>
        {text('誤答を確認する', '查看错答')}（{reviewed.length}）
      </button>
    </div>
    {!triangle ? <GeometryRows {...{question, rows, current, answers, blanks, label, cell, options, diagram, expanded, busy}}
      toggle={() => setExpanded(open => !open)} /> : <div className="tr-work">
      <p><MathText value={text('図の $\\theta$ は「シータ」と読みます。直角の向かいにある辺が斜辺です。', '图中的 $\\theta$ 读作“西塔”。直角对面的边就是斜边。')} /></p>
      <p>{text('先に求める辺は ', '先求 ')}{cell(0)}{text(' です。', '。')}</p>
      {options(0)}
      {current >= 1 && <>
        <p><MathText value={second ? text('斜辺は $8$、一方の直角辺は $4$ です。三平方の定理より、', '已知斜边长为 $8$，一条直角边长为 $4$。由勾股定理得') : text('直角をつくる二辺の長さは $8$ と $15$ です。三平方の定理より、', '两条直角边长为 $8$ 和 $15$。由勾股定理得')} /></p>
        {equation(1, <><InlineMath math={second ? 'BC^2=' : 'AB^2='} />{cell(1)}{extended ? <><InlineMath math="=" />{cell(2)}</> : current >= 2 && <InlineMath math={second ? '=48' : '=289'} />}</>)}
        {options(1, extended ? 2 : 1)}
      </>}
      {current >= lengthIndex - (extended ? 1 : 0) && <>
        <p>{text('辺の長さは正なので、式 (1) から正の値を選びます。', '边长为正，对式 (1) 两边取正平方根。')}</p>
        {equation(2, extended ? <><InlineMath math={second ? 'BC=' : 'AB='} />{cell(3)}<InlineMath math="=" />{cell(4)}</> : <><InlineMath math={second ? 'BC=\\sqrt{48}=' : 'AB=\\sqrt{289}='} />{cell(2)}</>)}
        {options(extended ? 3 : 2, extended ? 2 : 1)}
      </>}
      {current > lengthIndex && <>
        {figure && diagram(figure.assetId, undefined, true)}
        <p><MathText value={text('角 $\\theta$ は頂点 $A$ にあります。この角を基準に辺の比を書き、図と式 (2) の長さを代入しましょう。', '角 $\\theta$ 在顶点 $A$。以这个角为基准写出边的比，再代入图中和式 (2) 中的边长。').replace('$A$', second ? '$B$' : '$A$')} /></p>
        {functions.map((name, index) => {
          const i = ratioStarts[index]
          const count = (ratioStarts[index+1] ?? blanks.length) - i
          return current >= i && <div className="tr-ratio" key={name}>
            {equation(index + 3, <>
              <InlineMath math={'\\' + name + '\\theta='} />
              {fraction(i)}<InlineMath math="=" />{fraction(i + 2)}
              {Array.from({length:count-4},(_,j) => current >= i+4+j && <span className="tr-reduce" key={j}><InlineMath math="=" />{cell(i+4+j)}</span>)}
              {second && !extended && current > i + 3 && <InlineMath math={['=\\frac12','=\\frac{\\sqrt3}2','=\\frac1{\\sqrt3}'][index]} />}
            </>)}
            {options(i, count)}
          </div>
        })}
      </>}
    </div>}
    <dialog ref={review} className="tr-dialog" aria-labelledby="tr-review-title">
      <header><strong id="tr-review-title">{text('誤答の確認', '错答记录')}（{reviewed.length}）</strong>
        <button type="button" onClick={() => review.current?.close()}>{text('閉じる', '关闭')}</button></header>
      {reviewed.map(i => {
        if (retry && i === current) return <div className="tr-record" key={retry.blank}>
          <strong>{marks[i]} {field(i)}</strong>
          <div>{text('選んだ答え ', '所选答案 ')}<MathText value={blanks[i].options.find(o => o.id === retry.option)?.label ?? ''} /></div>
          {retry.reason && <p><MathText value={retry.reason} /></p>}
        </div>
        const a = answers[blanks[i].id]
        const chosen = blanks[i].options.find(o => o.id === a.firstWrong?.option)?.label ?? a.selectedLabel
        const reason = a.firstWrong?.reason ?? a.wrongReason
        return <div className="tr-record" key={blanks[i].id}>
          <strong>{marks[i]} {field(i)}</strong>
          <div><span>{text('選んだ答え ', '所选答案 ')}<MathText value={chosen} /></span>
            <span>{text('正解 ', '正确答案 ')}<MathText value={label(i)} /></span></div>
          {reason && <p><MathText value={reason} /></p>}
        </div>
      })}
    </dialog>
    <dialog ref={zoom} className="tr-dialog" aria-label={text('図の拡大', '放大图形')}>
      <header><strong>{text('図の拡大', '放大图形')}</strong>
        <button type="button" onClick={() => zoom.current?.close()}>{text('閉じる', '关闭')}</button></header>
      {large && <img src={resolveAssetSrc(large.src)} alt={large.alt} />}
    </dialog>
  </section>
}
