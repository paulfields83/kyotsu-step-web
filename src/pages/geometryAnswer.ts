import { progressKey } from '../domain/geometryDirectory'
import type { PublicPracticeBlank, PublicPracticeOption, PublicPracticeQuestion } from '../domain/practice'
import { practiceRepository } from '../repositories/practiceRepository'

// Reuse the legacy first-mistake key so a pending answer survives upgrades and reloads.
export function pendingChoice(question: PublicPracticeQuestion, restored: Record<string, { resolved: boolean }>) {
  try {
    const pending = JSON.parse(localStorage.getItem(progressKey(question) + ':retry') ?? 'null')
    if (!pending) return
    const id = question.solutionSteps.flatMap(step => step.blankIds).find(id => !restored[id]?.resolved)
    const blank = question.blanks.find(b => b.id === id)
    const option = blank?.options.find(o => o.id === pending.option)
    if (blank && option && pending.blank === id) return { blank, option }
  } catch { /* Ignore invalid or inaccessible local data. */ }
}

export async function gradeGeometryChoice(question: PublicPracticeQuestion, blank: PublicPracticeBlank, option: PublicPracticeOption) {
  try {
    localStorage.setItem(progressKey(question) + ':retry', JSON.stringify({ blank: blank.id, option: option.id }))
  } catch { /* Keep the current selection in memory when storage is unavailable. */ }
  const result = await practiceRepository.submitAnswer(question.questionId, blank.id, [option.id])
  if (!result.resolved || (!result.correct && !blank.options.some(o => result.correctOptionIds?.includes(o.id)))) {
    throw new Error('Incomplete geometry feedback')
  }
  return { ...result, selectedLabel: option.label }
}
