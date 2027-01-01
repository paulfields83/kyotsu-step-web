import { RoadPractice } from './RoadPractice'
import { GeometryExercise, type LoadedPart } from './GeometryExercise'
import { lookupRanges } from './PracticeTrigTable'
import { gradeGeometryChoice, pendingChoice } from './geometryAnswer'
import { GeometryPracticeFlow } from './TriangleRatioSample'
import { InlineMath } from 'react-katex'
import { GuidedPracticePage } from './GuidedPracticePage'
import { Check, Circle, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { directoryHref, isGeometryId, progressKey as reviewedPracticeProgressKey, sessionHref } from '../domain/geometryDirectory'
import { ContentRenderer } from '../components/question/ContentRenderer'
import { MathText } from '../components/learning/MathText'
import { exerciseParts, geometryCategories, geometryUnit } from '../domain/geometryExercises'
import './geometry-practice.css'
import { fillResolvedMathHoles, markMathHole } from '../domain/textbookFormulaFill'
import { TrigonometryReferenceTable } from '../components/learning/TrigonometryReferenceTable'
import { ProgressBar } from '../components/ui/Primitives'
import type { PracticeAnswerResult, PublicPracticeBlank, PublicPracticeQuestion } from '../domain/practice'
import { practiceRepository } from '../repositories/practiceRepository'
import { useI18n } from '../i18n/runtime'
import './geometry-measurement-reading.css'

type BlankState = PracticeAnswerResult & {
  selectedLabel: string
}

function isGeometryMeasurementPractice(question: PublicPracticeQuestion) {
  return geometryUnit(question.majorUnit)
}

function keepsReviewedPracticeProgress(question: PublicPracticeQuestion) {
  return question.interaction.retryUntilCorrect || isGeometryMeasurementPractice(question)
}

function readPracticeAnswers(value: string | null): Record<string, BlankState | undefined> {
  try {
    const parsed: unknown = JSON.parse(value ?? '{}')
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, BlankState | undefined>
    }
  } catch { /* A malformed record should not discard the other parts. */ }
  return {}
}

function readReviewedPracticeProgress(question: PublicPracticeQuestion | undefined): Record<string, BlankState> {
  if (!question || !keepsReviewedPracticeProgress(question)) return {}
  try {
    const storage = window.localStorage
    const current = storage.getItem(reviewedPracticeProgressKey(question))
    const previous = question.previousVersions ?? []
    const saved = current !== null
      ? readPracticeAnswers(current)
      : Object.assign({}, ...previous.map((version) => readPracticeAnswers(storage.getItem(reviewedPracticeProgressKey(version)))))
    // Keep graded selections and mistake history, but retire text from the old solution.
    const refreshFeedback = current === null && 'refreshFeedbackOnUpgrade' in question
      ? question.refreshFeedbackOnUpgrade : undefined
    const priorTower = current === null && question.questionId === 'math-trig-practice-example-35-main' && question.revision === 4
    const priorTree = current === null && question.questionId === 'math-trig-practice-practice-244-main' && question.revision === 9
    const valid: Record<string, BlankState> = {}
    for (const id of question.solutionSteps.flatMap((step) => step.blankIds)) {
      const state = saved[id]
      const blank = question.blanks.find((candidate) => candidate.id === id)
      const optionIds = state?.selectedOptionIds
      const correctIds = state?.correctOptionIds
      const validSelection = blank && state?.resolved === true && Array.isArray(optionIds) && optionIds.length === 1
        && blank.options.some((option) => option.id === optionIds[0] && option.label === state.selectedLabel)
      const validFeedback = state?.correct === true || (isGeometryMeasurementPractice(question) && state?.correct === false
        && blank && Array.isArray(correctIds) && correctIds.length > 0
        && correctIds.every((id) => blank.options.some((option) => option.id === id)))
      if (validSelection && validFeedback && state) {
        valid[id] = refreshFeedback ? {
          ...state, explanation: undefined,
          completionContent: refreshFeedback !== 'steps-and-ending' ? state.completionContent
            : question.questionId === 'math-trig-practice-practice-263-2' && question.revision === 5
              ? state.completionContent?.filter((block: { type: string; assetId?: string }) => block.type === 'image' && block.assetId === 'r07-p263-2-image-3')
              : undefined,
        } : priorTower || priorTree ? {
          ...state, explanation: undefined, fullExplanation: undefined,
          completionContent: priorTower
            ? state.completionContent?.filter((block: { id: string }) => block.id === 'r07-ex35-1-b32')
            : state.completionContent,
        } : state
      } else if (!previous.length) {
        break
      }
      // Merged exercises may have saved answers after a gap between parts.
      // The normal step gate still keeps those later blanks hidden.
    }
    return valid
  } catch {
    return {}
  }
}

