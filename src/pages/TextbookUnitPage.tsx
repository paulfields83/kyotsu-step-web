import { InlineMath } from 'react-katex'
import { KeyConceptText, isReviewedConceptTerm, textbookEmphasisScope, type EmphasisScope } from '../components/learning/KeyConceptText'
import { MathText } from '../components/learning/MathText'
import { GeometryMathSlot } from '../components/learning/GeometryMathSlot'
import { GeometryDerivation } from '../components/learning/GeometryDerivation'
import { TrigonometryReferenceTable } from '../components/learning/TrigonometryReferenceTable'
import { textbookMathLatex } from '../domain/textbookMathDisplay'
import { Check, RotateCcw, X } from 'lucide-react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ErrorState, ProgressBar, RaisedButton, StatusBadge } from '../components/ui/Primitives'
import { fillResolvedMathHoles } from '../domain/textbookFormulaFill'
import { textbookRepository } from '../repositories/textbookRepository'
import { textbookSectionProgress, textbookUnitProgress, type TextbookAnswerRecord, type TextbookUnitProgress } from '../domain/textbook'
import { findTextbookLessonTarget, numbersZipGroupPrefix, physicsTopicPrefix, type TextbookLessonTarget } from '../domain/textbookCatalog'
import type { TextbookReadingBlock, TextbookReadingPart } from '../domain/textbookSchema'
import type { PublicTextbookItem, PublicTextbookSection, PublicTextbookUnit, TextbookAnswerResult } from '../domain/textbookPublic'
import { KnowledgePointGrid } from '../components/learning/KnowledgePointGrid'
import { useAppStore } from '../stores/useAppStore'
import { isNumbersZipUnit } from '../domain/numbersZip'
import { useI18n } from '../i18n/runtime'
import { geometryComparablePrompt, geometryInstructionText, geometryMeasurementUnitId, geometryProblemStatementNumber, geometryProblemStatementRows, geometryReadingBlocks, geometrySourceNotes, isGeometryProblemStatement } from '../domain/geometryMeasurementReading'
import './geometry-measurement-reading.css'

const propertiesUnitId = 'math-1a-geometric-properties'
const sineCosineRepeatedHeadings = new Set([
  'c3-18-1-side-heading',
  'c3-18-1-calculation-heading',
  'c3-18-1-radius-heading',
  'c3-18-2-sine-heading',
  'c3-18-2-compute-heading',
  'c2-range-heading',
  'c2-ratio-heading',
  'c4-20-figure-heading',
])

const sineCosineProblemTitles = new Map([
  ['q18', '外接円の半径と角を求める'],
  ['q19', '正弦定理で辺と角を求める'],
  ['q21', '三辺から余弦定理で角を求める'],
  ['q22', '三辺から角の種類を判定する'],
  ['q24', '正弦定理と余弦定理で三角形を解く'],
  ['s3e01', '垂線と正弦定理を組み合わせる'],
  ['s3e02', '余弦定理で余弦と中線を求める'],
])

function sineCosineSubproblem(topicId: string | undefined) {
  const match = topicId?.match(/^trig-l-trig-(\w+)-(\d+)-topic$/u)
  if (!match) return undefined
  const [, problemId, part] = match
  const title = sineCosineProblemTitles.get(problemId)
  return title ? { problemId, part: Number(part), title } : undefined
}

function conciseTextbookTitle(unit: PublicTextbookUnit) {
  return unit.subject === 'math-1a'
    ? unit.title.replace(/^数学[ⅠⅡⅢIVXIA・\s]+\s*/u, '')
    : unit.title
}

