import type { TextbookUnit } from '../../src/domain/textbookSchema'
import type { PracticeQuestion } from './practiceSchema'

export function deliverGeometryMeasurementTextbook(unit: TextbookUnit): TextbookUnit {
  if (unit.unitId !== 'math-1a-geometry-measurement') return unit

  return {
    ...unit,
    sections: unit.sections.map((section) => ({
      ...section,
      items: section.items.map((item) => {
        const delivered = { ...item }
        delete delivered.retryOnWrong
        return delivered
      }),
      readingFlow: section.readingFlow
        .filter((block) => block.type !== 'note' || !block.text.startsWith('深進数学Ⅰ 教科書ガイド'))
        .map((block) => {
          if (block.type === 'math-table') {
            return { ...block, caption: block.caption.replace(/\s*[／/]\s*深進数学Ⅰ 教科書ガイド.*$/u, '') }
          }
          if (block.type === 'paragraph' && block.id === 'c13-incircle-1-stem') {
            return { ...block, parts: block.parts.filter((part) => part.type !== 'text' || part.text !== '教科書 p.134 の問26(1)に出てきた ') }
          }
          return block
        }),
    })),
  }
}

function removePracticeCitations(blocks: PracticeQuestion['stem']): PracticeQuestion['stem'] {
  return blocks.filter((block) => {
    if (block.type !== 'text') return true
    const label = block.text.trim()
    return !/^4STEP\s+[＊*]?\d+(?:\s*\(\d+\))?$/u.test(label)
      && !/^表\s+\d+(?:\(\d+\))?\s+4STEP\s+.*$/u.test(label)
  }).map((block) => {
    if ((block.type === 'image' || block.type === 'table') && block.caption) {
      return { ...block, caption: block.caption.replace(/\s*[／/]\s*4STEP\s+.*$/u, '') }
    }
    return block
  })
}

export function deliverGeometryMeasurementPractice(question: PracticeQuestion): PracticeQuestion {
  if (question.majorUnit !== 'geometry-measurement') return question

  const interaction = { ...question.interaction }
  delete interaction.retryUntilCorrect
  const title = question.title.replace(/^4STEP\s+[^｜]+｜/u, '').replace(/^4STEP\s+/u, '練習 ')
  return {
    ...question,
    // Exercise 243 adds three graded steps. Keep both earlier sets of answers
    // available when addGeometryCalculations advances the delivered revision.
    ...(question.questionId === 'math-trig-practice-practice-243-main' && {
      revision: question.revision + 1,
      previousVersions: [...(question.previousVersions ?? []), { questionId: question.questionId, revision: question.revision }],
      fullExplanation: [
        '$PQ=x$ とおくと、$AQ=x/\\tan45^\\circ=x$、$BQ=x/\\tan30^\\circ=\\sqrt{3}x$ です。',
        '直角三角形 $AQB$ で、$x^2+(\\sqrt{3}x)^2=20^2$ より $4x^2=400$。$x>0$ なので、$x=10$ です。',
      ].join('\n'),
    }),
    title,
    interaction,
    stem: removePracticeCitations(question.stem),
    solutionSteps: question.solutionSteps.map((step) => ({
      ...step,
      content: removePracticeCitations(step.content),
    })),
    ...(question.completionContent && { completionContent: removePracticeCitations(question.completionContent) }),
  }
}
