import { z } from 'zod'
import type { IncomingMessage } from 'node:http'
import type { PracticeQuestion } from './practiceSchema'
import { publicAssets, publicPracticeCompletion } from './publicPractice'

import { nativeConfig } from './nativePlaneRegistry'
export const loopbackHosts = new Set(['localhost', '127.0.0.1', '::1', '[::1]'])

export class ProgressError extends Error {
  constructor(public readonly status: number, message: string) { super(message) }
}

export type NativeGrade = {
  correct: boolean
  resolved: boolean
  selectedOptionIds: string[]
  correctOptionIds?: string[]
  explanation?: string
  wrongReason?: string
}
type Proof = { draft: string; reviewOpen: boolean; checked: string[]; confirmed: boolean; solutionOpen: boolean }
type ModelCheck = { open: boolean; lengths: string[] }
type RecordState = { hexagonPath?: number[]; modelCheck?: ModelCheck; answers: Record<string, NativeGrade>; proof: Proof }
const emptyState = (): RecordState => ({
  answers: {}, proof: { draft: '', reviewOpen: false, checked: [], confirmed: false, solutionOpen: false },
})
export function isProgressRequest(path: string) {
  const match = path.split('?')[0].match(/^\/api\/practice\/questions\/([a-z0-9-]+)\/(?:progress|blanks\/[a-z0-9-]+\/answer)$/)
  return Boolean(match && nativeConfig(match[1]))
}
function checkRevision(revision: unknown, question: PracticeQuestion) {
  if (!Number.isSafeInteger(revision)) throw new ProgressError(400, 'integer revision required')
  if (revision !== question.revision) throw new ProgressError(409, 'question revision changed')
}
function params(body: unknown): Record<string, unknown> {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new ProgressError(400, 'JSON object required')
  return body as Record<string, unknown>
}

type Snapshot = {version:number; state:RecordState}
const priorSchema = z.object({
  questionId:z.string(), revision:z.number(), version:z.number().int().nonnegative(),
  answers:z.record(z.string(),z.object({selectedOptionIds:z.array(z.string()).length(1)})),
  proof:z.object({draft:z.string().max(3000),reviewOpen:z.boolean(),checked:z.array(z.string()),confirmed:z.boolean(),solutionOpen:z.boolean()}),
  modelCheck:z.object({open:z.boolean(),lengths:z.array(z.string()).length(3)}).optional(),
  hexagon:z.object({path:z.array(z.number().int()).min(1).max(7)}).optional()
})
// A browser draft is never a grade. Recompute each preceding choice from the bank.
function restore(q:PracticeQuestion, raw:unknown):Snapshot {
  const state=emptyState()
  if(!raw)return {version:0,state}
  const parsed=priorSchema.safeParse(raw)
  if(!parsed.success || parsed.data.questionId!==q.questionId || parsed.data.revision!==q.revision)
    throw new ProgressError(409,'incompatible draft')
  const prior=parsed.data
  for(const id of q.solutionSteps.flatMap(s=>s.blankIds)){
    const answer=prior.answers[id]
    if(!answer)break
    const blank=q.blanks.find(b=>b.id===id)!
    const opt=blank.options.find(o=>o.id===answer.selectedOptionIds[0])
    if(!opt)throw new ProgressError(409,'unknown choice')
    const correct=blank.correctOptionIds.includes(opt.id)
    state.answers[id]={...answer,correct,resolved:correct,...(correct?{correctOptionIds:blank.correctOptionIds,explanation:blank.explanation}:{wrongReason:opt.wrongReason})}
    if(!correct)break
  }
  const config=nativeConfig(q.questionId)!
  const direct='completionMode' in config
  if(prior.modelCheck && modelUnlocked(q,state))state.modelCheck=prior.modelCheck
  if(direct)state.proof.draft=prior.proof.draft
  if(allAnswered(q,state)){
    if(!direct){
      if(config.regularHexagon && prior.hexagon)
        for(const vertex of prior.hexagon.path.slice(1))changeHexagon(state,{op:'point',vertex})
      const proof=prior.proof
      state.proof.draft=proof.draft
      if(proof.reviewOpen && proof.draft.trim()){
        state.proof.reviewOpen=true
        const ids=criteria(q).items.map(item=>item.id)
        state.proof.checked=ids.filter(id=>proof.checked.includes(id))
        state.proof.confirmed=proof.confirmed && ids.length===state.proof.checked.length && (!config.regularHexagon || state.hexagonPath?.length===7)
      }
    }
    state.proof.solutionOpen=(direct||state.proof.confirmed)&&prior.proof.solutionOpen
  }
  return {version:prior.version,state}
}
function allAnswered(q: PracticeQuestion, current: RecordState) {
  return q.blanks.every(b => current.answers[b.id]?.correct === true)
}
function criteria(q: PracticeQuestion) {
  const config = nativeConfig(q.questionId)
  if (!config || 'completionMode' in config) throw new Error('native proof configuration required')
  const texts = new Map((q.completionContent ?? []).flatMap(b => b.type === 'text' ? [[b.id, b.text] as const] : []))
  // The matching revision and all named text blocks are checked when the server starts.
  return {
    prompt: texts.get(config.proofPromptId)!,
    items: config.criterionIds.map(id => ({ id, text: texts.get(id)! })),
  }
}
function completedFigure(q: PracticeQuestion, origin: string) {
  const config = nativeConfig(q.questionId)
  const figureId = config && 'finalFigureId' in config ? config.finalFigureId : undefined
  if (!figureId) return undefined
  const block = q.completionContent?.find(
    b => b.type === 'image' && b.assetId === figureId,
  )
  if (!block || block.type !== 'image') return undefined
  const { completionAssets } = publicPracticeCompletion({ ...q, completionContent: [block] }, origin)
  const asset = completionAssets?.find(a => a.id === block.assetId)
  return asset ? { block, asset } : undefined
}