function resolveAssetSrc(src: string) {
  if (/^(?:https?:|data:|blob:)/i.test(src)) return src
  const viteBase = (import.meta as ImportMeta & { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/'
  const base = viteBase.endsWith('/') ? viteBase : `${viteBase}/`
  if (src.startsWith(base)) return src
  return `${base}${src.replace(/^\.?\/+/, '')}`
}

function blockItemIds(block: TextbookReadingBlock): string[] {
  if (block.type !== 'paragraph' && block.type !== 'formula') return []
  return [...new Set(block.parts.flatMap((part) =>
    part.type === 'choice' ? [part.itemId] : part.type === 'math' ? (part.holeIds ?? []) : [],
  ))]
}

function readingGroupItemIds(blocks: TextbookReadingBlock[]) {
  return [...new Set(blocks.flatMap(blockItemIds))]
}

const extensionFormulaGroups = [
  { first: 'gm-r07-q10-b21', last: 'gm-r07-q10-b26', ja: '座標で表す三角比', zh: '用坐标表示三角比' },
  { first: 'gm-r07-q10-b28', last: 'gm-r07-q10-b35', answerLabel: 'gm-r07-q10-b34', ja: '135° の三角比', zh: '135° 的三角比' },
  { first: 'gm-r07-q10-b51', last: 'gm-r07-q10-b58', answerLabel: 'gm-r07-q10-b57', ja: '150° の三角比', zh: '150° 的三角比' },
]

const narrowGeometryFormulaIds = new Set(['c15-end-3-t17-blank', 'c15-end-4-t11-blank', 'c17-b-6-t11-blank'])

function groupReadingFlow(blocks: TextbookReadingBlock[]) {
  const groups: TextbookReadingBlock[][] = []
  let current: TextbookReadingBlock[] = []
  const hasTopics = blocks.some((block) => block.type === 'topic')

  for (const block of blocks) {
    const startsNewGroup = hasTopics
      ? block.type === 'topic'
      : block.type === 'heading' && current.some((candidate) => candidate.type === 'heading')

    if (startsNewGroup && current.length) {
      groups.push(current)
      current = []
    }
    current.push(block)
  }
  if (current.length) groups.push(current)
  return groups
}

function recordServerAnswer(unit: PublicTextbookUnit, itemId: string, selectedValue: string, result: TextbookAnswerResult) {
  const now = Date.now()
  useAppStore.setState((state) => {
    const progress = state.textbookProgress[unit.unitId]
    const previous = progress?.answers[itemId]
    if (previous?.resolved) return state

    const nextRecord: TextbookAnswerRecord = {
      itemId,
      value: result.correct ? selectedValue : result.correctAnswer ?? selectedValue,
      firstValue: previous?.firstValue ?? selectedValue,
      isFirstCorrect: previous?.isFirstCorrect ?? result.correct,
      resolved: result.resolved,
      attemptCount: (previous?.attemptCount ?? 0) + 1,
      ...(result.wrongReason ? { wrongReason: result.wrongReason } : {}),
      firstAnsweredAt: previous?.firstAnsweredAt ?? now,
      lastAnsweredAt: now,
    }

    const answers = { ...(progress?.answers ?? {}), [itemId]: nextRecord }
    const allItemIds = unit.sections.flatMap((section) => section.items.map((item) => item.id))
    const completed = allItemIds.every((id) => answers[id]?.resolved)
    const nextProgress: TextbookUnitProgress = {
      unitId: unit.unitId,
      unitRevision: unit.revision,
      startedAt: progress?.startedAt ?? now,
      updatedAt: now,
      answers,
      ...(completed ? { completedAt: progress?.completedAt ?? now } : {}),
    }

    return { textbookProgress: { ...state.textbookProgress, [unit.unitId]: nextProgress } }
  })
}

// Display mathematics as mathematics, while keeping Japanese reasoning choices
// in ordinary readable textbook language.
// A KaTeX expression containing multiple set answers is a single unbreakable
// inline box. Split only top-level commas so mobile can wrap between
// complete expressions without splitting sets, coordinates, or tuples.
function splitTopLevelSetList(value: string): string[] {
  if (!/[{}∅]/u.test(value)) return []
  const fragments: string[] = []
  let depth = 0
  let start = 0
  for (let index = 0; index < value.length; index += 1) {
    const char = value[index]
    if ('{(['.includes(char)) depth += 1
    if ('})]'.includes(char)) depth -= 1
    if (char === ',' && depth === 0) {
      fragments.push(value.slice(start, index).trim())
      start = index + 1
    }
  }
  fragments.push(value.slice(start).trim())
  return fragments.length > 1 && fragments.every(Boolean) ? fragments : []
}

function ReadableMath({ latex }: { latex: string }) {
  // E.g. A={1,2,3}, B={1,3}, C={1,4}: keep each assignment intact,
  // but allow a line break before the next definition on narrow screens.
  const assignments = latex.split(/,\s*(?=[A-Z]\s*=)/u)
  if (assignments.length === 1) return <InlineMath math={latex} />
  return <span className="reading-math-assignments">
    {assignments.map((assignment, index) => (
      <span className="reading-math-assignment" key={index}>
        <InlineMath math={assignment} />
        {index < assignments.length - 1 && ','}
      </span>
    ))}
  </span>
}

function GuidedChoiceValue({ value }: { value: string }) {
  const savedAnglePair = value.match(/^(\d+\^\\circ)\$ と \$(\d+\^\\circ)$/u)
  if (savedAnglePair) return <><ReadableMath latex={savedAnglePair[1]} /> と <ReadableMath latex={savedAnglePair[2]} /></>
  if (value.includes('$') || value.includes('\\(')) return <MathText value={value} />
  const setList = splitTopLevelSetList(value)
  if (setList.length) return <span className="reading-math-set-list">
    {setList.map((part, index) => {
      const fragment = textbookMathLatex(part)
      return <span className="reading-math-set-entry" key={index}>
        {fragment ? <InlineMath math={fragment} /> : part}
        {index < setList.length - 1 && ','}
      </span>
    })}
  </span>
  const latex = textbookMathLatex(value)
  if (latex) return <InlineMath math={latex} />
  // The original physics distractor sometimes appends Japanese explanation
  // directly after a vector expression (e.g. |v⃗₂|−|v⃗₁|だけ).
  // Keep the suffix as prose, but typeset the vector expression.
  const mixed = value.match(/^(.+?)(だけ)$/u)
  const mathPrefix = mixed ? textbookMathLatex(mixed[1]) : null
  if (mixed && mathPrefix) return <><InlineMath math={mathPrefix} />{mixed[2]}</>
  return <>{value}</>
}

// Keep Japanese wording intact while replacing fragile combining math glyphs
// in ZIP-derived hints, notes, figure captions and leftover inline source text.
function PhysicsInlineText({ value, scope, blockId, unitId }: { value: string; scope?: EmphasisScope; blockId?: string; unitId?: string }) {
  const glyphs = /[⃗̄₀₁₂₃₄₅₆₇₈₉ₓᵧₜΔθ√²³]/u
  if (!glyphs.test(value)) return <KeyConceptText value={value} scope={scope} blockId={blockId} unitId={unitId} />
  const tokens = value.split(/([A-Za-zΔ√θ][A-Za-z0-9Δθ√°⃗̄₀₁₂₃₄₅₆₇₈₉ₓᵧₜ²³_{}().,=+\-−×·\/<>|]*)/gu)
  return <>{tokens.map((token, index) => {
    const latex = glyphs.test(token) ? textbookMathLatex(token) : null
    return latex ? <InlineMath key={index} math={latex} /> : <span key={index}><KeyConceptText value={token} scope={scope} blockId={blockId} unitId={unitId} /></span>
  })}</>
}

// For these worked lines, the wrong selection is shown in the feedback panel.
const guidedDerivations = new Map([
  ['n01-s4-square-factor', 1],
  ['n01-s4-linear-factor', 1],
  ['n01-r3-linear-factor', 1],
  ['n01-r3-cubic-factor', 1],
  ['n02-bridge-audit-like-b-formula', 0],
  ['n02-s5-minus-three-square-distribute-formula', 1],
  ['n02-s5-group-a-coefficients-formula', 1],
  ['formula-n02-12', 0],
  ['n03-bridge-negative-cube-formula', 2],
])

function renderResolvedChoice(item: PublicTextbookItem, record: TextbookAnswerRecord, showWrongInline: boolean) {
  if (record.isFirstCorrect || !showWrongInline) {
    return (
      <span className="reading-inline-answer" data-testid={`resolved-${item.id}`}>
        <Check size={14} aria-hidden="true" />
        <strong><GuidedChoiceValue value={record.value} /></strong>
      </span>
    )
  }

  return (
    <span data-testid={`resolved-${item.id}`}>
      <span className="reading-inline-blank reading-inline-blank--wrong">
        <X size={14} aria-hidden="true" />
        <strong><GuidedChoiceValue value={record.firstValue ?? record.value} /></strong>
      </span>
      <span className="reading-inline-answer">
        <Check size={14} aria-hidden="true" />
        <strong><GuidedChoiceValue value={record.value} /></strong>
      </span>
    </span>
  )
}

function renderActiveChoice(
  item: PublicTextbookItem,
  value: string | undefined,
  isWrong: boolean,
  onOpen: (itemId: string) => void,
  text: (ja: string, zh: string) => string,
  showLabel: boolean,
) {
  const action = item.choices.length ? text('選択', '选择') : text('入力', '输入')
  return (
    <button
      type="button"
      data-testid={`textbook-item-${item.id}`}
      className={`reading-inline-blank${isWrong ? ' reading-inline-blank--wrong' : ''}`}
      onClick={() => onOpen(item.id)}
      aria-label={showLabel ? `${item.label} ${action}` : action}
    >
      {showLabel && <span>{item.label}</span>}
      <strong>{value ? <GuidedChoiceValue value={value} /> : action}</strong>
    </button>
  )
}

function renderPart(
  part: TextbookReadingPart,
  section: PublicTextbookSection,
  progress: TextbookUnitProgress | undefined,
  onOpen: (itemId: string) => void,
  text: (ja: string, zh: string) => string,
  scope?: EmphasisScope,
  blockId?: string,
  unitId?: string,
): ReactNode {
  if (part.type === 'text') {
    if (unitId === propertiesUnitId && !part.emphasis && blockId && !blockId.endsWith('-stem')) {
      const segments = part.text.split(/(外角の二等分線の定理|内角の二等分線の定理|三角形の成立条件|メネラウスの定理|チェバの定理|円周角の定理|接弦定理|方べきの定理|オイラーの定理|三垂線の定理)/u)
      if (segments.length > 1) return segments.map((segment, i) => i % 2
        ? <strong className="reading-emphasis" key={i}>{segment}</strong>
        : <KeyConceptText key={i} value={segment} scope={scope} blockId={blockId} unitId={unitId} />)
    }
    const content = <KeyConceptText value={part.text} scope={scope} blockId={blockId} unitId={unitId} />
    return part.emphasis === 'strong' ? <strong className="reading-emphasis">{content}</strong> : content
  }
  if (part.type === 'term') {
    const reviewed = isReviewedConceptTerm(part.text, scope, blockId, unitId)
    return <strong className={reviewed ? 'reading-term key-concept-emphasis key-concept-emphasis--concept' : 'reading-term'}>{part.text}</strong>
  }
  if (part.type === 'math') {
    const emphasize = (latex: string) => part.emphasis === 'strong' ? `\\boldsymbol{${latex}}` : latex
    const holeIds = part.holeIds ?? []
    if (!holeIds.length) return <ReadableMath latex={emphasize(part.latex)} />
    if (unitId === geometryMeasurementUnitId || unitId === propertiesUnitId) {
      const layouts = section.items.filter((item) => item.choiceMathLines && holeIds.includes(item.id))
      const answerLines = layouts.length ? Object.fromEntries(layouts.flatMap((item) => {
        const value = progress?.answers[item.id]?.value
        const lines = value && item.choiceMathLines?.[value]
        return lines ? [[item.id, lines]] : []
      })) : undefined
      return <GeometryMathSlot latex={emphasize(part.latex)} holeIds={holeIds} answers={progress?.answers}
        answerLines={answerLines} hasMultilineAnswers={layouts.length > 0}
        label={text('式の空欄を解答する', '回答公式中的空格')} onOpen={onOpen} />
    }
    const latexWithAnswers = fillResolvedMathHoles(part.latex, holeIds, progress?.answers)
    const pendingId = holeIds.find((itemId) => !progress?.answers[itemId]?.resolved)
    if (!pendingId) {
      return (
        <span className="reading-math-answered" data-testid={`textbook-math-filled-${holeIds[0]}`}>
          <ReadableMath latex={emphasize(latexWithAnswers)} />
        </span>
      )
    }
    return (
      <button
        type="button"
        className="reading-math-blank-button"
        data-testid={`textbook-math-item-${pendingId}`}
        onClick={() => onOpen(pendingId)}
        aria-label={text('式の空欄を解答する', '回答公式中的空格')}
      >
        <InlineMath math={emphasize(latexWithAnswers)} />
        <span className="reading-math-blank-button__hint">{text('選択', '选择')}</span>
      </button>
    )
  }

  if (part.type !== 'choice') return null
  const item = section.items.find((candidate) => candidate.id === part.itemId)
  if (!item) return null
  const record = progress?.answers[item.id]
  if (record?.resolved) {
    if (unitId === geometryMeasurementUnitId || unitId === propertiesUnitId) return (
      <span className="geometry-filled-answer" data-testid={`resolved-${item.id}`}><GuidedChoiceValue value={record.value} /></span>
    )
    return renderResolvedChoice(item, record, !guidedDerivations.has(blockId ?? ''))
  }
  return renderActiveChoice(item, record?.value, Boolean(record && !record.resolved), onOpen, text,
    unitId !== geometryMeasurementUnitId && unitId !== propertiesUnitId && !isNumbersZipUnit(unitId ?? ''))
}

// These original solid-geometry problems use p1 instead of the later -stem suffix.
function propertiesStem(block: TextbookReadingBlock) {
  return isGeometryProblemStatement(block) || (block.type === 'paragraph'
    && /^geo-(?:q(?:28|29-\d|30-\d)|s4e0[12]-\d|s4e0[34]|e04|e08-[12])-r2-p1$/u.test(block.id)
    && !blockItemIds(block).length)
}

// Some source lines put the complete calculation in a Japanese text run.
// Keep the original characters (including units and punctuation) and identify
// only bounded math runs. Never parse prose as an answer or change a choice ID.
function propertiesParts(parts: TextbookReadingPart[]): TextbookReadingPart[] {
  return parts.flatMap((part): TextbookReadingPart[] => {
    if (part.type !== 'text') return [part]
    const tokens = part.text.split(/([A-Za-z0-9αβγθπ′₁₂²³√∠△°：:＋+×÷−/()（）-]+[=＝∽][A-Za-z0-9αβγθπ′₁₂²³√∠△°＝=：:＋+×÷−/()（）∽-]*)/u)
    return tokens.map((token, i) => {
      if (i % 2 === 0 || token.replace(/[^（(]/gu, '').length !== token.replace(/[^）)]/gu, '').length
        || /^[（(]\d+[)）]/u.test(token)) return { ...part, text: token }
      const latex = token.replace(/＝/gu, '=').replace(/＋/gu, '+').replace(/：/gu, ':')
        .replace(/−/gu, '-').replace(/×/gu, '\\times ').replace(/÷/gu, '\\div ')
        .replace(/∠/gu, '\\angle ').replace(/△/gu, '\\triangle ').replace(/∽/gu, '\\sim ')
        .replace(/°/gu, '^\\circ ').replace(/²/gu, '^2').replace(/³/gu, '^3')
        .replace(/√\(([^()]+)\)/gu, '\\sqrt{$1}').replace(/√(\d+)/gu, '\\sqrt{$1}')
      return { type: 'math' as const, latex }
    }).filter(p => p.type !== 'text' || p.text)
  })
}

// Format one topic at a time, before answer gating, so numbering is stable on
// resume. Leave short references in prose and keep sentence endings attached.
function propertiesLayout(blocks: TextbookReadingBlock[]): TextbookReadingBlock[] {
  let number = 0
  const output: TextbookReadingBlock[] = []
  for (const block of blocks) {
    if (block.type === 'formula') {
      output.push({ ...block, equationNumber: String(++number) })
      continue
    }
    if (block.type !== 'paragraph' || propertiesStem(block)) {
      output.push(block)
      continue
    }
    const parts = propertiesParts(block.parts).map(part => {
      if (part.type !== 'math' || !part.latex.includes('/')) return part
      // Only whole factors are safe to stack. Keep compound quotients intact.
      const latex = part.latex.replace(/(^|[=(,+-])([A-Z]{2}|\d+)\/([A-Z]{2}|\d+)(?=$|[=),+-])/gu, '$1\\frac{$2}{$3}')
      return { ...part, latex }
    })
    let start = 0
    const emit = (end: number, display: boolean) => {
      const line = parts.slice(start, end)
      const id = start ? block.id + '-layout-' + start : block.id
      if (line.some(p => p.type !== 'text' || p.text.trim())) {
        output.push(display
          ? { ...block, id, type: 'formula', parts: line, equationNumber: String(++number) }
          : { ...block, id, parts: line })
      }
      start = end
    }
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i]
      if (part.type !== 'math' || !/[=<>]|\\(?:sim|leq|geq)\b/u.test(part.latex)) continue
      let end = i + 1
      const space = parts[end]
      if (space?.type === 'text' && !space.text.trim()) end++
      const blank = parts[end]?.type === 'choice'
      if (blank) end++
      const tail = parts[end]
      const ending = tail?.type === 'text' && tail.text.match(/^\s*°?(?:となる|である|です|になる)?。/u)?.[0]
      const standalone = i === start && end === parts.length
      const calculation = /[=<>].*[=<>]|\\(?:frac|dfrac|cdot|times|sqrt)|[+*/-]/u.test(part.latex)
      if (!blank && !standalone && !(calculation && (ending || !tail))) continue
      if (ending && tail.type === 'text') {
        if (ending.length < tail.text.length) parts.splice(end + 1, 0, { ...tail, text: tail.text.slice(ending.length) })
        parts[end++] = { ...tail, text: ending }
      } else if (blank && tail?.type === 'text' && tail.text.trim() === '°') end++
      emit(i, false)
      emit(end, true)
      i = end - 1
    }
    emit(parts.length, false)
  }
  return output
}

