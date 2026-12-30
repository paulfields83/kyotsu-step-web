import { useRef, useState, type ReactNode } from 'react'
import { InlineMath } from 'react-katex'
import { MathText } from '../components/learning/MathText'
import { resolveAssetSrc } from '../components/question/ContentRenderer'
import type { PracticeAnswerResult, PublicPracticeQuestion } from '../domain/practice'
import { useI18n } from '../i18n/runtime'
import { practiceRepository } from '../repositories/practiceRepository'
import './triangle-ratio-sample.css'

type Answer = PracticeAnswerResult & { selectedLabel: string }
type Props = {
  question: PublicPracticeQuestion
  answers: Record<string, Answer>
  busy: boolean
  onBusyChange: (id: string | null) => void
  onAnswered: (id: string, answer: Answer) => void
}

const functions = ['sin', 'cos', 'tan']
const marks = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮'

export function TriangleRatioSample({ question, answers, busy, onBusyChange, onAnswered }: Props) {
  const { text } = useI18n()
  const [expanded, setExpanded] = useState(false)
  const [failed, setFailed] = useState(false)
  const review = useRef<HTMLDialogElement>(null)
  const zoom = useRef<HTMLDialogElement>(null)
  const figure = question.assets?.find(asset => asset.id === 'trig-238-1-figure')
  const blanks = question.solutionSteps.flatMap(step => step.blankIds)
    .map(id => question.blanks.find(blank => blank.id === id)!)
  const first = blanks.findIndex(blank => !answers[blank.id]?.resolved)
  const current = first < 0 ? blanks.length : first
  const mistakes = blanks.flatMap(({ id }, index) => {
    const a = answers[id]
    return a?.resolved && !a.correct ? [index] : []
  })

  function label(i: number) {
    const blank = blanks[i]
    const a = answers[blank.id]
    if (!a?.resolved) return ''
    return a.correct ? a.selectedLabel : blank.options.find(o => a.correctOptionIds?.includes(o.id))?.label ?? ''
  }

  function field(i: number) {
    if (i < 3) return [text('求める辺', '待求边'), text('斜辺の平方', '斜边的平方'), text('斜辺の長さ', '斜边长')][i]
    const pos = i - 3
    return functions[Math.floor(pos / 4)] + ' θ · ' +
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
      setExpanded(false)
      onAnswered(blank.id, { ...result, selectedLabel: option.label })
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
    return <div className="tr-options" id={"practice-options-" + blanks[current].id} role="group" aria-label={field(current)}>
      {blanks[current].options.map((option, i) => (
        <button type="button" disabled={busy} key={option.id} onClick={() => choose(option.id)}>
          <small>{i + 1}</small><MathText value={option.label} />
        </button>
      ))}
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

  return <section className="tr-sample">
    <div className="tr-top">
      <h2 className="solution-heading">{text('解答', '解答')}</h2>
      <button type="button" className="tr-review" disabled={!mistakes.length}
        onClick={() => review.current?.showModal()}>
        {text('誤答を確認する', '查看错答')}（{mistakes.length}）
      </button>
    </div>
    <div className="tr-layout">
      {figure && <aside className="tr-figure">
        <button type="button" onClick={() => zoom.current?.showModal()}>
          <img src={resolveAssetSrc(figure.src)} alt={figure.alt} />
          <span>{text('図を拡大', '放大图形')}</span>
        </button>
        <div className="tr-sides">
          <InlineMath math="AC=8" /><InlineMath math="BC=15" />
          {current >= 3 && <span><InlineMath math="AB=" /><MathText value={label(2)} /></span>}
        </div>
      </aside>}
      <div className="tr-work">
        <p><MathText value={text('図の $\\theta$ は「シータ」と読みます。直角の向かいにある辺が斜辺です。', '图中的 $\\theta$ 读作“西塔”。直角对面的边就是斜边。')} /></p>
        <p>{text('先に求める辺は ', '先求 ')}{cell(0)}{text(' です。', '。')}</p>
        {options(0)}
        {current >= 1 && <>
          <p><MathText value={text('直角をつくる二辺の長さは $8$ と $15$ です。三平方の定理より、', '两条直角边长为 $8$ 和 $15$。由勾股定理得')} /></p>
          {equation(1, <><InlineMath math="AB^2=" />{cell(1)}{current >= 2 && <InlineMath math="=289" />}</>)}
          {options(1)}
        </>}
        {current >= 2 && <>
          <p>{text('辺の長さは正なので、式 (1) から正の値を選びます。', '边长为正，对式 (1) 两边取正平方根。')}</p>
          {equation(2, <><InlineMath math={'AB=\\sqrt{289}='} />{cell(2)}</>)}
          {options(2)}
        </>}
        {current >= 3 && <>
          <p className="tr-intro"><MathText value={text('角 $\\theta$ は頂点 $A$ にあります。この角を基準に辺の比を書き、図と式 (2) の長さを代入しましょう。', '角 $\\theta$ 在顶点 $A$。以这个角为基准写出边的比，再代入图中和式 (2) 中的边长。')} /></p>
          {functions.map((name, index) => {
            const i = 3 + index * 4
            return current >= i && <div className="tr-ratio" key={name}>
              {equation(index + 3, <>
                <InlineMath math={'\\' + name + '\\theta='} />
                {fraction(i)}<InlineMath math="=" />{fraction(i + 2)}
              </>)}
              {options(i, 4)}
            </div>
          })}
        </>}
      </div>
    </div>
    <dialog ref={review} className="tr-dialog" aria-labelledby="tr-review-title">
      <header><strong id="tr-review-title">{text('誤答の確認', '错答记录')}（{mistakes.length}）</strong>
        <button type="button" onClick={() => review.current?.close()}>{text('閉じる', '关闭')}</button></header>
      {mistakes.map(i => {
        const a = answers[blanks[i].id]
        return <div className="tr-record" key={blanks[i].id}>
          <strong>{marks[i]} {field(i)}</strong>
          <div><span>{text('選んだ答え ', '所选答案 ')}<MathText value={a.selectedLabel} /></span>
            <span>{text('正解 ', '正确答案 ')}<MathText value={label(i)} /></span></div>
          {a.wrongReason && <p><MathText value={a.wrongReason} /></p>}
        </div>
      })}
    </dialog>
    {figure && <dialog ref={zoom} className="tr-dialog" aria-label={text('図の拡大', '放大图形')}>
      <header><strong>{text('直角三角形', '直角三角形')} ABC</strong>
        <button type="button" onClick={() => zoom.current?.close()}>{text('閉じる', '关闭')}</button></header>
      <img src={resolveAssetSrc(figure.src)} alt={figure.alt} />
    </dialog>}
  </section>
}
