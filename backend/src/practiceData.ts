import { refineGeometryPractice } from './geometryPracticeReview'
import { reviseHeightPractice } from './heightPractice'
import { addGeometryCalculations } from './addGeometryCalculations'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gunzipSync } from 'node:zlib'
import { zipPracticeCatalog, zipPracticeQuestions } from './zipPracticeImport'
import { deliverGeometryMeasurementPractice } from './geometryMeasurementDelivery'
import {
  PracticeCatalogSchema,
  PracticeQuestionSetSchema,
  type PracticeCatalog,
  type PracticeQuestion,
} from './practiceSchema'

export type LoadedPracticeUnit = {
  catalog: PracticeCatalog
  questions: PracticeQuestion[]
  dataDir: string
}

const here = dirname(fileURLToPath(import.meta.url))
const dataRoot = join(here, '..', 'data', 'practice')

function catalogFiles(root: string): string[] {
  if (!existsSync(root)) return []
  return readdirSync(root, { withFileTypes: true }).flatMap((entry) => {
    const next = join(root, entry.name)
    if (entry.isDirectory()) return catalogFiles(next)
    return entry.name === 'catalog.json' ? [next] : []
  })
}

function validateHierarchy(catalog: PracticeCatalog, questions: PracticeQuestion[]) {
  const subcategories = new Map(catalog.subcategories.map((item) => [item.id, item]))
  const questionIds = new Set<string>()

  for (const question of questions) {
    if (questionIds.has(question.questionId)) throw new Error(`duplicate practice questionId: ${question.questionId}`)
    questionIds.add(question.questionId)

    if (question.subject !== catalog.subject) throw new Error(`practice subject mismatch: ${question.questionId}`)
    if (question.course !== catalog.course) throw new Error(`practice course mismatch: ${question.questionId}`)
    if (question.majorUnit !== catalog.majorUnit.id) throw new Error(`practice majorUnit mismatch: ${question.questionId}`)

    const subcategory = subcategories.get(question.subcategory)
    if (!subcategory) throw new Error(`unknown practice subcategory ${question.subcategory}: ${question.questionId}`)
    if (!subcategory.problemTypes.some((type) => type.id === question.problemType)) {
      throw new Error(`unknown practice problemType ${question.problemType}: ${question.questionId}`)
    }

    const stepIds = new Set(question.solutionSteps.map((step) => step.id))
    const blankIds = new Set(question.blanks.map((blank) => blank.id))
    const assetIds = new Set(question.assets?.map((asset) => asset.id) ?? [])
    const blocks = [...question.stem, ...question.solutionSteps.flatMap((step) => step.content), ...(question.completionContent ?? [])]
    for (const block of blocks) {
      if (block.type === 'image' && !assetIds.has(block.assetId)) {
        throw new Error(`unknown practice image ${block.assetId}: ${question.questionId}`)
      }
    }
    if (question.referenceTable?.some((id) => !assetIds.has(id))) {
      throw new Error(`unknown practice reference table asset: ${question.questionId}`)
    }

    for (const step of question.solutionSteps) {
      for (const dependency of step.dependsOn) {
        if (!stepIds.has(dependency)) throw new Error(`unknown step dependency ${dependency}: ${question.questionId}/${step.id}`)
      }
      for (const blankId of step.blankIds) {
        if (!blankIds.has(blankId)) throw new Error(`unknown blank reference ${blankId}: ${question.questionId}/${step.id}`)
      }
    }

    for (const blank of question.blanks) {
      if (!stepIds.has(blank.stepId)) throw new Error(`unknown stepId ${blank.stepId}: ${question.questionId}/${blank.id}`)
      const optionIds = new Set(blank.options.map((option) => option.id))
      for (const correctId of blank.correctOptionIds) {
        if (!optionIds.has(correctId)) throw new Error(`unknown correct option ${correctId}: ${question.questionId}/${blank.id}`)
      }
    }
  }
}

function loadPracticeUnits(): LoadedPracticeUnit[] {
  return catalogFiles(dataRoot).map((catalogPath) => {
    const dataDir = dirname(catalogPath)
    const catalog = PracticeCatalogSchema.parse(JSON.parse(readFileSync(catalogPath, 'utf8')))
    const bundleDir = join(dataDir, 'questions-bundle')
    let questions: PracticeQuestion[]

    if (existsSync(bundleDir)) {
      const parts = readdirSync(bundleDir, { withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name.endsWith('.b64'))
        .map((entry) => join(bundleDir, entry.name))
        .sort()

      if (!parts.length) throw new Error(`empty practice question bundle beside ${catalogPath}`)
      const encoded = parts.map((path) => readFileSync(path, 'utf8').trim()).join('')
      const decoded = gunzipSync(Buffer.from(encoded, 'base64')).toString('utf8')
      questions = PracticeQuestionSetSchema.parse(JSON.parse(decoded)).questions
    } else {
      const questionsDir = join(dataDir, 'questions')
      const questionFiles = existsSync(questionsDir)
        ? readdirSync(questionsDir, { withFileTypes: true })
            .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
            .map((entry) => join(questionsDir, entry.name))
            .sort()
        : [join(dataDir, 'questions.json')].filter((path) => existsSync(path))

      if (!questionFiles.length) throw new Error(`missing practice questions beside ${catalogPath}`)
      questions = questionFiles.flatMap((path) =>
        PracticeQuestionSetSchema.parse(JSON.parse(readFileSync(path, 'utf8'))).questions,
      )
    }

    const delivered = questions.map(deliverGeometryMeasurementPractice).map(addGeometryCalculations).map(reviseHeightPractice).map(refineGeometryPractice)
    validateHierarchy(catalog, delivered)
    return { catalog, questions: delivered, dataDir }
  })
}

// Kept separate from the existing 36-question bank so a trial import cannot
// overwrite production history. Both are served through the SAME practice API.
const zipPracticeUnit:LoadedPracticeUnit={
  catalog:zipPracticeCatalog,
  questions:zipPracticeQuestions,
  dataDir:join(dataRoot,'_zip-practice-review-source'),
}
validateHierarchy(zipPracticeUnit.catalog,zipPracticeUnit.questions)
export const loadedPracticeUnits = [...loadPracticeUnits(),zipPracticeUnit]

const practiceQuestionAliases = new Map<string, string>()
const publishedIds = new Set(loadedPracticeUnits.flatMap((unit) =>
  unit.questions.filter(({ status }) => status === 'published').map(({ questionId }) => questionId)))
for (const { questions } of loadedPracticeUnits) {
  for (const question of questions) {
    if (question.status !== 'published') continue
    for (const { questionId } of question.previousVersions ?? []) {
      if (questionId === question.questionId) continue
      const existing = practiceQuestionAliases.get(questionId)
      if (publishedIds.has(questionId) || (existing && existing !== question.questionId)) {
        throw new Error(`Conflicting practice question alias: ${questionId}`)
      }
      practiceQuestionAliases.set(questionId, question.questionId)
    }
  }
}

export function canonicalPracticeQuestionId(questionId: string) {
  return practiceQuestionAliases.get(questionId) ?? questionId
}

export function findPracticeQuestion(questionId: string) {
  const canonicalId = canonicalPracticeQuestionId(questionId)
  for (const unit of loadedPracticeUnits) {
    const question = unit.questions.find((candidate) => candidate.questionId === canonicalId && candidate.status === 'published')
    if (question) return { unit, question }
  }
  return undefined
}

export function practiceDataRoot() {
  return dataRoot
}
