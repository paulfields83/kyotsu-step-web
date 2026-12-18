import type { ContentBlock, QuestionAsset } from '../domain/questionSchema'
import type { PracticeAnswerResult } from '../domain/practice'

type QuestionVersion = { questionId: string; revision: number }

export type TangentMeasurements = { open: boolean; lengths: [string, string, string] }

export type GuidedProgress = {
  modelCheck?: TangentMeasurements
  views?: { afterStep: number; groupLabel: string; baseLabel: string; options: { assetId: string; label: string; alt: string; src: string }[] }
  hexagon?: { path: number[]; complete: boolean }
  questionId: string
  revision: number
  version: number
  answers: Record<string, PracticeAnswerResult>
  proof: { draft: string; reviewOpen: boolean; checked: string[]; confirmed: boolean; solutionOpen: boolean }
  proofPrompt?: string
  stageFigure?: { block: Extract<ContentBlock, {type: 'image'}>; asset: QuestionAsset }
  criteria?: { id: string; text: string }[]
  completion?: Pick<PracticeAnswerResult, 'fullExplanation' | 'completionContent' | 'completionAssets'>
}
export type ProofAction =
  | ({ action: 'modelCheck' } & TangentMeasurements)
  | { action: 'hexagon'; op: 'point'; vertex: number }
  | { action: 'hexagon'; op: 'undo' | 'clear' }
  | { action: 'draft'; draft: string }
  | { action: 'checks'; checked: string[] }
  | { action: 'solution'; open: boolean }
  | { action: 'review' | 'confirm' | 'edit' | 'reset' }

export class ProgressError extends Error {
  readonly status: number
  constructor(status: number) { super('進捗を読み書きできませんでした。'); this.status = status }
}

async function request<T>(questionId: string, url: string, body?: object): Promise<T> {
  const base = ((import.meta as ImportMeta & {env?: {VITE_API_BASE_URL?: string}}).env?.VITE_API_BASE_URL || '').trim().replace(/\/$/, '')
  const revision = body ? (body as {revision:number}).revision : Number(url.split('=')[1])
  const key='plane-r40:'+questionId+':r'+revision
  const saved=localStorage.getItem(key)
  const prior: GuidedProgress | undefined=saved?JSON.parse(saved):undefined
  if(!body && prior){
    url='/progress'
    body={action:'resume',revision,expectedVersion:prior.version}
  }
  const response = await fetch(base + '/api/practice/questions/' + encodeURIComponent(questionId) + url, {
    method: body ? 'POST' : 'GET',
    headers: { ...(body && { 'Content-Type': 'application/json' }) },
    ...(body && { body: JSON.stringify({...body, prior}) }), cache: 'no-store',
  })
  if (!response.ok) throw new ProgressError(response.status)
  const result = await response.json()
  const progress: GuidedProgress = result.progress ?? result
  if (progress.questionId!==questionId || progress.revision!==revision || localStorage.getItem(key)!==saved) throw new ProgressError(409)
  if(body)localStorage.setItem(key,JSON.stringify({questionId,revision,version:progress.version,answers:progress.answers,proof:progress.proof,modelCheck:progress.modelCheck,hexagon:progress.hexagon}))
  return result as T
}

export function loadProgress({ questionId, revision }: QuestionVersion) {
  return request<GuidedProgress>(questionId, '/progress?revision=' + revision)
}
export function saveProof(state: GuidedProgress, action: ProofAction) {
  return request<GuidedProgress>(state.questionId, '/progress', { revision: state.revision, expectedVersion: state.version, ...action })
}
export async function gradeChoice(state: GuidedProgress, blankId: string, optionId: string) {
  const result = await request<{progress: GuidedProgress}>(state.questionId, '/blanks/' + encodeURIComponent(blankId) + '/answer',
    { revision: state.revision, expectedVersion: state.version, optionIds: [optionId] })
  return result.progress
}