function TextbookReadingFlow({ unit, section, progress, requestedKnowledgeId }: {
  unit: PublicTextbookUnit
  section: PublicTextbookSection
  progress: TextbookUnitProgress | undefined
  requestedKnowledgeId?: string | null
}) {
  const { text } = useI18n()
  const numbersZip = isNumbersZipUnit(unit.unitId)
  const revisedPhysics = unit.subject === 'physics' && unit.unitId.endsWith('-revised')
  const isGeometryMeasurement = unit.unitId === geometryMeasurementUnitId
  const isSineCosine = isGeometryMeasurement && section.id === 's3-geometry-measurement'
  const properties = unit.unitId === propertiesUnitId
  const isGeometryUnit = isGeometryMeasurement || properties
  const emphasisScope = textbookEmphasisScope(unit.subject, unit.unitId)
  const [activeItemId, setActiveItemId] = useState<string | null>(null)
  const [hintCounts, setHintCounts] = useState<Record<string, number>>({})
  const [submittingItemId, setSubmittingItemId] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState('')
  const [selectedGroupIndex, setSelectedGroupIndex] = useState(() => {
    if (!numbersZip) return 0
    const firstPending = groupReadingFlow(section.readingFlow).findIndex((group) =>
      readingGroupItemIds(group).some((id) => !progress?.answers[id]?.resolved))
    return Math.max(0, firstPending)
  })
  const [selectedKnowledgeId, setSelectedKnowledgeId] = useState(requestedKnowledgeId ?? null)
  const [expandedApplication, setExpandedApplication] = useState<{ knowledgeId: string; topicId: string | null }>()
  const groups = useMemo(() => groupReadingFlow(section.readingFlow), [section.readingFlow])
  const geometryPrevious = useMemo(() => new Map(section.readingFlow.map((block, index, all) => [block.id, all[index - 1]])), [section.readingFlow])
  const hasTopicNavigation = groups.some((group) => group[0]?.type === 'topic')
  const knowledgeGroups = section.knowledgeGroups?.filter((group) => group.topicIds.length > 0)
  const planeSection = unit.unitId === 'math-1a-geometric-properties' && section.id !== 's4-geometric-properties'
  const selectedKnowledge = knowledgeGroups?.find((group) => group.id === selectedKnowledgeId)
    ?? (planeSection ? knowledgeGroups?.[0] : undefined)
  const isGeometryExtension = isGeometryMeasurement && (section.id === 's2-geometry-measurement'
    || (section.id === 's1-geometry-measurement' && ['expanded-definition', 'supplementary-angles',
      'expanded-identities', 'angles-and-ranges', 'slope'].includes(selectedKnowledge?.id ?? '')))
  const planeReading = planeSection && selectedKnowledge?.id !== 'review-solid'
  const sharedGeometry = isGeometryUnit

  useEffect(() => {
    if (!numbersZip) setSelectedGroupIndex(0)
    setExpandedApplication(undefined)
    setActiveItemId(null)
    setHintCounts({})
    setSubmitError('')
  }, [numbersZip, section.id])
  useEffect(() => {
    setSelectedKnowledgeId(requestedKnowledgeId ?? null)
  }, [section.id, requestedKnowledgeId])
  // Choices are always shown for every currently visible unanswered item.
  // Preserve the previously wrong choice without blocking the next item.
  const selectChoice = async (item: PublicTextbookItem, choice: string) => {
    if (progress?.answers[item.id]?.resolved || submittingItemId) return
    setSubmitError('')
    setActiveItemId(item.id)
    setSubmittingItemId(item.id)
    try {
      const result = await textbookRepository.submitAnswer(unit.unitId, item.id, choice)
      recordServerAnswer(unit, item.id, choice, result)
      setActiveItemId(result.correct ? null : item.id)
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : text('回答を送信できませんでした。', '无法提交答案。'))
    } finally {
      setSubmittingItemId(null)
    }
  }

  const restartPropertiesProblem = (itemIds: string[]) => {
    useAppStore.setState((state) => {
      const record = state.textbookProgress[unit.unitId]
      if (!record) return state
      const answers = { ...record.answers }
      for (const id of itemIds) delete answers[id]
      const next = { ...record, answers, updatedAt: Date.now(), completedAt: undefined }
      return { textbookProgress: { ...state.textbookProgress, [unit.unitId]: next } }
    })
    setActiveItemId(null)
    setHintCounts((current) => Object.fromEntries(Object.entries(current).filter(([id]) => !itemIds.includes(id))))
    setSubmitError('')
  }

  const renderInlineChoicePanel = (visibleParts: TextbookReadingPart[], showWrongBelow: boolean) => {
    const ids = [...new Set(visibleParts.flatMap((part) => {
      if (part.type === 'choice') return [part.itemId]
      if (part.type !== 'math') return []
      const holes = part.holeIds ?? []
      const next = holes.find((id) => !progress?.answers[id]?.resolved)
      const lastWrong = holes.filter((id) =>
        id === activeItemId && progress?.answers[id]?.resolved && !progress?.answers[id]?.isFirstCorrect)
      return [...lastWrong, ...(next ? [next] : [])]
    }))].filter((id) =>
      !progress?.answers[id]?.resolved ||
      (!sharedGeometry && id === activeItemId && !progress?.answers[id]?.isFirstCorrect),
    )

    return ids.map((id) => {
      const item = section.items.find((candidate) => candidate.id === id)
      if (!item) return null
      const record = progress?.answers[id]
      const revealedWrong = Boolean(!item.retryOnWrong && record?.resolved && !record.isFirstCorrect)
      const needsRetry = Boolean(record && !record.resolved)
      const hintCount = hintCounts[id] ?? 0
      return (
        <div key={id} className="reading-inline-choice-panel" data-testid={`inline-choice-panel-${id}`}>
          {!sharedGeometry && <div className="reading-inline-choice-panel__head">
            {!numbersZip && <strong>{item.label}</strong>}<span><MathText value={item.prompt} /></span>
          </div>}
          {item.choices.length > 0 && <div className="reading-choice-options" role="group" aria-label={numbersZip || sharedGeometry ? text('選択肢', '选项') : `${item.label} ${text('選択肢', '选项')}`}>
            {item.choices.map((choice, index) => {
              const selectedWrong = Boolean((revealedWrong && record?.firstValue === choice) || (needsRetry && record?.value === choice))
              const revealedCorrect = Boolean(revealedWrong && record?.value === choice)
              return (
                <button type="button" key={choice}
                  data-testid={`textbook-choice-${id}-${index}`}
                  data-choice-value={choice} aria-label={`${index + 1}. ${choice}`}
                  className={`reading-choice-option${selectedWrong ? ' reading-choice-option--wrong' : ''}${revealedCorrect ? ' textbook-choice--correct' : ''}`}
                  disabled={Boolean(record?.resolved) || submittingItemId !== null}
                  onClick={() => void selectChoice(item, choice)}>
                  <span>{index + 1}</span>
                  <strong>{item.choiceMathLines?.[choice] ? (
                    <span className="numbers-zip-choice-lines">{item.choiceMathLines[choice].map((line, lineIndex) =>
                      <ReadableMath key={lineIndex} latex={line} />)}</span>
                  ) : <GuidedChoiceValue value={choice} />}</strong>
                  {item.unit && <small>{item.unit}</small>}
                </button>
              )
            })}
          </div>}
          {Boolean(item.hints?.length) && !record?.resolved && (
            <div className="reading-staged-hints" data-testid={`textbook-hints-${id}`}>
              <button type="button" className="reading-hint-trigger"
                onClick={() => setHintCounts((current) => ({
                  ...current, [id]: Math.min((current[id] ?? 0) + 1, item.hints?.length ?? 0),
                }))}
                disabled={hintCount >= (item.hints?.length ?? 0)}>
                {text(`ヒントを見る ${hintCount}/${item.hints?.length ?? 0}`,
                  `查看提示 ${hintCount}/${item.hints?.length ?? 0}`)}
              </button>
              {hintCount > 0 && (
                <ol className="reading-hint-steps">
                  {item.hints?.slice(0, hintCount).map((hint, index) => <li key={index}>{revisedPhysics ? <PhysicsInlineText value={hint}/> : numbersZip || sharedGeometry ? <MathText value={hint} /> : hint}</li>)}
                </ol>
              )}
            </div>
          )}
          {item.choices.length < 2 && <p className="reading-inline-choice-error" role="alert">
            {text('選択肢の読み込みに失敗しました。画面を更新してください。', '选项加载失败，请刷新页面。')}
          </p>}
          {revealedWrong && <p className="reading-inline-choice-error" data-testid={`answer-reveal-${id}`}>
            {showWrongBelow && record?.firstValue && (
              <>{text('選んだ答えは「', '你选的是「')}<GuidedChoiceValue value={record.firstValue} />{text('」です。', '」。')}</>
            )}
            {text('不正解です。正解は「', '回答错误。正确答案是「')}<GuidedChoiceValue value={record?.value ?? ''} />{text('」です。', '」。')}
          </p>}
          {needsRetry && <p className="reading-inline-choice-error" data-testid={`answer-retry-${id}`}>
            {text('もう一度考えよう。', '再想一想。')}
          </p>}
          {(revealedWrong || needsRetry) && record?.wrongReason && (
            <p className="reading-inline-choice-error"><MathText value={record.wrongReason} /></p>
          )}
          {submitError && activeItemId === id && <p className="reading-inline-choice-error" role="alert">{submitError}</p>}
        </div>
      )
    })
  }

  const hasSolutionTrack = section.readingFlow.some(
    (block) => block.type === 'note' && block.text.startsWith('着眼点　'),
  )
  const exampleSolutionBlockIds = new Set<string>()
  const exampleFirstSolutionBlockIds = new Set<string>()
  if (hasSolutionTrack) {
    let insideExample = false
    let afterProblem = false
    let firstSolutionSeen = false
    for (const candidate of section.readingFlow) {
      if (candidate.type === 'heading' && candidate.text.startsWith('教科書対応問')) {
        insideExample = true
        afterProblem = false
        firstSolutionSeen = false
        continue
      }
      if (!insideExample) continue
      if (candidate.type === 'topic' || (candidate.type === 'heading' && candidate.text.startsWith('教科書対応問'))) {
        insideExample = false
        afterProblem = false
        firstSolutionSeen = false
        continue
      }
      if (candidate.type === 'heading' && candidate.text.startsWith('問題文')) {
        afterProblem = true
        continue
      }
      if (candidate.type === 'note' && candidate.text.startsWith('確認　')) {
        afterProblem = false
        continue
      }
      if (afterProblem && (candidate.type === 'paragraph' || candidate.type === 'formula')) {
        exampleSolutionBlockIds.add(candidate.id)
        if (!firstSolutionSeen) {
          exampleFirstSolutionBlockIds.add(candidate.id)
          firstSolutionSeen = true
        }
      }
    }
  }

  const renderGeometryFeedback = (id: string, rowLabel?: string) => {
    const record = progress?.answers[id]
    if (!record?.resolved || record.isFirstCorrect) return null
    const item = section.items.find((candidate) => candidate.id === id)
    const wrongLines = record.firstValue && item?.choiceMathLines?.[record.firstValue]
    const position = id.endsWith('-numerator') ? text('分子', '分子')
      : id.endsWith('-denominator') ? text('分母', '分母') : undefined
    return (
      <div className="geometry-inline-feedback" role="status" key={id} data-testid={`answer-reveal-${id}`}>
        <p>
          <strong>{planeReading && item?.retryOnWrong ? text('初回の回答', '首次作答') : text('不正解', '回答错误')}</strong>
          {(rowLabel || position) && <span className="geometry-feedback-position">{[rowLabel, position].filter(Boolean).join('・')}</span>}
          {record.firstValue && <span>{text('選んだ答え ', '你选的答案 ')}{wrongLines ? (
            <span className="numbers-zip-choice-lines">{wrongLines.map((line, index) => <ReadableMath key={index} latex={line} />)}</span>
          ) : <GuidedChoiceValue value={record.firstValue} />}</span>}
        </p>
        {record.wrongReason && <p>{text('ヒント：', '提示：')}<MathText value={record.wrongReason} /></p>}
      </div>
    )
  }

  const renderBlock = (block: TextbookReadingBlock, options?: { deferGeometryFeedback?: boolean; equationNumber?: string }) => {
    if (block.type === 'topic') {
      if (!knowledgeGroups) return <h3 className="reading-topic-title" key={block.id}>{block.text}</h3>
      const title = block.text.replace(/^\d+(?:\.\d+)?\s+/u, '')
      return title === selectedKnowledge?.title ? null : <h4 className="reading-topic-title" key={block.id}>{title}</h4>
    }
    if (block.type === 'marker') return (
      <div className={`reading-role-marker reading-role-marker--${block.kind}`} key={block.id}>
        {block.text}
      </div>
    )
    if (block.type === 'dialogue') {
      const speaker = block.speaker === 'teacher' ? '先生' : block.speaker === 'hanako' ? '花子' : '太郎'
      return (
        <div className={`reading-dialogue${numbersZip ? ' reading-dialogue--numbers' : ''}`} key={block.id}
          data-speaker={block.speaker} data-testid={`textbook-dialogue-${block.id}`}>
          <span className="reading-dialogue__speaker">{speaker}</span>
          <p className="reading-dialogue__text">
            {block.parts
              ? block.parts.map((part, index) => (
                <span key={index}>{renderPart(part, section, progress, setActiveItemId, text, emphasisScope, block.id, unit.unitId)}</span>
              ))
              : <KeyConceptText value={block.text} scope={emphasisScope} blockId={block.id} unitId={unit.unitId} />}
          </p>
        </div>
      )
    }

    if (hasSolutionTrack && block.type === 'heading' && block.text.startsWith('教科書対応問')) {
      return <h4 className="reading-subheading" key={block.id}>{block.text.replace(/^教科書対応問[　\s]*/u, '')}</h4>
    }

    if (hasSolutionTrack && block.type === 'heading' && block.text.startsWith('問題文')) {
      return <p className="reading-paragraph" key={block.id}>{block.text.replace(/^問題文[　\s]*/u, '')}</p>
    }

    if (hasSolutionTrack && block.type === 'note') {
      const noteKinds = [
        { prefix: '着眼点　', step: 'STEP 1', labelJa: '着眼点', labelZh: '着眼点' },
        { prefix: '使う知識　', step: 'STEP 2', labelJa: '使う知識', labelZh: '调用知识' },
      ] as const
      const kind = noteKinds.find((candidate) => block.text.startsWith(candidate.prefix))
      if (kind) {
        const metaLabel = kind.step === 'STEP 1'
          ? text('考えること', '思考重点')
          : text('使うもの', '调用知识')
        return (
          <div className="practice-step-block textbook-example-step" key={block.id}>
            <div className="practice-step-heading">
              <span>{kind.step}</span>
              <strong>{text(kind.labelJa, kind.labelZh)}</strong>
            </div>
            <div className="textbook-example-step-detail">
              <span>{metaLabel}</span>
              <p><KeyConceptText value={block.text.slice(kind.prefix.length)} scope={emphasisScope} blockId={block.id} unitId={unit.unitId} /></p>
            </div>
          </div>
        )
      }
      if (block.text.startsWith('確認　')) {
        return (
          <div className="textbook-example-check" key={block.id}>
            <span>CHECK</span>
            <p><KeyConceptText value={block.text.slice('確認　'.length)} scope={emphasisScope} blockId={block.id} unitId={unit.unitId} /></p>
          </div>
        )
      }
    }

    if (block.type === 'heading') {
      const methodHeading = isGeometryMeasurement && block.id.startsWith('trig-l-trig-') && block.id.endsWith('-topic')
      const followupHeading = isGeometryMeasurement && block.id === 'trig-acute-cable-4-followup-heading'
      if (properties && !block.id.endsWith('-topic')) return <h5 className="geometry-reasoning-heading" key={block.id}><MathText value={block.text} /></h5>
      if (isSineCosine) {
        if (sineCosineRepeatedHeadings.has(block.id)) return null
        if (!methodHeading) return <h5 className="geometry-reasoning-heading" key={block.id}>{block.text}</h5>
      }
      const headingClass = (methodHeading || properties) ? ' geometry-method-title' : followupHeading ? ' geometry-followup-title' : ''
      return <h4 className={'reading-subheading' + headingClass} key={block.id}>{block.text}</h4>
    }

    if (block.type === 'note') return <aside className="reading-note" key={block.id}>{revisedPhysics ? <PhysicsInlineText value={block.text} scope={emphasisScope} blockId={block.id} unitId={unit.unitId} /> : <KeyConceptText value={block.text} scope={emphasisScope} blockId={block.id} unitId={unit.unitId} />}</aside>

    if (hasSolutionTrack && block.type === 'paragraph') {
      const plain = block.parts.map((part) => part.type === 'text' ? part.text : '').join('').trim()
      const researchMatch = plain.match(/^[0-9]+[　\s]*研究[　\s]*(.+)$/u)
      if (researchMatch) {
        return <h4 className="reading-subheading textbook-research-heading" key={block.id}>{`研究　${researchMatch[1]}`}</h4>
      }
      const metaMatch = plain.match(/^(コンピュータの活用|第[0-9]+節の自力確認|作図の記述)[　\s]*(.*)$/u)
      if (metaMatch) {
        return (
          <aside className="reading-note textbook-meta-note" key={block.id}>
            <strong>{metaMatch[1]}</strong>
            {metaMatch[2] && <span>{metaMatch[2]}</span>}
          </aside>
        )
      }
    }

    if (block.type === 'reference-table') {
      const images = block.figureIds.flatMap((id) => {
        const figure = section.figures.find((candidate) => candidate.id === id)
        return figure ? [{ ...figure, src: resolveAssetSrc(figure.src) }] : []
      })
      return <TrigonometryReferenceTable key={block.id} images={images} />
    }

    const renderGeometryTableHeader = (header: string) => {
      if (!isGeometryMeasurement) return header
      const latex = textbookMathLatex(header)
      return latex ? <ReadableMath latex={latex} /> : <MathText value={header} />
    }

    if (block.type === 'math-table') return <div className="numbers-zip-math-table" key={block.id}>
      <table><caption>{block.caption}</caption><thead><tr>{block.headers.map((header, index) =>
        <th key={index} scope="col">{renderGeometryTableHeader(header)}</th>)}</tr></thead><tbody>{block.rows.map((row, index) =>
        <tr key={index}>{row.map((cell, column) => <td key={column}><ReadableMath latex={cell} /></td>)}</tr>)}</tbody></table>
    </div>

    if (block.type === 'figure') {
      const figure = section.figures.find((candidate) => candidate.id === block.figureId)
      if (!figure) return null
      return (
        <figure className="reading-figure" key={block.id}>
          {planeReading ? <a href={resolveAssetSrc(figure.src)} target="_blank" rel="noopener noreferrer" aria-label={text('図を拡大', '放大图形')}>
            <img src={resolveAssetSrc(figure.src)} alt={figure.alt} />
            <small>{text('図を拡大', '放大图形')}</small>
          </a> : <img src={resolveAssetSrc(figure.src)} alt={figure.alt} />}
          {figure.caption && <figcaption>{revisedPhysics ? <PhysicsInlineText value={figure.caption}/> : properties ? <MathText value={figure.caption} /> : figure.caption}</figcaption>}
        </figure>
      )
    }

    if (block.type !== 'paragraph' && block.type !== 'formula') return null

    // Mathematics and revised Chapter-1 physics reveal the textbook one
    // reasoning decision at a time. Legacy physics reading is unaffected.
    const guidedReading = unit.subject === 'math-1a'
      || (unit.subject === 'physics' && unit.unitId.endsWith('-revised'))
    const firstUnansweredPart = guidedReading
      ? block.parts.findIndex((part) => (
          part.type === 'choice' ? !progress?.answers[part.itemId]?.resolved
            : part.type === 'math' && (part.holeIds ?? []).some((id) => !progress?.answers[id]?.resolved)
        ))
      : -1
    const answerParts = firstUnansweredPart < 0 ? block.parts : block.parts.slice(0, firstUnansweredPart + 1)
    // Keep the current line complete. Later blanks in that line stay inert
    // while their surrounding notation remains visible.
    const lastPart = block.parts.at(-1)
    const hasResultSuffix = lastPart?.type === 'choice' ||
      (lastPart?.type === 'math' && lastPart.latex.startsWith('='))
    const delayedParts = firstUnansweredPart >= 0 && hasResultSuffix
      ? guidedDerivations.get(block.id) ?? 0 : 0
    const keepSentenceEnding = sharedGeometry && (block.type === 'paragraph' || properties)
      && block.parts.length === answerParts.length + 1 && lastPart?.type === 'text'
      && /^\s*(?:です|の行です|を使おう|で割ろう|となる|と同じ角です|に当たる|と分解できる)?。$/u.test(lastPart.text)
    const visibleParts = numbersZip
      ? block.parts.slice(0, Math.max(answerParts.length, block.parts.length - delayedParts))
      : keepSentenceEnding ? block.parts : answerParts
    const ids = blockItemIds(block)
    const linkedAnswerId = ids[0]
    const pending = sharedGeometry ? ids.find((id) => !progress?.answers[id]?.resolved) : undefined
    const instruction = pending ? section.items.find((item) => item.id === pending)?.prompt : undefined
    const previous = geometryPrevious.get(block.id)
    const previousHidden = previous && 'hideAfter' in previous && previous.hideAfter?.every((id) => progress?.answers[id]?.resolved)
    const previousText = previousHidden ? '' : geometryComparablePrompt(geometryInstructionText(previous))
    const instructionKey = instruction ? geometryComparablePrompt(instruction) : ''
    const hasCurrentInstruction = previousText.endsWith(instructionKey) ||
      (previous?.id.endsWith('-current-instruction') && previousText && instructionKey.endsWith(previousText))
    // A displayed equation already identifies the missing quantity. Whole-expression
    // choices still need their question when the preceding line does not supply it.
    const framedByEquation = sharedGeometry && block.type === 'formula'
      && block.parts.some(part => part.type === 'math' && /[=<>]|\\(?:approx|leq|geq)\b/u.test(part.latex))
    const embeddedInSentence = sharedGeometry && block.type === 'paragraph'
      && block.parts.slice(0, firstUnansweredPart).some(part => part.type === 'text' && part.text.trim())
    const hasQuestion = previous?.type === 'paragraph' && !previousHidden
      && /(?:[？?]|でしょうか。|ますか。|ですか。|と、)$/u.test(geometryInstructionText(previous))
    const showInstruction = !(properties && block.type === 'formula') && instruction && instructionKey && !hasCurrentInstruction
      && !framedByEquation && !embeddedInSentence && !hasQuestion
    const renderVisiblePart = (part: TextbookReadingPart, index: number): ReactNode => {
      if (numbersZip && firstUnansweredPart >= 0 && index > firstUnansweredPart) {
        if (part.type === 'choice' && !progress?.answers[part.itemId]?.resolved) {
          return <ReadableMath latex="\square" />
        }
        if (part.type === 'math' && part.holeIds?.length) {
          return <ReadableMath latex={fillResolvedMathHoles(part.latex, part.holeIds, progress?.answers)} />
        }
      }
      if (part.type === 'text' && !/【[^】]*】/.test(part.text) && revisedPhysics) {
        return <PhysicsInlineText value={part.text} scope={emphasisScope} blockId={block.id} unitId={unit.unitId} />
      }
      if (part.type !== 'text' || !/【[^】]*】/.test(part.text)) {
        return renderPart(part, section, progress, setActiveItemId, text, emphasisScope, block.id, unit.unitId)
      }
      // The source has several holes per question but only one reviewed
      // combined answer. Link the additional blanks to the same response.
      const segments = part.text.split(/(【[^】]*】)/g)
      return segments.map((segment, segmentIndex) => {
        if (!/^【[^】]*】$/.test(segment)) return segment
        if (!linkedAnswerId) {
          return <span key={segmentIndex} className="reading-inline-blank reading-ungraded-blank"
            title={text('この空欄には確認済みの解答がありません', '这个空栏暂未核对答案')}>
            {text('未採点', '未录入答案')}
          </span>
        }
        if (progress?.answers[linkedAnswerId]?.resolved) {
          return <span key={segmentIndex} className="reading-inline-answer">{text('回答済み', '已回答')}</span>
        }
        return <button key={segmentIndex} type="button" className="reading-inline-blank reading-linked-blank"
          aria-label={text('この問題の解答欄を開く', '打开本题的答题区')}
          onClick={() => setActiveItemId(linkedAnswerId)}>
          {text('解答欄', '答题区')}
        </button>
      })
    }
    const content = visibleParts.map((part, index) => (
      <span key={`${block.id}-part-${index}`}>
        {renderVisiblePart(part, index)}
      </span>
    ))

    if (hasSolutionTrack && exampleSolutionBlockIds.has(block.id)) {
      return (
        <div className="practice-step-block textbook-example-step textbook-example-solve" key={block.id}>
          {exampleFirstSolutionBlockIds.has(block.id) && (
            <div className="practice-step-heading">
              <span>STEP 3</span>
              <strong>{text('解く', '解题')}</strong>
            </div>
          )}
          <div className="practice-blank-block">
            <div className="practice-blank-line">
              {content}
            </div>
            {renderInlineChoicePanel(answerParts, guidedDerivations.has(block.id))}
          </div>
        </div>
      )
    }

    return (
      <div className="reading-block-with-choice" key={block.id}>
        {showInstruction && <p className="geometry-current-instruction" data-testid={`geometry-instruction-${pending}`}><MathText value={instruction} /></p>}
        {block.type === 'formula'
          ? <div className={sharedGeometry && narrowGeometryFormulaIds.has(block.id)
            ? 'reading-formula-line geometry-formula-line--narrow' : 'reading-formula-line'}>
            {sharedGeometry ? <span className="geometry-math-content">
              {content}{options?.equationNumber && <span className="geometry-equation-baseline" aria-hidden="true" />}
            </span> : content}
            {options?.equationNumber && <span className="geometry-equation-number">
              {/^[①-⑳]$/u.test(options.equationNumber) ? options.equationNumber : `(${options.equationNumber})`}
              <span className="geometry-equation-baseline" aria-hidden="true" />
            </span>}
            {!sharedGeometry && block.equationNumber && <span className="numbers-zip-equation-number">（{block.equationNumber}）</span>}
          </div>
          : <p className="reading-paragraph">{content}</p>}
        {sharedGeometry && !options?.deferGeometryFeedback && ids.map((id) => renderGeometryFeedback(id))}
        {renderInlineChoicePanel(answerParts, guidedDerivations.has(block.id))}
      </div>
    )
  }

  const renderGeometrySequence = (blocks: TextbookReadingBlock[]) => {
    const content: ReactNode[] = []
    let index = 0
    while (index < blocks.length) {
      const block = blocks[index]
      const id = 'derivationId' in block ? block.derivationId : undefined
      if (!id) {
        if (block.type === 'formula' && block.equationNumber) {
          content.push(<GeometryDerivation id={block.id} key={block.id}>
            {renderBlock(block, { equationNumber: block.equationNumber })}
          </GeometryDerivation>)
        } else {
          content.push(renderBlock(block))
        }
        index++
        continue
      }
      let end = index + 1
      while (end < blocks.length) {
        const next = blocks[end]
        if (!('derivationId' in next) || next.derivationId !== id) break
        end++
      }
      const derivation = blocks.slice(index, end)
      const formulaRows = derivation.filter((line) => line.type === 'formula')
      const numberedRows = formulaRows.filter((line) => line.equationNumber)
      const equationNumber = numberedRows[0]?.equationNumber
      const fractionStages = /^trig-acute-(?:[23]-)?(?:sine|cosine|tangent)-blank$/u.test(id)
      content.push(<GeometryDerivation id={id} key={block.id}>
        {derivation.map((line) => renderBlock(line, {
          deferGeometryFeedback: true,
          equationNumber: line === numberedRows.at(-1) ? equationNumber : undefined,
        }))}
        {readingGroupItemIds(derivation).map((itemId) => {
          const row = formulaRows.findIndex((line) => blockItemIds(line).includes(itemId))
          const label = fractionStages && row >= 0
            ? row === 0 ? text('辺の比', '边长之比') : text('数値の代入', '数值代入')
            : undefined
          return renderGeometryFeedback(itemId, label)
        })}
      </GeometryDerivation>)
      index = end
    }
    return content
  }


  const renderExtensionSequence = (blocks: TextbookReadingBlock[], isVisible: (block: TextbookReadingBlock) => boolean) => {
    const result: ReactNode[] = []
    let nextBlock = 0
    for (const group of extensionFormulaGroups) {
      const start = blocks.findIndex(block => block.id === group.first)
      if (start < nextBlock) continue
      const last = blocks.findIndex((block, index) => index >= start && block.id === group.last)
      // An unanswered exercise can hide the last line of the group.
      const end = last < 0 ? blocks.length : last + 1
      result.push(...renderGeometrySequence(blocks.slice(nextBlock, start).filter(isVisible)))
      const lines = blocks.slice(start, end).filter((block) => block.id !== group.answerLabel && isVisible(block))
      result.push(
        <section className="geometry-equation-group--result" key={group.first} aria-labelledby={group.first + '-title'}>
          <h5 id={group.first + '-title'}>{text(group.ja, group.zh)}</h5>
          {renderGeometrySequence(lines)}
        </section>,
      )
      nextBlock = end
    }
    return result.concat(renderGeometrySequence(blocks.slice(nextBlock).filter(isVisible)))
  }

  const renderExampleSequence = (blocks: TextbookReadingBlock[]) => {
    if (!hasSolutionTrack) return blocks.map((block) => renderBlock(block))

    const rendered: ReactNode[] = []
    let index = 0
    let exampleNumber = 0

    while (index < blocks.length) {
      const block = blocks[index]
      if (!(block.type === 'heading' && block.text.startsWith('教科書対応問'))) {
        rendered.push(renderBlock(block))
        index += 1
        continue
      }

      const chunk: TextbookReadingBlock[] = [block]
      let cursor = index + 1
      while (cursor < blocks.length) {
        const nextBlock = blocks[cursor]
        if (
          nextBlock.type === 'topic'
          || (nextBlock.type === 'heading' && nextBlock.text.startsWith('教科書対応問'))
        ) break
        chunk.push(nextBlock)
        cursor += 1
      }

      exampleNumber += 1
      const title = block.text.replace(/^教科書対応問[　\s]*/u, '')
      const problem = chunk.find(
        (candidate) => candidate.type === 'heading' && candidate.text.startsWith('問題文'),
      )
      const focus = chunk.find(
        (candidate) => candidate.type === 'note' && candidate.text.startsWith('着眼点　'),
      )
      const knowledge = chunk.find(
        (candidate) => candidate.type === 'note' && candidate.text.startsWith('使う知識　'),
      )
      const check = chunk.find(
        (candidate) => candidate.type === 'note' && candidate.text.startsWith('確認　'),
      )
      const plainBlockText = (candidate: TextbookReadingBlock) => {
        if (candidate.type === 'topic' || candidate.type === 'heading' || candidate.type === 'note') return candidate.text
        if (candidate.type !== 'paragraph') return ''
        return candidate.parts.map((part) => part.type === 'text' ? part.text : '').join('').trim()
      }
      const isExampleBoundary = (candidate: TextbookReadingBlock) => {
        const raw = plainBlockText(candidate).trim()
        if (!raw) return false
        if (candidate.type === 'heading') {
          return /^(?:研究|探究|発展|参考|注意)[　\s]/u.test(raw)
        }
        if (candidate.type !== 'paragraph') return false
        return /^[0-9]+[　\s]*研究(?:[　\s]|$)/u.test(raw)
          || /^(?:研究|探究|発展|参考|注意|コンピュータの活用|第[0-9]+節の自力確認|作図の記述)[　\s]?/u.test(raw)
      }

      const problemIndex = problem ? chunk.findIndex((candidate) => candidate.id === problem.id) : -1
      const checkIndex = check ? chunk.findIndex((candidate) => candidate.id === check.id) : -1
      let solutionEnd = chunk.length
      for (let candidateIndex = Math.max(problemIndex + 1, 0); candidateIndex < chunk.length; candidateIndex += 1) {
        if ((checkIndex >= 0 && candidateIndex === checkIndex) || isExampleBoundary(chunk[candidateIndex])) {
          solutionEnd = candidateIndex
          break
        }
      }
      const solutionBlocks = problemIndex >= 0
        ? chunk.slice(problemIndex + 1, solutionEnd).filter(
            (candidate) => candidate.type === 'paragraph' || candidate.type === 'formula',
          )
        : []
      const consumedIds = new Set(
        [block, problem, focus, knowledge, check, ...solutionBlocks]
          .filter(Boolean)
          .map((candidate) => candidate!.id),
      )
      const outsideBlocks = chunk.filter((candidate) => !consumedIds.has(candidate.id))

      rendered.push(
        <section className="textbook-guided-example" key={block.id}>
          <header className="textbook-guided-example__header">
            <span>GUIDED EXAMPLE {String(exampleNumber).padStart(2, '0')}</span>
            <h4>{title}</h4>
          </header>

          {problem && problem.type === 'heading' && (
            <article className="textbook-guided-example__problem">
              <strong>{text('問題', '题目')}</strong>
              <p>{problem.text.replace(/^問題文[　\s]*/u, '')}</p>
            </article>
          )}

          <div className="textbook-guided-example__guide">
            <h5>{text('引導ステップ', '引导步骤')}</h5>
            {focus ? renderBlock(focus) : null}
            {knowledge ? renderBlock(knowledge) : null}
            {solutionBlocks.map((block) => renderBlock(block))}
            {check ? renderBlock(check) : null}
          </div>
        </section>,
      )
      outsideBlocks.forEach((candidate) => rendered.push(renderBlock(candidate)))

      index = cursor
    }

    return rendered
  }

  const guidedRevisedPhysics = revisedPhysics
  const firstPendingPhysicsBlock = guidedRevisedPhysics
    ? section.readingFlow.findIndex((block) =>
        blockItemIds(block).some((id) => !progress?.answers[id]?.resolved))
    : -1
  const visiblePhysicsBlockIds = guidedRevisedPhysics && firstPendingPhysicsBlock >= 0
    ? new Set(section.readingFlow.slice(0, firstPendingPhysicsBlock + 1).map((block) => block.id))
    : undefined
  const firstIncompleteStage = numbersZip
    ? groups.findIndex((group) => readingGroupItemIds(group).some((id) => !progress?.answers[id]?.resolved))
    : -1
  const maxStageIndex = firstIncompleteStage < 0 ? groups.length - 1 : firstIncompleteStage
  const displayedGroups = knowledgeGroups
    ? groups.filter((group) => selectedKnowledge?.topicIds.includes(group[0].id))
    : hasTopicNavigation
      ? groups.filter((_, index) => index === Math.min(selectedGroupIndex, maxStageIndex))
      : numbersZip ? groups.slice(0, maxStageIndex + 1) : groups

  const topicLabel = (group: TextbookReadingBlock[], index: number) => {
    const topic = group[0]
    const raw = topic?.type === 'topic' ? topic.text : String(index + 1)
    const match = raw.match(/^(\d+(?:\.\d+)?)\s+(.+)$/)
    return match ? { number: match[1], title: match[2] } : { number: String(index + 1), title: raw }
  }

  const knowledgePoints = knowledgeGroups?.map((point) => {
    const ids = readingGroupItemIds(groups.filter((group) => point.topicIds.includes(group[0].id)).flat())
    const done = ids.filter((id) => progress?.answers[id]?.resolved).length
    return { id: point.id, title: point.title, detail: `${done}/${ids.length}` }
  })
  const defaultApplication = displayedGroups.every(([topic]) => topic?.type === 'topic' && topic.role === 'application')
    ? displayedGroups[0]?.[0]?.id
    : undefined

  // Solid geometry retains its original independent access to each problem.
  const firstPendingGeometryGroup = (isGeometryMeasurement || planeReading)
    ? displayedGroups.findIndex((group) => readingGroupItemIds(group).some((id) => !progress?.answers[id]?.resolved))
    : -1
  const visibleGroups = firstPendingGeometryGroup < 0
    ? displayedGroups
    : displayedGroups.slice(0, firstPendingGeometryGroup + 1)

  const readingContent = visibleGroups.map((group, visibleIndex) => {
    const source = properties ? group.filter(block => block.type !== 'note' || !block.id.endsWith('-source')) : group
    const sourceNotes = properties && !planeReading
      ? group.filter((b): b is Extract<TextbookReadingBlock, { type: 'note' }> => b.type === 'note' && b.id.endsWith('-source'))
      : geometrySourceNotes(group)
    const formatted = sharedGeometry ? geometryReadingBlocks(source) : group
    const readingBlocks = properties ? propertiesLayout(formatted) : formatted
    // Keep each original problem's steps gated by its own answers.
    const unansweredBlock = unit.subject === 'math-1a'
      ? readingBlocks.findIndex((block) => (block.type === 'paragraph' || block.type === 'formula')
        && blockItemIds(block).some((id) => !progress?.answers[id]?.resolved))
      : -1
    const mathVisibleGroup = unansweredBlock < 0 ? readingBlocks : readingBlocks.slice(0, unansweredBlock + 1)
    const isBlockVisible = (block: TextbookReadingBlock) =>
      (!visiblePhysicsBlockIds || visiblePhysicsBlockIds.has(block.id)) &&
      (!('hideAfter' in block) || !block.hideAfter?.every((id) => progress?.answers[id]?.resolved))
    const visibleGroup = mathVisibleGroup.filter(isBlockVisible)
    if (!visibleGroup.length) return null
    const groupIndex = groups.indexOf(group)
    const groupItemIds = readingGroupItemIds(group)
    const propertiesProgress = unit.unitId === 'math-1a-geometric-properties'
      && groupItemIds.filter((id) => planeReading || id.startsWith('properties-'))
    const restartProperties = propertiesProgress && propertiesProgress.some((id) => progress?.answers[id]) && (
      <button type="button" className="text-button" data-testid={`restart-properties-${group[0]?.id}`}
        disabled={submittingItemId !== null} onClick={() => restartPropertiesProblem(propertiesProgress)}>
        {text('この問題を最初から', '重做本题')}
      </button>
    )
    const completed = groupItemIds.length > 0 && groupItemIds.every((itemId) => progress?.answers[itemId]?.resolved)
    const topic = group[0]
    const opening = visibleGroup[0]
    const subproblem = isSineCosine && opening.type === 'heading' && opening.id === topic?.id
      ? sineCosineSubproblem(topic.id)
      : undefined
    const continuesProblem = subproblem !== undefined
      && sineCosineSubproblem(visibleGroups[visibleIndex - 1]?.[0]?.id)?.problemId === subproblem.problemId
    const geometryBody = isGeometryExtension ? mathVisibleGroup : subproblem ? visibleGroup.slice(1) : visibleGroup
    const statementBlocks = sharedGeometry && topic?.type === 'topic' && topic.role === 'application'
      ? visibleGroup.filter(properties ? propertiesStem : isGeometryProblemStatement) : []
    const renderGeometryBody = (blocks: TextbookReadingBlock[]) => isGeometryExtension
      ? renderExtensionSequence(blocks, isBlockVisible)
      : renderGeometrySequence(blocks)
    const renderGeometryProblem = () => {
      const first = statementBlocks[0]
      if (!first) return renderGeometryBody(geometryBody)
      const firstIndex = geometryBody.indexOf(first)
      const rows = statementBlocks.flatMap((block) => block.type === 'paragraph' || block.type === 'formula'
        ? geometryProblemStatementRows(block.parts).map((parts) => ({ blockId: block.id, parts }))
        : [])
      const hasNumberedRows = rows.some(({ parts }) => {
        const firstPart = parts.find((part) => part.type !== 'text' || part.text.trim())
        return firstPart && (firstPart.type === 'text' ? /^\s*[(（]\d+[)）]/u.test(firstPart.text)
          : firstPart.type === 'math' && /^\(\d+\)\\;/u.test(firstPart.latex))
      })
      const number = properties && topic?.type === 'topic'
        ? topic.text.match(/(?:第\d+節末問題|章末問題|問)\d+(?:\s*\(\d+\))?/u)?.[0]
        : geometryProblemStatementNumber(topic, hasNumberedRows)
      return [
        ...renderGeometryBody(geometryBody.slice(0, firstIndex).map(block => {
          if (!properties || block.type !== 'heading' || block.id !== topic.id) return block
          const title = block.text.replace(/^\d+\.\d+\s+/u, '')
          return { ...block, text: number ? title.slice(number.length).trim() || title : title }
        })),
        <div className="geometry-problem-stem" data-testid="geometry-problem-stem" data-stem-id={first.id} key={first.id}>
          {number && <strong className="geometry-problem-stem__number">{number}</strong>}
          {rows.map(({ blockId, parts }, rowIndex) => (
            <p className="geometry-problem-stem__row" key={blockId + '-' + rowIndex}>
              {parts.map((part, partIndex) => (
                <span key={partIndex}>
                  {renderPart(part, section, progress, setActiveItemId, text, emphasisScope, blockId, unit.unitId)}
                </span>
              ))}
            </p>
          ))}
        </div>,
        <div className="geometry-solution" key={first.id + '-solution'}>
          <p className="geometry-solution__label">{text('解答', '解答')}</p>
          {renderGeometryBody(geometryBody.slice(firstIndex + 1).filter((block) => !statementBlocks.includes(block)))}
        </div>,
      ]
    }
    if (!sharedGeometry && selectedKnowledge && topic?.type === 'topic' && topic.role === 'application') {
      const applicationId = expandedApplication?.knowledgeId === selectedKnowledge.id
        ? expandedApplication.topicId
        : defaultApplication
      const open = applicationId === topic.id
      const panelId = `reading-application-${topic.id}`
      return (
        <section className="reading-subsection" data-testid={`reading-subsection-${groupIndex}`} key={topic.id}>
          <h4 className="reading-topic-title">
            <button type="button" className="reading-application-toggle"
              aria-expanded={open} aria-controls={panelId}
              onClick={() => {
                setExpandedApplication({ knowledgeId: selectedKnowledge.id, topicId: open ? null : topic.id })
                setActiveItemId(null)
                setSubmitError('')
              }}>
              {topic.text.replace(/^\d+(?:\.\d+)?\s+/u, '')}
            </button>
          </h4>
          <div id={panelId} hidden={!open}>{open && <>{renderExampleSequence(visibleGroup.slice(1))}{restartProperties}</>}</div>
        </section>
      )
    }
    return (
      <section className={`reading-subsection${!knowledgeGroups && topic?.type === 'topic' ? ' reading-topic-card' : ''}${continuesProblem ? ' geometry-subproblem-continuation' : ''}`} data-testid={`reading-subsection-${groupIndex}`} key={topic?.id ?? groupIndex}>
        {subproblem && opening.type === 'heading' && (
          <>
            {!continuesProblem && <h4 className="reading-subheading geometry-method-title">{subproblem.title}</h4>}
            <h5 className="geometry-subproblem-heading">
              <span>({subproblem.part})</span>
              {opening.text !== subproblem.title && opening.text}
            </h5>
          </>
        )}
        {sharedGeometry ? renderGeometryProblem() : renderExampleSequence(visibleGroup)}
        {restartProperties}
        {sharedGeometry && unansweredBlock < 0 && sourceNotes.map((note) => (
          <p className="geometry-source-note" key={note.id}>{note.text}</p>
        ))}
        {!knowledgeGroups && (completed || (numbersZip && hasTopicNavigation && !groupItemIds.length)) && groupIndex < groups.length - 1 && (
          <div className="reading-subsection-complete">
            <Check size={16} aria-hidden="true" />
            <span>{text('この小節を完了しました。次の項目へ進めます。', '本知识点已完成，可以继续下一知识点。')}</span>
            {numbersZip && hasTopicNavigation && <button type="button" className="text-button"
              onClick={() => { setSelectedGroupIndex(groupIndex + 1); setActiveItemId(null); setSubmitError('') }}>
              {text('次の段階へ', '进入下一阶段')}
            </button>}
          </div>
        )}
      </section>
    )
  })

  return (
    <article className={`textbook-reading-flow${isGeometryUnit ? ' textbook-reading-flow--geometry' : ''}${sharedGeometry ? ' textbook-reading-flow--measurement' : ''}${properties ? ' textbook-reading-flow--properties' : isGeometryExtension ? ' textbook-reading-flow--geometry-extension' : ''}${isSineCosine ? ' textbook-reading-flow--sine-cosine' : ''}`} data-testid="textbook-reading-flow">
      {knowledgePoints && (
        <KnowledgePointGrid label={text('知識項目', '知识点')} points={knowledgePoints}
          selectedId={selectedKnowledge?.id ?? null} onSelect={(id) => {
            setSelectedKnowledgeId(id)
            setExpandedApplication(undefined)
            setActiveItemId(null)
            setSubmitError('')
          }} />
      )}
      {!knowledgeGroups && hasTopicNavigation && (
        <nav className={groups.length > 12 && isGeometryUnit
          ? 'reading-topic-nav reading-topic-nav--scroll' : 'reading-topic-nav'}
          aria-label={text('知識項目', '知识点')}>
          {groups.slice(0, maxStageIndex + 1).map((group, groupIndex) => {
            const label = topicLabel(group, groupIndex)
            const itemIds = readingGroupItemIds(group)
            const completedCount = itemIds.filter((itemId) => progress?.answers[itemId]?.resolved).length
            return (
              <button
                type="button"
                key={group[0]?.id ?? groupIndex}
                aria-pressed={Math.min(selectedGroupIndex, maxStageIndex) === groupIndex}
                onClick={() => {
                  setSelectedGroupIndex(groupIndex)
                  setActiveItemId(null)
                  setSubmitError('')
                }}
              >
                <span>{label.number}</span>
                <strong>{label.title}</strong>
                <small>{completedCount}/{itemIds.length}</small>
              </button>
            )
          })}
        </nav>
      )}

      {selectedKnowledge
        ? <section className="reading-topic-card" data-testid="learning-knowledge-point">
          <h3 className="reading-topic-title">{selectedKnowledge.title}</h3>
          {readingContent}
        </section>
        : readingContent}
    </article>
  )
}

