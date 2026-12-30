import type { PracticeQuestion } from './practiceSchema'
import { calculations } from './geometryCalculations'

type Step = PracticeQuestion['solutionSteps'][number]
type Blank = PracticeQuestion['blanks'][number]
export type Calculation = [formula: string, value: string, distractor: string, alternative: string, hint: string]
export type Changes = Record<string, Record<number, {
  id: string
  before?: Calculation[]
  after?: Calculation[]
  guide?: string
  prompt?: string
  trim?: string[]
  formula?: string
  answerLabel?: string
}>>

// Keep the source ids for existing answers. Extra steps are graded by the same
// endpoint as all other blanks. Only the public question projection is sent.
export function addGeometryCalculations(q: PracticeQuestion): PracticeQuestion {
  const edits = calculations[q.questionId]
  if (!edits) return q
  const solutionSteps: Step[] = []
  const blanks: Blank[] = []
  const first = new Map<string,string>()
  const last = new Map<string,string>()
  for (const [index, source] of q.solutionSteps.entries()) {
    const n = index + 1
    const blank = q.blanks[index]
    const edit = edits[n]
    const dependsOn = source.dependsOn.map(id => last.get(id) ?? id)
    if (!edit) {
      solutionSteps.push({...source, dependsOn})
      blanks.push(blank)
      continue
    }
    if (blank.id !== edit.id || source.blankIds[0] !== blank.id) throw Error('Calculation anchor changed: ' + q.questionId + '/' + n)
    let content = source.content.filter(b =>
      b.type === 'image' || b.type === 'table' ||
      (edit.guide === undefined && !edit.trim?.some(str => (b.type === 'latex' ? b.latex : b.text).includes(str))))
    if (edit.guide) content.push({ type:'text', id:'guide-'+n, text: edit.guide })
    let deps = dependsOn
    const append = (side: 'before'|'after', list: Calculation[] = []) => {
      list.forEach(([formula,value,wrong,other,hint],j) => {
        const id = 'calc-' + n + '-' + side + '-' + (j+1)
        const stepId = id + '-step'
        const index = (n + j + blanks.length) % 3
        const labels = [wrong,other]
        labels.splice(index,0,value)
        const choices = labels.map((v,i) => ({
          id: id + '-o' + (i+1), label: '$' + v + '$',
          ...(i !== index ? {wrongReason: hint} : {}),
        }))
        solutionSteps.push({
          id:stepId, dependsOn:deps, basis:source.basis, purpose:hint, operation:hint,
          content:side === 'before' && !j ? content : [], blankIds:[id],
        })
        blanks.push({
          id, stepId, prompt:'【' + (blanks.length+1) + '】', answerType:'single-choice',
          formulaTemplate:formula, hints:[hint], options:choices, correctOptionIds:[choices[index].id],
          explanation:'$' + formula.replace('□', () => value) + '$',
        })
        deps = [stepId]
      })
    }
    const start = solutionSteps.length
    append('before',edit.before)
    solutionSteps.push({...source, dependsOn:deps, content:edit.before ? [] : content})
    first.set(source.id,solutionSteps[start].id)
    blanks.push({...blank,
      ...(edit.answerLabel && {options: blank.options.map(o => blank.correctOptionIds.includes(o.id) ? {...o,label:edit.answerLabel!} : o),explanation:edit.answerLabel}),
      ...(edit.prompt && {prompt:edit.prompt}), ...(edit.formula && {formulaTemplate:edit.formula}),
      ...(edit.after && {explanation:blank.options.find(o => blank.correctOptionIds.includes(o.id))!.label})})
    deps = [source.id]
    append('after',edit.after)
    last.set(source.id,solutionSteps.at(-1)!.id)
  }
  return {
    ...q, revision:q.revision+1,
    previousVersions:[...(q.previousVersions ?? []), {questionId:q.questionId,revision:q.revision}],
    solutionSteps, blanks,
    ...(q.guidedParts && {guidedParts:q.guidedParts.map(p=>({...p,firstStepId:first.get(p.firstStepId) ?? p.firstStepId}))}),
  }
}
