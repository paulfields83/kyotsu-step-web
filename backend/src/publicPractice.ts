import type { PracticeQuestion } from './practiceSchema'

function normalizeLatex(value: string) {
  const slash = String.fromCharCode(92)
  // A math box inside \text{...} must be extracted back to math mode.
  // KaTeX cannot typeset \square inside a text-mode argument.
  const normalized=value.split(slash + slash).join(slash)
  return normalized
    .replace(/\\text\{([^{}]*)\}/g,(original,text:string)=>{
      if(!text.includes('□'))return original
      return text.split('□').map((chunk,i)=>
        (i?slash+'square ':'')+(chunk?slash+'text{'+chunk+'}':'')).join('')
    })
    .replace(/□/g,slash+'square ')
}

function publicContentBlocks(blocks: PracticeQuestion['stem']) {
  return blocks.map((block) => block.type === 'latex'
    ? { ...block, latex: normalizeLatex(block.latex) }
    : block)
}

/**
 * The ZIP authoring pack stores nearly all correct alternatives first.
 * Randomize the visible ORDER, never the values or IDs used for grading.
 * Use a stable per-question/per-blank permutation to avoid the positions
 * jumping around when students expand the original inline-choice panel.
 */
function stablePracticeChoiceOrder<T extends {id:string}>(options:T[],seedText:string):T[] {
  let seed=2166136261
  for(let i=0;i<seedText.length;i++){
    seed=Math.imul(seed ^ seedText.charCodeAt(i),16777619)>>>0
  }
  const ordered=[...options]
  for(let i=ordered.length-1;i>0;i--){
    seed^=seed<<13
    seed^=seed>>>17
    seed^=seed<<5
    const j=(seed>>>0)%(i+1)
    ;[ordered[i],ordered[j]]=[ordered[j],ordered[i]]
  }
  return ordered
}

export function publicAssets(question: PracticeQuestion, apiOrigin: string) {
  return (question.assets ?? []).map((asset) => ({
    ...asset,
    src: asset.src.startsWith('assets/')
      ? `${apiOrigin}/api/practice/questions/${encodeURIComponent(question.questionId)}/assets/${encodeURIComponent(asset.src.slice('assets/'.length))}`
      : asset.src,
  }))
}

export function publicPracticeCompletion(question: PracticeQuestion, apiOrigin = '') {
  if (!question.completionContent) return {}
  const ids = new Set(question.completionContent.flatMap((block) => block.type === 'image' ? [block.assetId] : []))
  return {
    completionContent: publicContentBlocks(question.completionContent),
    completionAssets: publicAssets(question, apiOrigin).filter((asset) => ids.has(asset.id)),
  }
}

export function publicPracticeQuestion(question: PracticeQuestion, apiOrigin = '') {
  // Keep the ZIP's whole-question explanation hidden until the final response.
  const { fullExplanation: _fullExplanation, completionContent: _completionContent, ...publicQuestion } = question
  const initialAssetIds = new Set([
    ...question.stem,
    ...question.solutionSteps.flatMap((step) => step.content),
  ].flatMap((block) => block.type === 'image' ? [block.assetId] : []))
  for (const id of question.referenceTable ?? []) initialAssetIds.add(id)
  return {
    ...publicQuestion,
    ...(question.assets ? {
      assets: publicAssets(question, apiOrigin).filter((asset) => !question.completionContent || initialAssetIds.has(asset.id)),
    } : {}),
    stem: publicContentBlocks(question.stem),
    solutionSteps: question.solutionSteps.map((step) => ({
      ...step,
      content: publicContentBlocks(step.content),
    })),
    blanks: question.blanks.map((blank) => ({
      id: blank.id,
      stepId: blank.stepId,
      prompt: blank.prompt,
      answerType: blank.answerType,
      ...(blank.formulaTemplate ? { formulaTemplate: blank.formulaTemplate } : {}),
      ...(blank.hints ? { hints: blank.hints } : {}),
      options: (question.questionId.startsWith('zip4step-') || ['geometry-measurement', 'geometric-properties'].includes(question.majorUnit)
        ? stablePracticeChoiceOrder(blank.options,question.questionId+'/'+blank.id)
        : blank.options
      ).map(({ wrongReason: _wrongReason, ...option }) => option),
    })),
  }
}

export function publicPracticeSummary(question: PracticeQuestion) {
  return {
    questionId: question.questionId,
    revision: question.revision,
    subject: question.subject,
    course: question.course,
    majorUnit: question.majorUnit,
    subcategory: question.subcategory,
    ...(question.subcategoryLabel ? { subcategoryLabel: question.subcategoryLabel } : {}),
    problemType: question.problemType,
    title: question.title,
    difficulty: question.difficulty,
    source: question.source,
  }
}