function groupedLessonSection(unit: PublicTextbookUnit, lesson: TextbookLessonTarget): PublicTextbookSection | undefined {
  if (lesson.kind !== 'section-group') return undefined
  const sectionIds = new Set(lesson.sectionIds ?? [])
  const sourceSections = unit.sections.filter((section) => sectionIds.has(section.id))
  if (!sourceSections.length) return undefined

  const figures = new Map(sourceSections.flatMap((section) => section.figures).map((figure) => [figure.id, figure]))
  const prefix = lesson.topicPrefix ?? '1'
  const readingFlow: TextbookReadingBlock[] = sourceSections.flatMap((section, index) => {
    const title = section.title.replace(/^第\\d+節[　\\s]*/u, '')
    const number = lesson.key === 'math-golden-proposition-conditions' ? section.number : `${prefix}.${index + 1}`
    return [
      { id: `group-topic-${lesson.key}-${section.id}`, type: 'topic' as const, text: `${number} ${title}` },
      ...section.readingFlow,
    ]
  })

  return {
    id: `group-${lesson.key}`,
    number: prefix,
    title: lesson.label,
    description: '',
    figures: [...figures.values()],
    readingFlow,
    items: sourceSections.flatMap((section) => section.items),
  }
}

function progressForSection(section: PublicTextbookSection, progress: TextbookUnitProgress | undefined) {
  const completed = section.items.filter((item) => progress?.answers[item.id]?.resolved).length
  return { completed, total: section.items.length }
}

