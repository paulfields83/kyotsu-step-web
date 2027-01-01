import { workedGeometry } from './geometryWorkedSteps'
import { guideSubstitutions } from './geometrySubstitutions'
import { reviewExercises27And28 } from './roadPractice'
import { guideTrig } from './trigGuidance'
import type { PracticeQuestion } from './practiceSchema'
import { reviewLessons } from './geometryReviewLessons'

type Step = PracticeQuestion['solutionSteps'][number]
type Blank = PracticeQuestion['blanks'][number]
type Blocks = PracticeQuestion['stem']
type Calculation = [formula: string, answer: string, alternative: string, other: string, note: string, intro?: string]
export type Lesson = {
  revision: number
  count: number
  previousRevision?: number
  omitBlank?: string
  diagram?: { step: number; id: string; src: string; alt: string }
  stem?: string
  firstOnly?: boolean
  outline?: boolean
  lines?: Record<number, string>
  prompts?: Record<number, string>
  hints?: Record<number, string>
  moves?: Record<number, number>
  before?: Record<number, Calculation[]>
  after?: Record<number, Calculation[]>
  replace?: Record<number, Calculation>
  keepFeedback?: boolean
  end?: string
}

function calculation(id: string, [formulaTemplate, value, alt, other, note]: Calculation): Blank {
  const options = [value, alt, other].map((label, i) => ({
    id: id + '-o' + (i + 1), label: '$' + label + '$', ...(i ? { wrongReason: note } : {}),
  }))
  return {
    id, stepId: id + '-step', answerType: 'single-choice', prompt: '【1】', formulaTemplate,
    options, hints: [note], correctOptionIds: [options[0].id], explanation: options[0].label,
  }
}

function textBlocks(id: string, line: string): Blocks {
  return line.split('|').filter(Boolean).map((text, i) => text.startsWith('$$')
    ? { id: id + '-' + i, type: 'latex', latex: text.slice(2), display: 'block' }
    : { id: id + '-' + i, type: 'text', text })
}

// Apply only to the reviewed question IDs, after the earlier calculation pass.
// Step numbers refer to that exact delivered revision, before these insertions.
export function refineGeometryPractice(q: PracticeQuestion): PracticeQuestion {
  const lesson = reviewLessons[q.questionId]
  if (!lesson || lesson.revision !== q.revision || lesson.count !== q.blanks.length) return q
  const previous = [...(q.previousVersions ?? []), {questionId: q.questionId, revision: q.revision}]
  if (lesson.previousRevision) previous.push({questionId: q.questionId, revision: lesson.previousRevision})
  const result: PracticeQuestion = {
    ...q, revision: (lesson.previousRevision ?? q.revision) + 1,
    refreshFeedbackOnUpgrade: lesson.keepFeedback ? undefined : lesson.end === '' ? 'steps-and-ending' : 'steps',
    previousVersions: previous,
    blanks: [], solutionSteps: [],
  }
  if (lesson.stem) {
    result.stem = [...textBlocks('problem', lesson.stem), ...q.stem.filter(c => c.type === 'image' || c.type === 'table')]
  } else if (lesson.firstOnly) {
    result.stem = q.stem.filter((c, i) => !i || c.type === 'image' || c.type === 'table')
  }
  if (lesson.outline) {
    const outline = {id: 'unit-semicircle', type: 'image' as const, src: 'assets/gm-unit-semicircle-outline.svg',
      alt: '原点 O を中心とする半径 1 の上半円です。正の x 軸上の端点を A とします。'}
    result.assets = [...(q.assets ?? []), outline]
    result.stem = [...result.stem, {id: 'initial-circle', type: 'image', assetId: outline.id, alt: outline.alt}]
  }
  if (lesson.end !== undefined) {
    const media = (q.completionContent ?? []).filter(c => c.type === 'image' || c.type === 'table')
    const ending = [...media, ...textBlocks('conclusion', lesson.end)]
    result.completionContent = ending.length ? ending : undefined
  }
  const starts = new Map<string, string>()
  const tails = new Map<string, string[]>()
  let original = 0
  for (const [i, source] of q.solutionSteps.entries()) {
    const n = i + 1
    const b = q.blanks[i]
    if (!b.id.startsWith('calc-')) original++
    if (lesson.omitBlank === b.id) {
      // Connect the next calculation to the last retained step without
      // changing the IDs used by saved answers.
      tails.set(source.id, source.dependsOn.flatMap(id => tails.get(id) ?? [id]))
      continue
    }
    const line = lesson.lines?.[n]
    const blocks = source.content.filter(c =>
      c.type === 'image' ? !lesson.moves?.[n] : c.type === 'table' ||
      (line === undefined && !/^(approach-|focus-)/.test(c.id)))
    for (const [from, to] of Object.entries(lesson.moves ?? {})) {
      if (to === n) blocks.unshift(...q.solutionSteps[Number(from)-1].content.filter(c => c.type === 'image'))
    }
    if (lesson.diagram?.step === n) {
      const {id, src, alt} = lesson.diagram
      result.assets = [...(result.assets ?? []), {id, src, alt, type: 'image'}]
      blocks.unshift({id, type: 'image', assetId: id, alt})
    }
    if (line) blocks.push(...textBlocks('explain-' + n, line))
    let deps = source.dependsOn.flatMap(id => tails.get(id) ?? [id])
    const start = result.solutionSteps.length
    function append(blank: Blank, step?: Step, intro?: string) {
      const index = result.blanks.length + 1
      const marker = '【' + ('①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳㉑㉒㉓㉔㉕㉖㉗㉘㉙㉚'[index-1] ?? index) + '】'
      const content = index === start + 1 ? blocks : []
      if (intro) content.push(...textBlocks(blank.id + '-intro', intro))
      const purpose = blank.hints?.[0] ?? step?.purpose ?? source.purpose
      result.blanks.push({...blank, prompt: blank.prompt.replace(/【[^】]+】/, marker)})
      result.solutionSteps.push({
        ...(step ?? {purpose, operation: purpose, basis: []}),
        id: blank.stepId, dependsOn: deps, content, blankIds: [blank.id],
      })
      deps = [blank.stepId]
    }
    function extra(side: 'before' | 'after') {
      lesson[side]?.[n]?.forEach((item, j) => {
        // Keep the existing row anchors and reserve a disjoint range for these new IDs.
        append(calculation('calc-' + original + '-' + side + '-' + (91+j), item), undefined, item[5])
      })
    }
    extra('before')
    const replace = lesson.replace?.[n]
    if (replace) append(calculation('review-' + n, replace))
    else {
      const prompt = lesson.prompts?.[n]
      const choice = b.options.find(o => b.correctOptionIds.includes(o.id))!
      const hint = lesson.hints?.[n]
      append({
        ...b, ...(prompt?.includes('□') ? {formulaTemplate: prompt, prompt: '【1】'} : prompt ? {prompt} : {}),
        ...(hint && {hints: [...new Set([hint, ...(b.hints ?? [])])]}),
        explanation: lesson.keepFeedback ? b.explanation : choice.label,
      }, source)
    }
    extra('after')
    starts.set(source.id, result.solutionSteps[start].id)
    tails.set(source.id, deps)
  }
  if (q.guidedParts) result.guidedParts = q.guidedParts.map(part => ({
    ...part, firstStepId: starts.get(part.firstStepId) ?? part.firstStepId,
  }))
  return workedGeometry(guideSubstitutions(reviewExercises27And28(guideTrig(result))))
}