const circledMarkers = ['①','②','③','④','⑤','⑥','⑦','⑧','⑨','⑩','⑪','⑫','⑬','⑭','⑮','⑯','⑰','⑱','⑲','⑳']

function promptParts(prompt: string) {
  return prompt.split(/(【[^】]+】)/g).filter(Boolean)
}

function markerValue(part: string) {
  const match = part.match(/^【([^】]+)】$/)
  return match?.[1]
}

function geometryFormulaPrompt(prompt: string, formulaTemplate: string) {
  const trailingAnswer = prompt.match(/^([\s\S]*?)\s*【[^】]+】\s*$/)
  if (!trailingAnswer) return prompt

  const instruction = trailingAnswer[1].trim()
  const formulaPrefix = formulaTemplate.replace(/(?:□|\\square)\s*$/, '')
  const mathOnly = instruction.match(/^\$([^$]+)\$$/)?.[1]
  return mathOnly?.replace(/\s+/g, '') === formulaPrefix.replace(/\s+/g, '') ? '' : instruction
}

function PracticeBlankLine({
  questionId,
  blank,
  answer,
  busy,
  onBusyChange,
  onAnswered,
  equationNumber,
  currentMarker,
  resolvedLabelsByMarker,
  continuous,
  revealCorrectFormula,
  inlineRetry,
  collapseWrongChoice,
}: {
  questionId: string
  blank: PublicPracticeBlank
  answer?: BlankState
  busy: boolean
  onBusyChange: (blankId: string | null) => void
  onAnswered: (blankId: string, state: BlankState) => void
  equationNumber?: number
  currentMarker: string
  resolvedLabelsByMarker: Record<string, string>
  continuous: boolean
  revealCorrectFormula: boolean
  inlineRetry: boolean
  collapseWrongChoice: boolean
}) {
  const { text } = useI18n()
  const [submitError, setSubmitError] = useState('')
  const [hintCount, setHintCount] = useState(0)
  const [choicesOpen, setChoicesOpen] = useState(revealCorrectFormula || inlineRetry)
  const formulaTemplate = revealCorrectFormula
    ? blank.formulaTemplate?.replaceAll('□', '\\square ')
    : blank.formulaTemplate
  const parts = promptParts(revealCorrectFormula && formulaTemplate && /^【[^】]+】$/.test(blank.prompt) ? ''
    : revealCorrectFormula && formulaTemplate
    ? geometryFormulaPrompt(blank.prompt, formulaTemplate)
    : blank.prompt)
  const hasInteractiveMarker = parts.some((part) => markerValue(part) === currentMarker)
  const resolvedPrompt = parts.map((part) => {
    const marker = markerValue(part)
    if (!marker || marker === currentMarker) return part
    return resolvedLabelsByMarker[marker] ?? part
  }).join('')

  const correctLabels = answer?.correctOptionIds
    ?.map((id) => blank.options.find((option) => option.id === id)?.label)
    .filter((label): label is string => Boolean(label)) ?? []
  const formulaValue = answer?.resolved
    ? answer.correct ? answer.selectedLabel : revealCorrectFormula ? correctLabels[0] : undefined
    : undefined
  const filledFormula = formulaTemplate && fillResolvedMathHoles(formulaTemplate, [blank.id], formulaValue
    ? { [blank.id]: { resolved: true, value: formulaValue.replace(/^\$|\$$/g, '') } }
    : undefined, (value, state) => revealCorrectFormula
    ? state === 'resolved' ? String.raw`\textcolor{#265e96}{\boxed{\textcolor{#18283a}{${value}}}}` : markMathHole(String.raw`\phantom{00}`, state)
    : value)
  const inlineGeometryAnswer = <span className="geometry-filled-answer" data-testid={`practice-blank-resolved-${blank.id}`}>
    <MathText value={formulaValue ?? correctLabels.join('、')} />
  </span>
  const inlineTrigger = <button type="button" className="reading-inline-blank" aria-expanded={choicesOpen}
    aria-controls={`practice-options-${blank.id}`} onClick={() => setChoicesOpen(!choicesOpen)}>
    {revealCorrectFormula ? <span aria-label={text('選択肢を開く', '展开选项')}>{'\u3000'}</span> : answer ? text('もう一度', '重试') : text('選択', '选择')}
  </button>
  const explanation = (revealCorrectFormula || inlineRetry) && answer?.explanation?.trim().replace(/。$/, '') === formulaValue?.trim()
    ? undefined
    : answer?.explanation?.trim()

  const choose = async (optionId: string) => {
    if (busy || answer?.resolved) return
    const selected = blank.options.find((option) => option.id === optionId)
    if (!selected) return
    onBusyChange(blank.id)
    setSubmitError('')
    try {
      const result = await practiceRepository.submitAnswer(questionId, blank.id, [optionId])
      onAnswered(blank.id, { ...result, selectedLabel: selected.label })
      if (inlineRetry && (result.correct || collapseWrongChoice)) setChoicesOpen(false)
    } catch {
      onBusyChange(null)
      setSubmitError(text('解答を送信できませんでした。もう一度お試しください。', '提交失败，请重试。'))
    }
  }

  return (
    <div className={`practice-blank-block${!answer?.resolved ? ' practice-blank-block--active' : ''}`}>
      <div className="practice-blank-line">
        {filledFormula && revealCorrectFormula && (
          <div className="geo-equation" data-testid={`practice-formula-${blank.id}`}>
            <div className="geo-equation-body">
              {answer?.resolved ? (
                <span data-testid={`practice-blank-resolved-${blank.id}`}><InlineMath math={filledFormula} /></span>
              ) : (
                <button type="button" className="geo-equation-button" aria-expanded={choicesOpen}
                  aria-label={text('式の空欄を選ぶ', '选择公式中的空格') + ' ' + equationNumber}
                  aria-controls={`practice-options-${blank.id}`}
                  onClick={() => setChoicesOpen(!choicesOpen)}>
                  <InlineMath math={filledFormula} />
                </button>
              )}
            </div>
            <span className="geo-equation-label">({equationNumber})</span>
          </div>
        )}
        {filledFormula && !revealCorrectFormula && (
          <div className={revealCorrectFormula ? 'geometry-practice-formula' : undefined}
            data-testid={`practice-formula-${blank.id}`}>
            <MathText value={'$' + filledFormula + '$'} />
          </div>
        )}
        {parts.map((part, index) => {
          const marker = markerValue(part)
          if (!marker) return <span key={`${blank.id}-text-${index}`}><MathText value={part} /></span>
          if (marker !== currentMarker) {
            const substituted = resolvedLabelsByMarker[marker]
            return substituted
              ? <strong key={`${blank.id}-ref-${index}`} className="practice-substituted-value"><MathText value={substituted} /></strong>
              : <span key={`${blank.id}-ref-${index}`}>{part}</span>
          }
          if ((revealCorrectFormula || inlineRetry) && answer?.resolved) return <span key={`${blank.id}-current-${index}`}>{inlineGeometryAnswer}</span>
          if (inlineRetry || revealCorrectFormula) return <span key={`${blank.id}-current-${index}`}>{inlineTrigger}</span>
          return answer?.resolved ? (
            <span key={`${blank.id}-current-${index}`} className="practice-answer-pair">
              <span data-testid={`practice-blank-resolved-${blank.id}`}
                className={`reading-inline-answer${answer.correct ? '' : ' reading-inline-answer--wrong'}`}>
                {answer.correct ? <Check size={14} aria-hidden="true" /> : <X size={14} aria-hidden="true" />}
                <strong><MathText value={answer.selectedLabel} /></strong>
              </span>
              {!answer.correct && (
                <span className="reading-inline-answer practice-correct-inline"
                  data-testid={`practice-inline-correct-${blank.id}`}>
                  <Check size={14} aria-hidden="true" />
                  <small>{text('正解', '正确答案')}：</small>
                  <strong><MathText value={correctLabels.join('、')} /></strong>
                </span>
              )}
            </span>
          ) : (
            <span
              key={`${blank.id}-current-${index}`}
              className={`reading-inline-blank${answer && !answer.correct ? ' reading-inline-blank--wrong' : ''}`}
            >
              {answer && !answer.correct ? <X size={14} aria-hidden="true" /> : <Circle size={13} aria-hidden="true" />}
              <span>{marker}</span>
              <strong>{answer && !answer.correct ? answer.selectedLabel : text('選択', '选择')}</strong>
            </span>
          )
        })}
        {/* ZIP authored practice prompts often contain no 【①】 marker.
            Use the SAME existing inline-answer button, not a new UI style. */}
        {!hasInteractiveMarker && !(revealCorrectFormula && formulaTemplate) && (answer?.resolved && revealCorrectFormula
          ? inlineGeometryAnswer
          : answer?.resolved ? (
          <span className="practice-answer-pair">
            <span className={`reading-inline-answer${answer.correct ? '' : ' reading-inline-answer--wrong'}`}
              data-testid={`practice-blank-resolved-${blank.id}`}>
              {answer.correct ? <Check size={14} aria-hidden="true" /> : <X size={14} aria-hidden="true" />}
              <strong><MathText value={answer.selectedLabel} /></strong>
            </span>
            {!answer.correct && (
              <span className="reading-inline-answer practice-correct-inline"
                data-testid={`practice-inline-correct-${blank.id}`}>
                <Check size={14} aria-hidden="true" />
                <small>{text('正解', '正确答案')}：</small>
                <strong><MathText value={correctLabels.join('、')} /></strong>
              </span>
            )}
          </span>
        ) : (
          <span data-testid={`practice-blank-trigger-${blank.id}`}
            className={`reading-inline-blank${answer && !answer.correct ? ' reading-inline-blank--wrong' : ''}`}
            aria-label={blank.prompt}>
            {answer && !answer.correct ? <X size={14} aria-hidden="true" /> : <Circle size={13} aria-hidden="true" />}
            <strong>{answer && !answer.correct ? answer.selectedLabel : text('選択', '选择')}</strong>
          </span>
        ))}
      </div>
      {inlineRetry && !choicesOpen && answer && !answer.correct && !answer.resolved && (
        <p className="practice-inline-error" role="status">{text('もう一度考えてみよう。', '再试一次。')}</p>
      )}

      {answer?.resolved && !answer.correct && revealCorrectFormula ? (
        <>
          <div className="geometry-inline-feedback" role="status" data-testid={`practice-answer-feedback-${blank.id}`}>
            <p>
              <strong>{text('不正解', '回答错误')}</strong>
              <span data-testid={`practice-selected-answer-${blank.id}`}>
                {text('選んだ答え ', '你选的答案 ')}<MathText value={answer.selectedLabel} />
              </span>
            </p>
            {answer.wrongReason && <p>{text('ヒント：', '提示：')}<MathText value={answer.wrongReason} /></p>}
          </div>
          {explanation && (
            <p className="practice-reading-continuation" data-testid={`practice-explanation-${blank.id}`}>
              <MathText value={explanation} />
            </p>
          )}
        </>
      ) : answer?.resolved && answer.correct && continuous ? (
        explanation && (
          <p className="practice-reading-continuation" data-testid={`practice-explanation-${blank.id}`}>
            <MathText value={explanation} />
          </p>
        )
      ) : answer?.resolved ? (
        <div className={`practice-answer-feedback${answer.correct ? '' : ' practice-answer-feedback--wrong'}`}
          data-testid={`practice-answer-feedback-${blank.id}`}>
          <strong>{answer.correct ? text('正解', '回答正确') : text('不正解', '回答错误')}</strong>
          {!answer.correct && (
            <>
              <p data-testid={`practice-selected-answer-${blank.id}`}>
                {text('あなたの解答', '你的答案')}：<MathText value={answer.selectedLabel} />
              </p>
              <p data-testid={`practice-correct-answer-${blank.id}`}>
                {text('正解', '正确答案')}：<MathText value={correctLabels.join('、')} />
              </p>
              {answer.wrongReason && <p>{text('誤答の理由', '错误原因')}：<MathText value={answer.wrongReason} /></p>}
            </>
          )}
          {answer.explanation && (
            <div className="practice-answer-feedback__explanation" data-testid={`practice-explanation-${blank.id}`}>
              <strong>{text('解説', '解说')}</strong>
              <p><MathText value={answer.explanation} /></p>
            </div>
          )}
        </div>
      ) : ((!inlineRetry && !revealCorrectFormula) || choicesOpen) && (
        <div className="reading-inline-choice-panel" id={`practice-options-${blank.id}`}>
          {!continuous && <div className="reading-inline-choice-panel__head">
            <strong><MathText value={resolvedPrompt} /></strong>
          </div>}
          <div className="reading-choice-options" role="group" aria-label={blank.prompt}>
            {blank.options.map((option, index) => {
              const selectedWrong = Boolean(answer && !answer.correct && answer.selectedOptionIds.includes(option.id))
              return (
                <button
                  type="button"
                  key={option.id}
                  className={`reading-choice-option${selectedWrong ? ' reading-choice-option--wrong' : ''}`}
                  disabled={busy}
                  onClick={() => void choose(option.id)}
                >
                  <span>{String.fromCharCode(65 + index)}</span>
                  <div className="practice-option-content"><p><MathText value={option.label} /></p></div>
                </button>
              )
            })}
          </div>
          {blank.hints && (
            <div className="reading-staged-hints">
              <button type="button" className="reading-hint-trigger"
                disabled={hintCount >= blank.hints.length}
                onClick={() => setHintCount((count) => count + 1)}>
                {text(`ヒントを見る ${hintCount}/${blank.hints.length}`, `查看提示 ${hintCount}/${blank.hints.length}`)}
              </button>
              {hintCount > 0 && (
                <ol className="reading-hint-steps">
                  {blank.hints.slice(0, hintCount).map((hint, index) => <li key={index}><MathText value={hint} /></li>)}
                </ol>
              )}
            </div>
          )}
          {answer && !answer.resolved && !answer.correct && (
            <p className="practice-inline-error" role="status">
              <MathText value={answer.wrongReason ?? text('もう一度考えてみよう。', '再试一次。')} />
            </p>
          )}
          {submitError && <div className="practice-inline-error" role="alert"><p>{submitError}</p></div>}
        </div>
      )}
    </div>
  )
}