/** Reuse the original 数と式 chapter page: progress bar, knowledge-point tile
 * navigation and reading cards. This is not a new layout or a new textbook.
 * ZIP item IDs, answer owners and the original reading sequence stay intact.
 */
function GoldenChapterGroupPage({
  chapterLabel,lesson,rootUnit,
}:{
  chapterLabel:string
  lesson:TextbookLessonTarget
  rootUnit:PublicTextbookUnit
}) {
  const {text} = useI18n()
  const allProgress=useAppStore(state=>state.textbookProgress)
  const resetTextbookUnit=useAppStore(state=>state.resetTextbookUnit)
  const [searchParams, setSearchParams] = useSearchParams()
  const [otherUnits,setOtherUnits]=useState<Record<string,PublicTextbookUnit|null>>({})
  const topics=lesson.topics ?? []
  const otherIds=[...new Set(topics.flatMap(topic=>topic.kind==='cross-unit-group'
    ? (topic.sectionRefs ?? []).map(ref=>ref.unitId) : [topic.unitId]))]
    .filter(id=>id!==rootUnit.unitId)
  const [selectedIndex,setSelectedIndex]=useState(0)
  useEffect(()=>{
    let alive=true
    setOtherUnits({})
    void Promise.all(otherIds.map(async id=>{
      try{return {id,unit:await textbookRepository.getById(id)??null}}
      catch{return {id,unit:null}}
    })).then(rows=>{if(alive)setOtherUnits(Object.fromEntries(rows.map(row=>[row.id,row.unit])))})
    return ()=>{alive=false}
  },[rootUnit.unitId,lesson.key])

  useEffect(()=>{
    const requested=searchParams.get('topic')
    const next=topics.findIndex(topic=>topic.key===requested)
    setSelectedIndex(next>=0?next:0)
  },[lesson.key,searchParams])

  const sourceOf=(id:string):PublicTextbookUnit|undefined=>
    id===rootUnit.unitId ? rootUnit : otherUnits[id]??undefined

  const partsFor=(topic:TextbookLessonTarget)=>{
    const refs=topic.kind==='unit'
      ? (sourceOf(topic.unitId)?.sections ?? []).map(section=>({unitId:topic.unitId,sectionId:section.id}))
      : topic.kind==='cross-unit-group' ? topic.sectionRefs??[]
      : topic.kind==='section-group' ? (topic.sectionIds??[]).map(sectionId=>({unitId:topic.unitId,sectionId}))
      : topic.kind==='section' && topic.sectionId ? [{unitId:topic.unitId,sectionId:topic.sectionId}] : []
    return refs.flatMap(ref=>{
      const unit=sourceOf(ref.unitId)
      const section=unit?.sections.find(item=>item.id===ref.sectionId)
      return unit&&section ? [{unit,section,progress:allProgress[ref.unitId]}] : []
    })
  }
  const notLoaded=otherIds.some(id=>!(id in otherUnits))
  const loadError=otherIds.some(id=>id in otherUnits && otherUnits[id]===null)
  if (notLoaded) return <div className="state-panel"><span className="state-panel__mark">…</span>
    <h2>{text('教材を読み込んでいます','正在加载教材')}</h2></div>
  if(loadError) return <ErrorState title={text('教材を読み込めません','无法加载教材')}
    body={text('関連する教材データの取得に失敗しました。','无法读取相关教材数据。')}
    action={<Link className="raised-link" to="/learn">{text('学習へ戻る','返回学习')}</Link>} />

  const topicStats=(topic:TextbookLessonTarget)=>partsFor(topic)
    .reduce((sum,part)=>{
      const counts=progressForSection(part.section,part.progress)
      return {completed:sum.completed+counts.completed,total:sum.total+counts.total}
    },{completed:0,total:0})
  const stats = topics.map(topicStats)
  const totals = stats.reduce((sum, counts) => ({
    completed: sum.completed + counts.completed,
    total: sum.total + counts.total,
  }), {completed:0,total:0})
  const ordered = isNumbersZipUnit(rootUnit.unitId)
  const activeIndex = Math.min(selectedIndex, Math.max(0, topics.length - 1))
  const selectedTopic = topics[activeIndex]
  const activeParts = selectedTopic ? partsFor(selectedTopic) : []
  const activeStats = stats[activeIndex] ?? {completed:0,total:0}
  const selectTopic = (index: number) => {
    setSelectedIndex(index)
    if (ordered) {
      const params = new URLSearchParams(searchParams)
      params.set('topic', topics[index].key)
      setSearchParams(params, {replace:true})
    }
    window.scrollTo({top:0,behavior:'smooth'})
  }
  const numberFor=(topic:TextbookLessonTarget,index:number)=>{
    if(topic.key==='math-golden-proposition-conditions')return '2.2～2.4'
    if(topic.key==='math-golden-proposition-negation-quantifiers')return '2.5～2.7'
    if(topic.kind==='unit'&&rootUnit.subject==='physics')
      return topic.label.match(/^\d+[A-G]/)?.[0] ?? String(index+1)
    if(topic.kind==='section'&&topic.sectionId)return sourceOf(topic.unitId)
      ?.sections.find(section=>section.id===topic.sectionId)?.number??String(index+1)
    return String(index+1)
  }
  const nameFor=(topic:TextbookLessonTarget)=>topic.label
    .replace(/^(?:\d+\.\d+(?:～\d+\.\d+)?|\d+[A-G])[　\s]*/u,'')
  const title=chapterLabel+'：'+lesson.label
  return (
    <div className="page-stack textbook-page">
      <header className="session-header">
        <div><p className="eyebrow">{rootUnit.subject==='physics'?'TEXTBOOK / PHYSICS':'TEXTBOOK / MATH I・A'}</p><h1>{title}</h1></div>
        <StatusBadge>{rootUnit.status==='review' ? text('レビュー中（未承認）','审核中（未批准）')
          : rootUnit.subject==='physics' || isNumbersZipUnit(rootUnit.unitId) ? text('改訂版','改订版')
            : text('GOLDEN 完成版','GOLDEN 完成版')}</StatusBadge>
      </header>
      <ProgressBar label={text('この学習項目の進み具合','本学习部分进度')}
        value={totals.completed} max={totals.total}/>
      <nav className="textbook-section-nav" aria-label={text('知識項目','知识点')}>
        {topics.map((topic,index)=>{
          const counts=stats[index]
          const complete=counts.total>0&&counts.completed===counts.total
          return <button type="button" key={topic.key}
            data-testid={`golden-topic-${index+1}`}
            aria-pressed={activeIndex===index} onClick={()=>selectTopic(index)}>
            <span>{complete?<Check size={16} aria-hidden="true"/>:numberFor(topic,index)}</span>
            <strong>{nameFor(topic)}</strong>
            <small>{counts.completed}/{counts.total}</small>
          </button>
        })}
      </nav>
      <section className="textbook-section">
        <header className="textbook-section-heading">
          <div><span>{selectedTopic?numberFor(selectedTopic,activeIndex):''}</span>
            <div><h2>{selectedTopic?nameFor(selectedTopic):''}</h2></div>
          </div>
          <strong>{activeStats.completed}/{activeStats.total}</strong>
        </header>
        {activeParts.map(part=><div key={part.unit.unitId+'-'+part.section.id}>
          {activeParts.length>1&&<h3 className="reading-topic-title">
            {part.section.number} {part.section.title}
          </h3>}
          <TextbookReadingFlow unit={part.unit} section={part.section} progress={part.progress}/>
        </div>)}
        {activeStats.total>0&&activeStats.completed===activeStats.total&&(
          <div className="textbook-complete-panel" data-testid="textbook-unit-complete">
            <Check size={28} aria-hidden="true"/>
            <div><h2>{text('学習項目完了','学习部分完成')}</h2>
              <p>{text('この学習項目をすべて完了しました。','本学习部分已完成。')}</p></div>
            {ordered && activeIndex < topics.length - 1 && <button type="button" className="text-button"
              onClick={() => selectTopic(activeIndex + 1)}>{text('次の知識項目へ', '进入下一个知识点')}</button>}
          </div>
        )}
      </section>
      <button type="button" className="text-button textbook-reset" onClick={()=>{
        if(window.confirm(text('この節の進捗を最初からやり直しますか？','确定清空本节进度吗？'))){
          for(const id of [rootUnit.unitId,...otherIds])resetTextbookUnit(id)
          setSelectedIndex(0)
        }
      }}><RotateCcw size={15} aria-hidden="true"/>{text('この単元を最初から','本单元重新开始')}</button>
    </div>
  )
}

