import { readFileSync } from 'node:fs'
import { z } from 'zod'
import type { PracticeQuestion } from './practiceSchema'

const id = z.string().regex(/^[a-z0-9][a-z0-9-]+$/)
const base = z.object({
  questionId: id, revision: z.number().int().positive(), majorUnit: id, subcategory: id,
  visibility: z.enum(['native-catalog', 'direct-only']), finalFigureId: id.optional(),
})
const proofEntry = base.extend({
  views: z.object({ afterStep: z.number().int().positive(), groupLabel: z.string().min(1), baseLabel: z.string().min(1),
    options: z.array(z.object({ assetId: id, label: z.string().min(1), alt: z.string().min(1) }).strict()).min(1) }).strict().optional(),
  regularHexagon: z.literal(true).optional(),
  modelCheckAfterStep: z.number().int().positive().optional(),
  proofPromptId: id, criterionIds: z.array(id).min(1),
}).strict()
const directEntry = base.extend({
  completionMode: z.literal('direct'),
  relatedQuestionIds: z.array(id).min(1).optional(),
  hotspots: z.array(z.object({
    blankId: id, assetId: id, points: z.array(z.object({
      optionId: id, x: z.number().min(0).max(1), y: z.number().min(0).max(1),
    }).strict()).min(1),
  }).strict()).min(1).optional(),
}).strict()
const entry = z.union([proofEntry, directEntry])
const entries = z.array(entry).parse(JSON.parse(readFileSync(new URL('./nativePlaneRegistry.json', import.meta.url), 'utf8')))
const registry = new Map(entries.map(item => [item.questionId, item]))
if (registry.size !== entries.length) throw new Error('duplicate native question ID')

export const nativeConfig = (questionId: string) => registry.get(questionId)
export function guidanceFor(questionId: string, find: (id: string) => { question: PracticeQuestion } | undefined) {
  const config = nativeConfig(questionId)
  if (!config) return undefined
  if (!('completionMode' in config)) return { version: config.views ? 3 : config.modelCheckAfterStep ? 2 : 1, ...(config.views && { viewsAfterStep: config.views.afterStep }), ...(config.regularHexagon && { regularHexagon: true }), ...(config.modelCheckAfterStep && { modelCheckAfterStep: config.modelCheckAfterStep }) }
  const relatedQuestions = config.relatedQuestionIds?.map(id => ({ questionId: id, title: find(id)!.question.title }))
  return { version: 1, completionMode: config.completionMode,
    ...(config.hotspots && { hotspots: config.hotspots }), ...(relatedQuestions && { relatedQuestions }) }
}
export function listedForClient(questionId: string, nativePlane: boolean) {
  const config = nativeConfig(questionId)
  return !config || (nativePlane && config.visibility === 'native-catalog')
}
export function subcategoryForClient(majorUnit: string, subcategory: string, hasVisibleQuestions: boolean) {
  return hasVisibleQuestions || !entries.some(c => c.majorUnit === majorUnit && c.subcategory === subcategory)
}
export function verifyNativeQuestions(find: (id: string) => { question: PracticeQuestion } | undefined) {
  for (const config of entries) {
    const q = find(config.questionId)?.question
    if (!q || q.questionId !== config.questionId || q.revision !== config.revision ||
      q.majorUnit !== config.majorUnit || q.subcategory !== config.subcategory || !q.interaction.retryUntilCorrect) {
      throw new Error('native registry does not match published revision: ' + config.questionId)
    }
    if (config.finalFigureId &&
      (q.completionContent?.filter(b => b.type === 'image' && b.assetId === config.finalFigureId).length !== 1 ||
       q.assets?.filter(a => a.id === config.finalFigureId).length !== 1)) {
      throw new Error('native final figure configuration mismatch: ' + config.questionId)
    }
    if ('completionMode' in config) {
      if (!q.fullExplanation?.trim()) throw new Error('missing direct solution: ' + q.questionId)
      const siblings = config.relatedQuestionIds ?? []
      if (new Set(siblings).size !== siblings.length || siblings.some(id =>
        id === q.questionId || nativeConfig(id)?.visibility !== 'native-catalog' || !find(id))) {
        throw new Error('invalid native question navigation: ' + q.questionId)
      }
      const used = new Set<string>()
      for (const group of config.hotspots ?? []) {
        const blank = q.blanks.find(b => b.id === group.blankId)
        const options = new Set(blank?.options.map(o => o.id))
        const stepIndex = q.solutionSteps.findIndex(step => step.blankIds.includes(group.blankId))
        const visible = [...q.stem, ...q.solutionSteps.slice(0, stepIndex + 1).flatMap(step => step.content)]
          .filter(block => block.type === 'image').at(-1)
        if (!blank || used.has(group.blankId) || visible?.type !== 'image' || visible.assetId !== group.assetId ||
          !q.assets?.some(a => a.id === group.assetId) || options.size !== group.points.length ||
          new Set(group.points.map(pt => pt.optionId)).size !== options.size ||
          group.points.some(pt => !options.has(pt.optionId))) throw new Error('invalid native hotspots: ' + q.questionId)
        used.add(group.blankId)
      }
      continue
    }
    if (config.views && (config.views.afterStep > q.solutionSteps.length ||
        config.views.options.some(o => !q.assets?.some(a => a.id === o.assetId && a.type === 'image')) ||
        new Set(config.views.options.map(o => o.assetId)).size !== config.views.options.length))
      throw new Error('invalid views: ' + q.questionId)
    if (config.regularHexagon && (!config.views || q.questionId !== 'math-plane-proto-unmarked-rim'))
      throw new Error('invalid hexagon activity: ' + q.questionId)
    if (config.modelCheckAfterStep && config.modelCheckAfterStep > q.solutionSteps.length) {
      throw new Error('invalid model check unlock step: ' + config.questionId)
    }
    const ids = [config.proofPromptId, ...config.criterionIds]
    if (new Set(ids).size !== ids.length ||
      ids.some(id => q.completionContent?.filter(b => b.id === id && b.type === 'text').length !== 1)) {
      throw new Error('native proof block configuration mismatch: ' + config.questionId)
    }
  }
}
