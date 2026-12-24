import type { ContentBlock, QuestionAsset } from './questionSchema'
import type { TextbookKnowledgeGroup } from './textbookPublic'

export type PracticeProblemType = {
  id: string
  label: string
  order: number
  questionCount: number
}

export type PracticeSubcategory = {
  id: string
  label: string
  order: number
  questionCount: number
  problemTypes: PracticeProblemType[]
}

export type PracticeCatalog = {
  schemaVersion: '1.0'
  subject: 'math-1a'
  course: 'math-i' | 'math-a'
  majorUnit: { id: string; label: string; order: number }
  subcategories: PracticeSubcategory[]
  knowledge?: {
    unitId: string
    sections: Array<{ id: string; title: string; groups: TextbookKnowledgeGroup[] }>
  }
}

export type PracticeQuestionSummary = {
  questionId: string
  revision: number
  subject: 'math-1a'
  course: 'math-i' | 'math-a'
  majorUnit: string
  subcategory: string
  subcategoryLabel?: string
  problemType: string
  title: string
  difficulty: 'basic' | 'standard' | 'advanced'
  source: { type: 'original' | 'reference' | 'licensed'; label: string; rightsNote?: string }
}

export type PublicPracticeOption = {
  id: string
  label: string
}

export type PublicPracticeBlank = {
  id: string
  stepId: string
  prompt: string
  answerType: 'single-choice'
  formulaTemplate?: string
  options: PublicPracticeOption[]
  hints?: string[]
}

export type PublicPracticeStep = {
  id: string
  dependsOn: string[]
  basis: string[]
  purpose: string
  operation: string
  content: ContentBlock[]
  blankIds: string[]
}

export type PracticeHotspots = {
  blankId: string
  assetId: string
  points: { optionId: string; x: number; y: number }[]
}

export type PublicPracticeQuestion = PracticeQuestionSummary & {
  nativeGuidance?: {
    version: number
    modelCheckAfterStep?: number
    viewsAfterStep?: number
    regularHexagon?: boolean
    completionMode?: 'direct' | 'proof'
    hotspots?: PracticeHotspots[]
    relatedQuestions?: { questionId: string; title: string }[]
  }
  knowledgeGroupTitle?: string
  previousVersions?: Array<{ questionId: string; revision: number }>
  schemaVersion: '1.0'
  status: 'draft' | 'review' | 'published'
  stem: ContentBlock[]
  solutionSteps: PublicPracticeStep[]
  blanks: PublicPracticeBlank[]
  assets?: Array<QuestionAsset & { caption?: string }>
  referenceTable?: string[]
  guidedParts?: Array<{ id: string; title: string; firstStepId: string; uses?: string }>
  interaction: {
    reveal: 'sequential'
    options: 'inline-expand'
    substituteCorrectAnswer: true
    lockFutureSteps: true
    solutionStyle?: 'continuous'
    retryUntilCorrect?: true
  }
}

export type PracticeAnswerResult = {
  correct: boolean
  resolved: boolean
  selectedOptionIds: string[]
  correctOptionIds?: string[]
  explanation?: string
  wrongReason?: string
  fullExplanation?: string
  completionContent?: ContentBlock[]
  completionAssets?: Array<QuestionAsset & { caption?: string }>
}