export function TextbookUnitPage() {
  const { unitId = '' } = useParams()
  const [searchParams] = useSearchParams()
  // Resolve bookmarks from the five-section catalog without changing stored answer IDs.
  const prefix = 'math-' + unitId + '-'
  const rawTarget = searchParams.get('target')
  const rawSection = rawTarget?.startsWith(prefix) ? rawTarget.slice(prefix.length) : searchParams.get('section')
  const knowledge = searchParams.get('knowledge')
  const legacy = unitId === geometryMeasurementUnitId && rawSection === 's2-geometry-measurement'
    ? ['s1-geometry-measurement', knowledge || 'expanded-definition']
    : unitId === geometryMeasurementUnitId && rawSection === 's5-geometry-measurement-review'
      ? knowledge === 'review-ratios' ? ['s1-geometry-measurement', 'geometric-ratios']
        : ['s4-geometry-measurement', knowledge || 'review-plane']
      : unitId === propertiesUnitId && rawSection === 's5-geometric-properties-review'
        ? knowledge === 'review-solid' ? ['s4-geometric-properties', knowledge]
          : ['s2-geometric-properties', 'review-plane']
        : undefined
  const targetKey = legacy && rawTarget ? prefix + legacy[0] : rawTarget
  const requestedSectionId = legacy?.[0] ?? searchParams.get('section')
  const isRevisedPhysicsGroup = Boolean(targetKey?.startsWith('physics-revised-ch01-'))
  const isNumbersChapterGroup = Boolean(targetKey?.startsWith(numbersZipGroupPrefix))
  const needsChapterCatalog = isRevisedPhysicsGroup || isNumbersChapterGroup
  const [chapterUnits, setChapterUnits] = useState<PublicTextbookUnit[] | null | undefined>(undefined)
  const [unit, setUnit] = useState<PublicTextbookUnit | null | undefined>(undefined)
  const [companionUnit, setCompanionUnit] = useState<PublicTextbookUnit | null | undefined>(undefined)
  const [selectedSectionIndex, setSelectedSectionIndex] = useState(0)
  const progress = useAppStore((state) => state.textbookProgress[unitId])
  const companionProgress = useAppStore((state) => state.textbookProgress['math-quantifiers-all-exists'])
  const isCrossUnitLesson = unitId === 'math-propositions-reading'
    && targetKey === 'math-golden-proposition-negation-quantifiers'
  const resetTextbookUnit = useAppStore((state) => state.resetTextbookUnit)
  const { text } = useI18n()

  useEffect(() => {
    let active = true
    textbookRepository.getById(unitId).then((value) => {
      if (active) setUnit(value ?? null)
    }).catch(() => {
      if (active) setUnit(null)
    })
    return () => { active = false }
  }, [unitId])

  // Chapter 1 spans seven separately owned units. A single unit cannot reconstruct
  // the three chapter-group navigation rows or their topic tiles by itself.
  useEffect(() => {
    if (!needsChapterCatalog) {
      setChapterUnits(undefined)
      return
    }
    let active = true
    setChapterUnits(undefined)
    textbookRepository.listPublished()
      .then(value => { if (active) setChapterUnits(value) })
      .catch(() => { if (active) setChapterUnits(null) })
    return () => { active = false }
  }, [needsChapterCatalog])

  // 2.5–2.7 spans two original ZIP units. Load both without migrating IDs
  // or progress records between their original owning units.
  useEffect(() => {
    if (!isCrossUnitLesson) {
      setCompanionUnit(undefined)
      return
    }
    let active = true
    setCompanionUnit(undefined)
    textbookRepository.getById('math-quantifiers-all-exists')
      .then(value => { if (active) setCompanionUnit(value ?? null) })
      .catch(() => { if (active) setCompanionUnit(null) })
    return () => { active = false }
  }, [isCrossUnitLesson])

  useEffect(() => {
    if (!unit) {
      setSelectedSectionIndex(0)
      return
    }
    const target = targetKey ? findTextbookLessonTarget([unit], targetKey)?.lesson : undefined
    const sectionId = target?.kind === 'section' ? target.sectionId : requestedSectionId
    const requestedIndex = sectionId
      ? unit.sections.findIndex((section) => section.id === sectionId)
      : -1
    setSelectedSectionIndex(requestedIndex >= 0 ? requestedIndex : 0)
  }, [requestedSectionId, targetKey, unit, unitId])

  if (unit === undefined) return <div className="state-panel"><span className="state-panel__mark">…</span><h2>{text('教材を読み込んでいます', '正在加载教材')}</h2></div>
  if (!unit) return <ErrorState title={text('教材を読み込めません', '无法加载教材')} body={text('バックエンド API が起動しているか、VITE_API_BASE_URL を確認してください。', '请确认后端 API 已启动，并检查 VITE_API_BASE_URL。')} action={<Link className="raised-link" to="/learning/setup">{text('学習設定へ戻る', '返回学习设置')}</Link>} />
  if (isCrossUnitLesson && companionUnit === undefined) return <div className="state-panel"><span className="state-panel__mark">…</span><h2>{text('教材を読み込んでいます', '正在加载教材')}</h2></div>
  if (isCrossUnitLesson && companionUnit === null) return <ErrorState title={text('教材を読み込めません', '无法加载教材')} body={text('量詞の教材データを読み込めませんでした。', '无法加载量词教材数据。')} action={<Link className="raised-link" to="/learn">{text('学習へ戻る', '返回学习')}</Link>} />
  if (needsChapterCatalog && chapterUnits === undefined) return <div className="state-panel"><span className="state-panel__mark">…</span><h2>{text('教材を読み込んでいます', '正在加载教材')}</h2></div>
  if (needsChapterCatalog && chapterUnits === null) return <ErrorState title={text('教材を読み込めません', '无法加载教材')} body={text('物理の章立てデータを取得できませんでした。', '无法获取物理章节目录。')} action={<Link className="raised-link" to="/learn">{text('学習へ戻る', '返回学习')}</Link>} />

  const targetMatch = targetKey ? findTextbookLessonTarget(needsChapterCatalog ? chapterUnits ?? [unit] : [unit], targetKey) : undefined
  if (needsChapterCatalog && !targetMatch) return <ErrorState title={text('教材を読み込めません', '无法加载教材')} body={text('この章の目次データが揃っていません。', '本章目录数据不完整。')} action={<Link className="raised-link" to="/learn">{text('学習へ戻る', '返回学习')}</Link>} />
  const lessonTarget = targetMatch?.lesson
  const groupedSection = lessonTarget ? groupedLessonSection(unit, lessonTarget) : undefined
  const crossParts = lessonTarget?.kind === 'cross-unit-group'
    ? (lessonTarget.sectionRefs ?? []).flatMap(ref => {
        const owner = ref.unitId === unit.unitId ? unit : companionUnit
        const section = owner?.sections.find(candidate=>candidate.id===ref.sectionId)
        return owner && section
          ? [{unit:owner,section,progress:ref.unitId===unit.unitId ? progress : companionProgress}]
          : []
      })
    : null
  const crossSummary = crossParts?.reduce((sum,part)=>{
    const counts = progressForSection(part.section,part.progress)
    return {completed:sum.completed+counts.completed,total:sum.total+counts.total}
  }, {completed:0,total:0})
  const targetedSection = lessonTarget?.kind === 'section'
    ? unit.sections.find((section) => section.id === lessonTarget.sectionId)
    : undefined
  const legacySection = requestedSectionId
    ? unit.sections.find((section) => section.id === requestedSectionId)
    : undefined
  const currentSection = groupedSection ?? targetedSection ?? legacySection ?? unit.sections[selectedSectionIndex]
  const summary = textbookUnitProgress(unit, progress)
  const sectionSummary = crossSummary ?? (groupedSection
    ? progressForSection(groupedSection, progress)
    : textbookSectionProgress(unit, progress, currentSection.id))
  const focusedSection = Boolean(groupedSection || targetedSection || legacySection || crossParts)
  const compactGeometry = (unit.unitId === geometryMeasurementUnitId || unit.unitId === propertiesUnitId) && focusedSection
  const targetSelected = Boolean(lessonTarget)
  const targetSummary = lessonTarget?.kind === 'unit' ? summary : sectionSummary
  const targetComplete = targetSummary.total > 0 && targetSummary.completed === targetSummary.total
  const sectionComplete = sectionSummary.total > 0 && sectionSummary.completed === sectionSummary.total
  const unitComplete = summary.total > 0 && summary.completed === summary.total
  const physicsPrefix = lessonTarget?.kind === 'unit' && unit.subject === 'physics' ? physicsTopicPrefix(unit) : undefined
  const goNext = () => {
    setSelectedSectionIndex((index) => Math.min(unit.sections.length - 1, index + 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  if(lessonTarget?.kind==='chapter-group'){
    return <GoldenChapterGroupPage key={lessonTarget.key}
      chapterLabel={targetMatch?.chapter.label ?? '集合と命題（改訂版）'}
      lesson={lessonTarget} rootUnit={unit}/>
  }
  return (
    <div className={`page-stack textbook-page${compactGeometry ? ' textbook-page--geometry-focus' : ''}`}>
      <header className="session-header">
        <div>
          {compactGeometry
            ? <p className="eyebrow">{unit.unitId === propertiesUnitId ? text('図形の性質', '图形的性质') : text('図形と計量', '图形与计量')}</p>
            : <p className="eyebrow">{unit.subject === 'math-1a' ? 'TEXTBOOK / MATH I・A' : 'TEXTBOOK / PHYSICS'}</p>}
          <h1>{compactGeometry ? currentSection.title
            : targetMatch ? `${targetMatch.chapter.label}：${targetMatch.lesson.label}`
              : focusedSection ? `${conciseTextbookTitle(unit)}：${currentSection.title}` : unit.title}</h1>
            {unit.unitId === 'math-1a-geometric-properties' && <a className="raised-link" href="/plane-r40/">{text('平面図形の演習室', '平面几何练习室')}</a>}
          {!targetSelected && !focusedSection && unit.subtitle && <p>{unit.subtitle}</p>}
        </div>
        {!compactGeometry && <StatusBadge>
          {unit.status === 'review'
            ? text('レビュー中（未承認）', '审核中（未批准）')
            : unit.unitId === 'math-sets'
              ? text('GOLDEN 完成版', 'GOLDEN 完成版')
              : unit.unitId === 'math-1a-numbers-expressions-revised'
                ? text('教材', '教材')
                : text('改訂版', '改订版')}
          {' · '}{text(`第 ${unit.revision} 版`, `第 ${unit.revision} 版`)}
        </StatusBadge>}
      </header>

      <ProgressBar
        label={targetSelected ? text('この学習項目の進み具合', '本学习部分进度') : focusedSection ? text('この学習項目の進み具合', '本学习部分进度') : text('単元の進み具合', '单元进度')}
        value={targetSelected ? targetSummary.completed : focusedSection ? sectionSummary.completed : summary.completed}
        max={targetSelected ? targetSummary.total : focusedSection ? sectionSummary.total : summary.total}
      />

      {!targetSelected && !focusedSection && (
        <section className="textbook-objectives">
          <strong>{text('この単元で確認すること', '本单元确认内容')}</strong>
          <ol>{unit.objectives.map((objective) => <li key={objective}>{objective}</li>)}</ol>
        </section>
      )}

      {!focusedSection && (
        <nav className="textbook-section-nav" aria-label={text('知識項目', '知识点')}>
          {unit.sections.map((section, index) => {
            const sectionProgress = textbookSectionProgress(unit, progress, section.id)
            const complete = sectionProgress.total > 0 && sectionProgress.completed === sectionProgress.total
            return (
              <button
                type="button"
                key={section.id}
                aria-pressed={selectedSectionIndex === index}
                onClick={() => setSelectedSectionIndex(index)}
              >
                <span>{complete ? <Check size={16} aria-hidden="true" /> : (physicsPrefix ? `${physicsPrefix}.${index + 1}` : section.number)}</span>
                <strong>{section.title}</strong>
                <small>{sectionProgress.completed}/{sectionProgress.total}</small>
              </button>
            )
          })}
        </nav>
      )}

      {crossParts && crossParts.map(part => {
        const counts = progressForSection(part.section,part.progress)
        return (
          <section className="textbook-section" key={part.unit.unitId+'-'+part.section.id}
            data-testid={`merged-part-${part.section.id}`}>
            <header className="textbook-section-heading">
              <div><span>{part.section.number}</span><div><h2>{part.section.title}</h2>
                {part.section.description && <p>{part.section.description}</p>}
              </div></div>
              <strong>{counts.completed}/{counts.total}</strong>
            </header>
            <TextbookReadingFlow unit={part.unit} section={part.section} progress={part.progress} />
          </section>
        )
      })}
      {!crossParts && (
      <section className="textbook-section">
        {!compactGeometry && <header className="textbook-section-heading">
          <div><span>{physicsPrefix && !focusedSection ? `${physicsPrefix}.${selectedSectionIndex + 1}` : currentSection.number}</span><div><h2>{currentSection.title}</h2>{currentSection.description && <p>{currentSection.description}</p>}</div></div>
          <strong>{sectionSummary.completed}/{sectionSummary.total}</strong>
        </header>}

        {currentSection.readingFlow.length > 0
          ? <TextbookReadingFlow unit={unit} section={currentSection} progress={progress} requestedKnowledgeId={legacy?.[1] ?? knowledge} />
          : null}

        {!targetSelected && !focusedSection && sectionComplete && !unitComplete && selectedSectionIndex < unit.sections.length - 1 && (
          <div className="textbook-next-panel">
            <Check size={22} aria-hidden="true" />
            <div><strong>{text('この章は完了しました', '本章已完成')}</strong><small>{text('次の章へ進めます。', '可以继续下一章。')}</small></div>
            <RaisedButton data-testid="textbook-next-section" onClick={goNext}>{text('次へ', '下一章')}</RaisedButton>
          </div>
        )}

        {(targetSelected ? targetComplete : unitComplete) && (
          <div className="textbook-complete-panel" data-testid="textbook-unit-complete">
            <Check size={28} aria-hidden="true" />
            <div>
              <h2>{targetSelected ? text('学習項目完了', '学习部分完成') : text('単元完了', '单元完成')}</h2>
              <p>{targetSelected
                ? text(`${targetMatch?.lesson.label ?? currentSection.title} の ${targetSummary.total} 個の確認項目をすべて完了しました。`, `已完成 ${targetMatch?.lesson.label ?? currentSection.title} 的全部 ${targetSummary.total} 个确认项目。`)
                : text(`${unit.title} の ${summary.total} 個の確認項目をすべて完了しました。`, `已完成 ${unit.title} 的全部 ${summary.total} 个确认项目。`)}</p>
            </div>
            <Link className="raised-link" to="/learning/setup">{text('学習設定へ戻る', '返回学习设置')}</Link>
          </div>
        )}
      </section>
      )}
      {crossParts && targetComplete && (
        <div className="textbook-complete-panel" data-testid="textbook-unit-complete">
          <Check size={28} aria-hidden="true" />
          <div><h2>{text('学習項目完了','学习部分完成')}</h2>
            <p>{text('この学習項目をすべて完了しました。','本学习部分已全部完成。')}</p></div>
        </div>
      )}

      <button type="button" className="text-button textbook-reset" onClick={() => {
        if (window.confirm(text('この単元の進捗を最初からやり直しますか？', '确定要清空本单元进度并重新开始吗？'))) {
          resetTextbookUnit(unit.unitId)
          setSelectedSectionIndex(0)
        }
      }}><RotateCcw size={15} aria-hidden="true" /> {text('この単元を最初から', '本单元重新开始')}</button>
    </div>
  )
}