async function restoreAnswers(value: PublicPracticeQuestion) {
  const restored = value.nativeGuidance ? {} : readReviewedPracticeProgress(value)
  if (isGeometryId(value.questionId)) {
    const key = reviewedPracticeProgressKey(value)
    // Earlier versions stored only the first wrong option while awaiting a retry.
    // Recover its grade before exposing any choices for this question.
    const pending = pendingChoice(value, restored)
    if (pending) {
      const { blank, option } = pending
      const answer = await gradeGeometryChoice(value, blank, option)
      restored[blank.id] = answer
    }
    try {
      localStorage.setItem(key+':size',String(value.solutionSteps.flatMap(step => step.blankIds).length))
      if (pending || (Object.keys(restored).length && !localStorage.getItem(key))) {
        localStorage.setItem(key,JSON.stringify(restored))
      }
      localStorage.removeItem(key+':retry')
    } catch { /* Answering is still possible without storage. */ }
  }
  return restored
}

export function PracticeSessionPage() {
  const { questionId = '' } = useParams()
  return <PracticeSession key={questionId} questionId={questionId} />
}

function PracticeSession({ questionId }: { questionId: string }) {
  const { text } = useI18n()
  const [parts, setParts] = useState<LoadedPart[]>([])
  const [question, setQuestion] = useState<PublicPracticeQuestion | undefined>()
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [answers, setAnswers] = useState<Record<string, BlankState>>({})
  const [busyBlankId, setBusyBlankId] = useState<string | null>(null)
  const [openReviews, setOpenReviews] = useState<string[]>([])
  const [attempt, setAttempt] = useState(0)
  const {state: routeState} = useLocation()
  const geometryRoute = isGeometryId(questionId)
  const listHref = geometryRoute ? directoryHref(questionId) : '/learn'
  const [order, setOrder] = useState<string[]>(() =>
    Array.isArray(routeState?.geometryOrder) && routeState.geometryOrder.includes(questionId) ? routeState.geometryOrder : [])
  // A bookmarked exercise has no incoming directory state.
  useEffect(() => {
    if (!geometryRoute || order.length || !question) return
    let active = true
    const unit = question.majorUnit
    practiceRepository.listQuestions({majorUnit:unit}).then(rows => {
      const section = geometryCategories(unit,rows).find(c =>
        c.questions.some(q => exerciseParts(q.questionId).includes(questionId)))
      if (active && section) setOrder(section.questions.flatMap(q => exerciseParts(q.questionId)))
    }).catch(() => { /* The return link still works without a next question. */ })
    return () => { active = false }
  }, [geometryRoute,order.length,question,questionId])

  useEffect(() => {
    let current = true
    const ids = exerciseParts(questionId)
    Promise.all(ids.map(async id => {
      const value = await practiceRepository.getQuestion(id)
      if (!current || !value || value.questionId !== id) throw new Error('Missing practice question ' + id)
      return { question: value, answers: await restoreAnswers(value) }
    })).then(items => {
      if (!current) return
      const item = items[ids.indexOf(questionId)]
      setQuestion(item.question)
      setAnswers(item.answers)
      if (items.length > 1) setParts(items)
    }).catch(() => { if (current) setLoadError(true) })
      .finally(() => { if (current) setLoading(false) })
    return () => { current = false }
  }, [questionId])

  const blankById = useMemo(() => new Map(question?.blanks.map((blank) => [blank.id, blank]) ?? []), [question])
  const orderedBlankIds = useMemo(() => question?.solutionSteps.flatMap((step) => step.blankIds) ?? [], [question])
  const firstUnresolvedIndex = orderedBlankIds.findIndex((blankId) => !answers[blankId]?.resolved)

  const completedCount = orderedBlankIds.filter((blankId) => answers[blankId]?.resolved).length
  const complete = orderedBlankIds.length > 0 && completedCount === orderedBlankIds.length
  const resolvedLabelsByMarker = Object.fromEntries(
    orderedBlankIds.flatMap((blankId, index) => {
      const marker = circledMarkers[index]
      const answer = answers[blankId]
      const blank = blankById.get(blankId)
      // Later steps must use the correct value even when the learner chose wrongly.
      const correctLabel = answer?.correctOptionIds
        ?.map((id) => blank?.options.find((option) => option.id === id)?.label)
        .filter(Boolean).join('、')
      const label = answer?.resolved ? correctLabel ?? answer.selectedLabel : undefined
      return marker && label ? [[marker, label]] : []
    }),
  )
  const fullExplanation = orderedBlankIds
    .map((blankId) => answers[blankId]?.fullExplanation)
    .find((value): value is string => Boolean(value))
  const savedCompletion = orderedBlankIds.map((blankId) => answers[blankId])
  const completionContent = question?.previousVersions
    ? [...new Map(savedCompletion.flatMap((answer) => (answer?.completionContent ?? [])
      .map((block) => [block.id, block] as const))).values()]
    : savedCompletion.find((answer) => answer?.completionContent)?.completionContent
  const completionAssets = question?.previousVersions
    ? [...new Map(savedCompletion.flatMap((answer) => (answer?.completionAssets ?? [])
      .map((asset) => [asset.id, asset] as const))).values()]
    : savedCompletion.find((answer) => answer?.completionAssets)?.completionAssets ?? []

  if (loading) return <div className="page-stack"><div className="v2-empty-card">{text('問題を読み込んでいます…', '正在读取题目…')}</div></div>
  if (loadError || !question || question.questionId !== questionId) return (
    <div className="page-stack">
      <div className="v2-empty-card">{text('後端から問題を読み込めませんでした。', '无法从后端读取题目。')}</div>
      <Link className="v2-primary-action" to={listHref}>{text('学習へ戻る', '返回学习')}</Link>
    </div>
  )

  if (question.nativeGuidance && ![1, 2, 3].includes(question.nativeGuidance.version)) {
    return <div className="page-stack"><p role="status">{text('この形式の演習は現在の画面では利用できません。', '此界面暂不支持这种练习。')}</p>
      <Link to="/learn">{text('学習へ戻る', '返回学习')}</Link></div>
  }
  if (question.nativeGuidance) {
    return <GuidedPracticePage key={question.questionId + ':' + question.revision} question={question} />
  }

  const isGeometryMeasurement = isGeometryMeasurementPractice(question)
  const geometryFlow = isGeometryMeasurement && /^math-(?:geo|trig)-practice-(?:practice|example|exercise)-/.test(question.questionId)
    && !question.interaction.retryUntilCorrect && question.solutionSteps.every(step => step.blankIds.length === 1)
  const lastId = parts.at(-1)?.question.questionId ?? questionId
  const nextId = geometryRoute && order.includes(lastId) ? order[order.indexOf(lastId)+1] : undefined
  if (parts.length) return <GeometryExercise parts={parts} requestedId={questionId} order={order} nextId={nextId} />
  const sharedRoadStem = geometryFlow && question.questionId === 'math-trig-practice-exercise-28-1'
    && (question.solutionSteps[0]?.id === 'worked-1-1' || (question.blanks.length === 8 && question.blanks.every((blank,i) => blank.id === 'road28-' + (i+1))))
    ? question.stem.map(b => b.type === 'text' ? {...b, text:b.text.split('(1)')[0].trim()} : b)
    : undefined
  const PracticeFlow = sharedRoadStem ? RoadPractice : GeometryPracticeFlow
  const navigation = geometryRoute ? {geometryOrder:order} : undefined
  const formulaNumbers = new Map(orderedBlankIds.filter(id => blankById.get(id)?.formulaTemplate)
    .map((id, index) => [id, index + 1] as const))
  const keepProgress = keepsReviewedPracticeProgress(question)
  const handleAnswered = (blankId: string, state: BlankState) => {
    const next = { ...answers, [blankId]: state }
    setAnswers(next)
    if (keepProgress && state.resolved && (state.correct || isGeometryMeasurement)) {
      try {
        const key = reviewedPracticeProgressKey(question)
        window.localStorage.setItem(key, JSON.stringify(
          Object.fromEntries(Object.entries(next).filter(([, answer]) => answer.resolved && (answer.correct || isGeometryMeasurement))),
        ))
        if (geometryRoute) window.localStorage.removeItem(key + ':retry')
      } catch { /* Keep current-session answers available when storage is disabled. */ }
    }
    setBusyBlankId(null)
  }

  const restartReviewedPractice = () => {
    try {
      const key = reviewedPracticeProgressKey(question)
      if (geometryRoute) localStorage.removeItem(key+':retry')
      if (question.previousVersions) window.localStorage.setItem(key, '{}')
      else window.localStorage.removeItem(key)
    } catch { /* Session reset still works. */ }
    setAnswers({})
    setOpenReviews([])
    setAttempt((value) => value + 1)
  }
  const assets = [...(question.assets ?? []), ...completionAssets]
  const tableImages = question.referenceTable?.flatMap((id) => {
    const image = assets.find((candidate) => candidate.id === id)
    return image ? [image] : []
  }) ?? []
  const hasGuidedMath = ['geometry-measurement', 'geometric-properties'].includes(question.majorUnit)
  const inlineRetry = question.majorUnit === 'geometric-properties' && question.interaction.retryUntilCorrect === true
  const collapseWrongChoice = inlineRetry && question.questionId.startsWith('math-geo-practice-practice-')
  const continuous = question.interaction.solutionStyle === 'continuous'
  const guidedParts = (question.guidedParts ?? []).map((part, index, parts) => {
    const start = question.solutionSteps.findIndex((step) => step.id === part.firstStepId)
    const end = parts[index + 1]
      ? question.solutionSteps.findIndex((step) => step.id === parts[index + 1].firstStepId)
      : question.solutionSteps.length
    return { ...part, steps: question.solutionSteps.slice(start, end) }
  })
  const activePart = guidedParts.find((part) => part.steps.some((step) => step.blankIds.some((id) => !answers[id]?.resolved)))
  const visiblePart = activePart ?? guidedParts.at(-1)
  const recall = guidedParts.filter((part) => part.id === activePart?.uses || openReviews.includes(part.id))
  const explanation = fullExplanation && (hasGuidedMath
    ? fullExplanation.split('\n').map((line, index) => <p key={index}><MathText value={line} /></p>)
    : <p>{fullExplanation}</p>)

  return (
    <div className={'page-stack learning-page practice-session-page' + (isGeometryMeasurement ? ' geo-practice' : '')}>
      {geometryRoute && <Link className="geo-list-back" to={listHref}>{text('← 問題一覧へ', '← 返回题目列表')}</Link>}
      <header className="session-header">
        <div>
          <p className="eyebrow">{text('問題練習', '练习')}</p>
          <h1>{question.title}</h1>
          {hasGuidedMath && !isGeometryMeasurement && <p>{question.source.label}</p>}
        </div>
        <div className="tag-row">
          <span className="status-badge">{question.knowledgeGroupTitle ?? question.subcategoryLabel ?? question.subcategory}</span>
        </div>
      </header>

      <ProgressBar label={text('空欄の進み具合', '填空进度')} value={completedCount} max={orderedBlankIds.length} />
      {keepProgress && (completedCount > 0 || (inlineRetry && Object.keys(answers).length > 0)) && (
        <button type="button" className="v2-secondary-action" disabled={busyBlankId !== null} onClick={restartReviewedPractice}>
          {text('この問題を最初から', '重做本题')}
        </button>
      )}

      <article className="question-paper">
        {isGeometryMeasurement && <div className="geo-stem-label">
          <strong>{text('問題', '题目')}</strong>
        </div>}
        <ContentRenderer blocks={sharedRoadStem ?? (geometryFlow ? question.stem.filter(block => block.type !== 'image') : question.stem)} assets={assets} mathInText={hasGuidedMath || question.majorUnit === 'sets-and-logic-zip'} />
      </article>
      {tableImages.length > 0 && !(geometryFlow && orderedBlankIds.some(id => lookupRanges[id])) && <TrigonometryReferenceTable key={question.questionId} images={tableImages} />}

      {geometryFlow ? (
        <PracticeFlow key={question.questionId + ':' + attempt} question={question} answers={answers}
          busy={busyBlankId !== null} onBusyChange={setBusyBlankId} onAnswered={handleAnswered} />
      ) : <section>
        <h2 className="solution-heading">{isGeometryMeasurement ? text('解答', '解答') : text('連続解答', '连续解答')}</h2>
        {recall.map((part) => {
          const lastId = part.steps.at(-1)?.blankIds.at(-1) ?? ''
          const result = answers[lastId]?.explanation?.trim()
          return <details key={part.id} className="practice-full-explanation" open={openReviews.includes(part.id)}
            data-testid={`properties-recall-${part.id}`} onToggle={(event) => {
              const open = event.currentTarget.open
              setOpenReviews((current) => open === current.includes(part.id) ? current
                : open ? [...current, part.id] : current.filter((id) => id !== part.id))
            }}>
            <summary><MathText value={part.title} />{text(' の求め方', '的推导')}{result && <> · <MathText value={result.split('\n').at(-1) ?? ''} /></>}</summary>
            {part.steps.map((step) => <div key={step.id}>
              <ContentRenderer blocks={step.content} assets={assets} mathInText />
              {step.blankIds.map((id) => {
                const answer = answers[id]
                const blank = blankById.get(id)
                if (!answer?.resolved || !blank) return null
                return <div key={id}>
                  <p><MathText value={blank.prompt.replace(/【[^】]+】/, () => isGeometryMeasurement && !answer.correct ? (blank.options.find(o => answer.correctOptionIds?.includes(o.id))?.label ?? answer.selectedLabel) : answer.selectedLabel)} /></p>
                  {answer.explanation?.trim() && <p><MathText value={answer.explanation} /></p>}
                </div>
              })}
            </div>)}
          </details>
        })}
        {visiblePart && <h3><MathText value={visiblePart.title} /></h3>}
        <div className={`learning-flow learning-flow--practice${continuous ? ' learning-flow--continuous' : ''}`}>
          {question.solutionSteps.map((step, stepIndex) => {
            if (visiblePart && !visiblePart.steps.includes(step)) return null
            const stepIndexes = step.blankIds.map((blankId) => orderedBlankIds.indexOf(blankId)).filter((index) => index >= 0)
            const firstStepIndex = Math.min(...stepIndexes)
            if (firstUnresolvedIndex >= 0 && firstStepIndex > firstUnresolvedIndex) return null

            return (
              <div key={step.id} className="practice-step-block">
                {!continuous && <div className="practice-step-heading">
                  <span>STEP {stepIndex + 1}</span>
                  <strong>{step.operation}</strong>
                </div>}
                {step.content.length > 0 && (
                  <ContentRenderer blocks={step.content} assets={assets} mathInText={hasGuidedMath} />
                )}
                {step.blankIds.map((blankId) => {
                  const blank = blankById.get(blankId)
                  if (!blank) return null
                  const blankIndex = orderedBlankIds.indexOf(blankId)
                  if (firstUnresolvedIndex >= 0 && blankIndex > firstUnresolvedIndex) return null
                  return (
                    <PracticeBlankLine
                      key={`${blankId}-${attempt}`}
                      questionId={question.questionId}
                      blank={blank}
                      answer={answers[blankId]}
                      busy={busyBlankId === blankId}
                      equationNumber={formulaNumbers.get(blankId)}
                      currentMarker={circledMarkers[blankIndex] ?? String(blankIndex + 1)}
                      resolvedLabelsByMarker={resolvedLabelsByMarker}
                      continuous={continuous}
                      revealCorrectFormula={isGeometryMeasurement}
                      inlineRetry={inlineRetry}
                      collapseWrongChoice={collapseWrongChoice}
                      onBusyChange={setBusyBlankId}
                      onAnswered={handleAnswered}
                    />
                  )
                })}
              </div>
            )
          })}
        </div>
      </section>}

      {complete && (
        <div className="v2-empty-card">
          <strong>{text('この問題は完了しました。', '这道题已完成。')}</strong>
          {continuous && completionContent && <ContentRenderer blocks={completionContent} assets={assets} mathInText={hasGuidedMath} />}
          {continuous && explanation && (
            <details className="practice-full-explanation" data-testid="practice-full-explanation">
              <summary>{text('解答を通して読む', '通读完整解答')}</summary>
              {explanation}
            </details>
          )}
          {!continuous && fullExplanation && (
            <div className="practice-full-explanation" data-testid="practice-full-explanation">
              <h3>{text('問題全体の解説', '整题综合解说')}</h3>
              {explanation}
              {completionContent && <ContentRenderer blocks={completionContent} assets={assets} mathInText={hasGuidedMath} />}
            </div>
          )}
          {geometryRoute ? <div className="geo-complete-actions">
            <Link className="v2-secondary-action" to={listHref}>{text('問題一覧へ戻る', '返回题目列表')}</Link>
            {nextId && <Link className="v2-primary-action" to={sessionHref(nextId)} state={navigation}>
              {text('次の問題へ', '下一题')}
            </Link>}
          </div> : <Link className="v2-primary-action" to="/learn">{text('問題一覧へ戻る', '返回题目列表')}</Link>}
        </div>
      )}
    </div>
  )
}