function nativeCompletion(q: PracticeQuestion, origin: string) {
  const config = nativeConfig(q.questionId)!
  const proofIds = new Set<string>('completionMode' in config ? [] : [config.proofPromptId, ...config.criterionIds])
  const content = q.completionContent?.filter(block => !proofIds.has(block.id) &&
    !(block.type === 'image' && block.assetId === config.finalFigureId))
  return { ...publicPracticeCompletion({ ...q, completionContent: content }, origin), fullExplanation: q.fullExplanation }
}
function modelUnlocked(q: PracticeQuestion, state: RecordState) {
  const config = nativeConfig(q.questionId)
  return config && 'modelCheckAfterStep' in config && config.modelCheckAfterStep &&
    q.solutionSteps.slice(0, config.modelCheckAfterStep).every(step =>
      step.blankIds.every(id => state.answers[id]?.correct))
}
function changeHexagon(state: RecordState, data: Record<string, unknown>) {
  if (state.proof.confirmed) throw new ProgressError(422, 'edit the confirmed proof first')
  const path = state.hexagonPath ?? [0]
  if (data.op === 'undo') { state.hexagonPath = path.length > 1 ? path.slice(0, -1) : [0]; return }
  if (data.op === 'clear') { state.hexagonPath = [0]; return }
  if (data.op !== 'point' || typeof data.vertex !== 'number' || !Number.isInteger(data.vertex) ||
      data.vertex < 0 || data.vertex > 5) throw new ProgressError(400, 'invalid vertex or operation')
  const vertex = data.vertex
  if (path.length === 7 || (path.length === 1 ? vertex !== 1 && vertex !== 5 :
      vertex !== (path[path.length - 1] + (path[1] === 1 ? 1 : 5)) % 6))
    throw new ProgressError(422, 'connect the next adjacent vertex in the same direction')
  state.hexagonPath = [...path, vertex]
}
function publicState(q: PracticeQuestion, snapshot: Snapshot, apiOrigin: string) {
  const { version, state } = snapshot
  const config = nativeConfig(q.questionId)!
  const ready = allAnswered(q, state)
  const direct = 'completionMode' in config
  const material = ready && !direct ? criteria(q) : undefined
  const views = 'views' in config ? config.views : undefined
  const viewsReady = views && q.solutionSteps.slice(0, views.afterStep).every(step =>
    step.blankIds.every(id => state.answers[id]?.correct))
  const assets = viewsReady ? publicAssets(q, apiOrigin) : []
  const path = state.hexagonPath ?? [0]
  return {
    questionId: q.questionId, revision: q.revision, version, answers: state.answers, proof: state.proof,
    ...(viewsReady && views ? { views: { ...views, options: views.options.map(o => ({
      ...o, src: assets.find(a => a.id === o.assetId)!.src,
    })) } } : {}),
    ...(ready && 'regularHexagon' in config && config.regularHexagon ?
      { hexagon: { path, complete: path.length === 7 } } : {}),
    ...(modelUnlocked(q, state) ? { modelCheck: state.modelCheck ?? { open: false, lengths: ['', '', ''] } } : {}),
    ...(material ? { proofPrompt: material.prompt } : {}),
    ...(ready && config.finalFigureId ? { stageFigure: completedFigure(q, apiOrigin) } : {}),
    ...(material && state.proof.reviewOpen ? { criteria: material.items } : {}),
    ...(ready && (direct || state.proof.confirmed) && state.proof.solutionOpen ? {
      completion: nativeCompletion(q, apiOrigin),
    } : {}),
  }
}
export function getProgress(_req: IncomingMessage, q: PracticeQuestion, revision: string | null, origin: string) {
  if (!revision || !/^[1-9]\d*$/.test(revision)) throw new ProgressError(400, 'integer revision query required')
  checkRevision(Number(revision), q)
  return publicState(q, restore(q, undefined), origin)
}
function mutate(_req: IncomingMessage, q: PracticeQuestion, body: unknown, origin: string,
  change: (state: RecordState, data: Record<string, unknown>) => void, allowReset = false) {
  const data = params(body)
  checkRevision(data.revision, q)
  if (!Number.isSafeInteger(data.expectedVersion) || Number(data.expectedVersion) < 0) {
    throw new ProgressError(400, 'nonnegative integer expectedVersion required')
  }
  const snapshot = restore(q,data.prior)
  if(snapshot.version!==data.expectedVersion)throw new ProgressError(409,'reload progress')
  if(data.action!=='resume' || !allowReset){
    change(snapshot.state,data)
    snapshot.version++
  }
  return publicState(q,snapshot,origin)
}
export function recordGrade(req: IncomingMessage, q: PracticeQuestion, blankId: string,
  grade: NativeGrade, body: unknown, origin: string) {
  const progress = mutate(req, q, body, origin, state => {
    const order = q.solutionSteps.flatMap(s => s.blankIds)
    const at = order.indexOf(blankId)
    if (at < 0 || order.slice(0, at).some(id => !state.answers[id]?.resolved)) {
      throw new ProgressError(409, 'finish earlier blank first')
    }
    const old = state.answers[blankId]
    if (old?.resolved) {
      if (JSON.stringify(old.selectedOptionIds) !== JSON.stringify(grade.selectedOptionIds)) {
        throw new ProgressError(409, 'blank already resolved; reset this question to retry')
      }
      return
    }
    state.answers[blankId] = grade
  })
  return { ...grade, progress }
}
export function changeProof(req: IncomingMessage, q: PracticeQuestion, body: unknown, origin: string) {
  return mutate(req, q, body, origin, (state, data) => {
    if (data.action === 'reset') { delete state.hexagonPath; delete state.modelCheck; Object.assign(state, emptyState()); return }
    const config = nativeConfig(q.questionId)!
    if (data.action === 'hexagon') {
      if (!('regularHexagon' in config) || !config.regularHexagon) throw new ProgressError(400, 'no hexagon task')
      if (!allAnswered(q, state)) throw new ProgressError(422, 'finish the choices first')
      changeHexagon(state, data)
      return
    }
    if (data.action === 'modelCheck') {
      if (!('modelCheckAfterStep' in config) || !config.modelCheckAfterStep)
        throw new ProgressError(400, 'this question has no model check')
      if (!modelUnlocked(q, state)) throw new ProgressError(409, 'finish the model check prerequisites')
      const values = data.lengths
      if (typeof data.open !== 'boolean' || !Array.isArray(values) || values.length !== 3 ||
          !values.every(v => typeof v === 'string'))
        throw new ProgressError(400, 'model check requires a boolean and three text fields')
      state.modelCheck = { open: data.open, lengths: values }
      return
    }
    if ('completionMode' in config) {
      if (data.action === 'draft') {
        if (typeof data.draft !== 'string' || data.draft.length > 3000) throw new ProgressError(400, 'note must be at most 3000 characters')
        state.proof.draft = data.draft
        return
      }
      if (data.action !== 'solution') throw new ProgressError(400, 'unknown direct progress action')
      if (!allAnswered(q, state)) throw new ProgressError(409, 'complete all steps before opening solution')
      if (typeof data.open !== 'boolean') throw new ProgressError(400, 'boolean open required')
      state.proof.solutionOpen = data.open
      return
    }
    if (!allAnswered(q, state)) throw new ProgressError(409, 'complete all choice steps first')
    const proof = state.proof
    const ids = criteria(q).items.map(i => i.id)
    switch (data.action) {
      case 'draft':
        if (proof.reviewOpen) throw new ProgressError(409, 'use edit before changing the submitted proof')
        if (typeof data.draft !== 'string' || data.draft.length > 3000) throw new ProgressError(400, 'draft must be at most 3000 characters')
        proof.draft = data.draft
        break
      case 'review':
        if (!proof.draft.trim()) throw new ProgressError(409, 'write a proof before reviewing')
        proof.reviewOpen = true
        break
      case 'checks': {
        if (!proof.reviewOpen || proof.confirmed) throw new ProgressError(409, 'self-review is not editable')
        const checked = data.checked
        if (!Array.isArray(checked) || !checked.every(id => typeof id === 'string' && ids.includes(id)) ||
            new Set(checked).size !== checked.length) throw new ProgressError(400, 'invalid criterion IDs')
        proof.checked = ids.filter(id => checked.includes(id))
        break
      }
      case 'confirm':
        if (config.regularHexagon && state.hexagonPath?.length !== 7)
          throw new ProgressError(422, 'close all six edges first')
        if (!proof.reviewOpen || !ids.every(id => proof.checked.includes(id))) throw new ProgressError(409, 'check every criterion first')
        proof.confirmed = true
        break
      case 'solution':
        if (!proof.confirmed) throw new ProgressError(409, 'confirm self-review before opening the solution')
        if (typeof data.open !== 'boolean') throw new ProgressError(400, 'boolean open required')
        proof.solutionOpen = data.open
        break
      case 'edit':
        proof.reviewOpen = false
        proof.checked = []
        proof.confirmed = false
        proof.solutionOpen = false
        break
      default: throw new ProgressError(400, 'unknown progress action')
    }
  }, true)
}
