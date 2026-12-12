import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { createReadStream, existsSync } from 'node:fs'
import { extname, join, normalize } from 'node:path'
import { isTextbookAnswerCorrect } from '../../src/domain/textbook'
import { findLoadedTextbook, loadedTextbookUnits, textbookContractReports, textbookImportDiagnostics } from './textbookData'
import { isNumbersZipUnit } from './numbersZip'
import { publicTextbookUnit } from './publicTextbook'
import { textbookInteractionContract } from './textbookContract'
import { canonicalPracticeQuestionId, findPracticeQuestion, loadedPracticeUnits } from './practiceData'
import { publicPracticeCompletion, publicPracticeQuestion, publicPracticeSummary } from './publicPractice'
import { loadedPracticeSourceItems } from './practiceSourceData'

const practiceKnowledgeTitles = new Map<string, string>()
function buildPracticeKnowledge(unit: (typeof loadedTextbookUnits)[number]['unit']) {
  return {
    unitId: unit.unitId,
    sections: unit.sections.map(({ id, title, knowledgeGroups }) => ({
      id,
      title,
      groups: (knowledgeGroups ?? []).map((group) => ({
        ...group,
        practiceQuestionIds: [...new Set(group.practiceQuestionIds.map(canonicalPracticeQuestionId))],
      })),
    })),
  }
}
const practiceKnowledgeByUnit = new Map<string, ReturnType<typeof buildPracticeKnowledge>>()
for (const { unit } of loadedTextbookUnits) {
  if (!unit.sections.some(({ knowledgeGroups }) => knowledgeGroups?.length)) continue
  const knowledge = buildPracticeKnowledge(unit)
  const groups = knowledge.sections.flatMap((section) => section.groups)
  const practice = loadedPracticeUnits.find(({ catalog }) =>
    unit.unitId === `math-1a-${catalog.majorUnit.id}`)
  if (!practice) throw new Error(`No practice catalog for ${unit.unitId}`)
  practiceKnowledgeByUnit.set(practice.catalog.majorUnit.id, knowledge)
  const remaining = new Set(practice.questions
    .filter((question) => question.status === 'published').map((question) => question.questionId))
  for (const group of groups) {
    for (const id of group.practiceQuestionIds) {
      if (!remaining.delete(id) || practiceKnowledgeTitles.has(id)) {
        throw new Error(`Invalid practice knowledge group reference: ${unit.unitId}/${group.id}/${id}`)
      }
      practiceKnowledgeTitles.set(id, group.title)
    }
  }
  if (remaining.size) throw new Error(`Ungrouped practice questions: ${unit.unitId}`)
}

// Hide only duplicated Chapter 1 physics source versions; keep older
// Chapter 2–5 material visible until an actual revised source is supplied.
function isArchivedPhysicsChapter1(unit:{subject:string;unitId:string}) {
  return unit.subject==='physics'
    && !unit.unitId.endsWith('-revised')
    && (unit.unitId==='physics-a-displacement-velocity'
      || /^physics-1[b-g]-/.test(unit.unitId))
}

const port = Number(process.env.PORT ?? 8787)
const host = process.env.HOST ?? '0.0.0.0'
const allowedOrigins = (process.env.FRONTEND_ORIGIN?.trim() || '*')
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean)

function headerValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

function requestOrigin(request: IncomingMessage) {
  const forwardedProto = headerValue(request.headers['x-forwarded-proto'])?.split(',')[0]?.trim()
  const forwardedHost = headerValue(request.headers['x-forwarded-host'])?.split(',')[0]?.trim()
  const protocol = forwardedProto || 'http'
  const host = forwardedHost || request.headers.host || `localhost:${port}`
  return `${protocol}://${host}`
}

function corsOrigin(request: IncomingMessage) {
  if (allowedOrigins.includes('*')) return '*'
  const origin = request.headers.origin?.replace(/\/$/, '')
  if (origin && allowedOrigins.includes(origin)) return origin
  return allowedOrigins[0] ?? '*'
}

function headers(request: IncomingMessage) {
  return {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': corsOrigin(request),
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Cache-Control': 'no-store',
    Vary: 'Origin',
  }
}

function sendJson(request: IncomingMessage, response: ServerResponse, status: number, value: unknown) {
  response.writeHead(status, headers(request))
  response.end(JSON.stringify(value))
}

function assetContentType(fileName: string) {
  switch (extname(fileName).toLowerCase()) {
    case '.svg': return 'image/svg+xml; charset=utf-8'
    case '.jpg':
    case '.jpeg': return 'image/jpeg'
    case '.webp': return 'image/webp'
    default: return 'image/png'
  }
}

function assetHeaders(request: IncomingMessage, fileName: string) {
  return {
    'Content-Type': assetContentType(fileName),
    'Access-Control-Allow-Origin': corsOrigin(request),
    'Cache-Control': 'public, max-age=31536000, immutable',
    Vary: 'Origin',
  }
}

function sendAsset(request: IncomingMessage, response: ServerResponse, filePath: string, fileName: string) {
  response.writeHead(200, assetHeaders(request, fileName))
  createReadStream(filePath).pipe(response)
}

function sendAssetBuffer(request: IncomingMessage, response: ServerResponse, data: Buffer, fileName: string) {
  response.writeHead(200, assetHeaders(request, fileName))
  response.end(data)
}

async function readJsonBody(request: IncomingMessage) {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    size += buffer.length
    if (size > 16_384) throw new Error('request body too large')
    chunks.push(buffer)
  }
  const text = Buffer.concat(chunks).toString('utf8')
  return text ? JSON.parse(text) as unknown : {}
}

const server = createServer(async (request, response) => {
  if (!request.url) return sendJson(request, response, 400, { error: 'missing URL' })

  if (request.method === 'OPTIONS') {
    response.writeHead(204, headers(request))
    return response.end()
  }

  const url = new URL(request.url, `http://${request.headers.host ?? 'localhost'}`)
  const apiOrigin = requestOrigin(request)

  if (request.method === 'GET' && url.pathname === '/health') {
    return sendJson(request, response, 200, {
      ok: true,
      publishedTextbooks: loadedTextbookUnits.filter(({ unit }) => unit.status === 'published').length,
      mathTextbooks: loadedTextbookUnits
        .filter(({ unit }) => unit.status === 'published' && unit.subject === 'math-1a')
        .map(({ unit }) => ({
          unitId: unit.unitId,
          title: unit.title,
          sections: unit.sections.length,
          items: unit.sections.reduce((total, section) => total + section.items.length, 0),
          figures: unit.sections.reduce((total, section) => total + section.figures.length, 0),
        })),
      textbookImportWarnings: textbookImportDiagnostics,
      textbookContract: textbookContractReports.map((report) => ({
        unitId: report.unitId,
        sections: report.sections,
        items: report.items,
        blanks: report.blanks,
        figures: report.figures,
        warnings: report.warnings,
      })),
      publishedPracticeQuestions: loadedPracticeUnits.reduce(
        (total, unit) => total + unit.questions.filter((question) => question.status === 'published').length,
        0,
      ),
      practiceSourceItems: loadedPracticeSourceItems.length,
      practiceUnits: loadedPracticeUnits.map((unit) => ({
        subject: unit.catalog.subject,
        course: unit.catalog.course,
        majorUnit: unit.catalog.majorUnit.id,
        subcategories: unit.catalog.subcategories.length,
        questions: unit.questions.filter((question) => question.status === 'published').length,
      })),
    })
  }

  if (request.method === 'GET' && url.pathname === '/api/textbooks') {
    // Old frontends still see the original catalog while either deployment is rolling out.
    const includeNumbersZip = url.searchParams.get('include') === 'numbers-expressions-zip'
    return sendJson(
      request,
      response,
      200,
      loadedTextbookUnits
        .filter(({unit})=>!isArchivedPhysicsChapter1(unit))
        .filter(({ unit }) => includeNumbersZip || !isNumbersZipUnit(unit.unitId))
        .filter(({ unit }) => unit.status === 'published' || (
          unit.status === 'review' && [
            'math-propositions-reading','math-quantifiers-all-exists','math-propositions-proof',
          ].includes(unit.unitId)
        ))
        .map(({ unit, answerBook }) => publicTextbookUnit(unit, answerBook, apiOrigin)),
    )
  }

  if (request.method === 'GET' && url.pathname === '/api/practice/catalog') {
    const subject = url.searchParams.get('subject')
    const course = url.searchParams.get('course')
    const majorUnit = url.searchParams.get('majorUnit')

    const catalogs = loadedPracticeUnits
      // Archived legacy 36-question version remains on disk (and old deep
      // links remain valid), but is hidden from all student-facing catalogs.
      .filter((unit) => unit.catalog.majorUnit.id !== 'sets-and-logic')
      .filter((unit) => !subject || unit.catalog.subject === subject)
      .filter((unit) => !course || unit.catalog.course === course)
      .filter((unit) => !majorUnit || unit.catalog.majorUnit.id === majorUnit)
      .map((unit) => {
        const published = unit.questions.filter((question) => question.status === 'published')
        const knowledge = practiceKnowledgeByUnit.get(unit.catalog.majorUnit.id)
        return {
          ...unit.catalog,
          ...(knowledge && { knowledge }),
          subcategories: unit.catalog.subcategories.map((subcategory) => ({
            ...subcategory,
            questionCount: published.filter((question) => question.subcategory === subcategory.id).length,
            problemTypes: subcategory.problemTypes.map((problemType) => ({
              ...problemType,
              questionCount: published.filter(
                (question) => question.subcategory === subcategory.id && question.problemType === problemType.id,
              ).length,
            })),
          })),
        }
      })

    return sendJson(request, response, 200, catalogs)
  }

  if (request.method === 'GET' && url.pathname === '/api/practice/questions') {
    const subject = url.searchParams.get('subject')
    const course = url.searchParams.get('course')
    const majorUnit = url.searchParams.get('majorUnit')
    const subcategory = url.searchParams.get('subcategory')
    const problemType = url.searchParams.get('problemType')

    const questions = loadedPracticeUnits
      .filter((unit) => unit.catalog.majorUnit.id !== 'sets-and-logic')
      .flatMap((unit) => unit.questions)
      .filter((question) => question.status === 'published')
      .filter((question) => !subject || question.subject === subject)
      .filter((question) => !course || question.course === course)
      .filter((question) => !majorUnit || question.majorUnit === majorUnit)
      .filter((question) => !subcategory || question.subcategory === subcategory)
      .filter((question) => !problemType || question.problemType === problemType)
      .map(publicPracticeSummary)

    return sendJson(request, response, 200, questions)
  }

  const practiceQuestionMatch = url.pathname.match(/^\/api\/practice\/questions\/([^/]+)$/)
  if (request.method === 'GET' && practiceQuestionMatch) {
    const loaded = findPracticeQuestion(decodeURIComponent(practiceQuestionMatch[1]))
    if (!loaded) return sendJson(request, response, 404, { error: 'practice question not found' })
    const question = publicPracticeQuestion(loaded.question, apiOrigin)
    const knowledgeGroupTitle = practiceKnowledgeTitles.get(loaded.question.questionId)
    return sendJson(request, response, 200, knowledgeGroupTitle ? { ...question, knowledgeGroupTitle } : question)
  }

  const practiceAssetMatch = url.pathname.match(/^\/api\/practice\/questions\/([^/]+)\/assets\/([^/]+)$/)
  if (request.method === 'GET' && practiceAssetMatch) {
    const loaded = findPracticeQuestion(decodeURIComponent(practiceAssetMatch[1]))
    const fileName = decodeURIComponent(practiceAssetMatch[2])
    if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(fileName)) {
      return sendJson(request, response, 400, { error: 'invalid asset name' })
    }
    if (!loaded?.question.assets?.some((asset) => asset.src === `assets/${fileName}`)) {
      return sendJson(request, response, 404, { error: 'practice asset not found' })
    }
    const assetPath = join(loaded.unit.dataDir, 'assets', fileName)
    if (!existsSync(assetPath)) return sendJson(request, response, 404, { error: 'practice asset not found' })
    return sendAsset(request, response, assetPath, fileName)
  }

  const practiceAnswerMatch = url.pathname.match(/^\/api\/practice\/questions\/([^/]+)\/blanks\/([^/]+)\/answer$/)
  if (request.method === 'POST' && practiceAnswerMatch) {
    const loaded = findPracticeQuestion(decodeURIComponent(practiceAnswerMatch[1]))
    if (!loaded) return sendJson(request, response, 404, { error: 'practice question not found' })

    const blankId = decodeURIComponent(practiceAnswerMatch[2])
    const blank = loaded.question.blanks.find((candidate) => candidate.id === blankId)
    if (!blank) return sendJson(request, response, 404, { error: 'practice blank not found' })

    try {
      const body = await readJsonBody(request)
      const rawOptionIds = typeof body === 'object' && body !== null && 'optionIds' in body
        ? (body as { optionIds?: unknown }).optionIds
        : undefined
      const optionIds = Array.isArray(rawOptionIds) ? rawOptionIds.map(String) : []
      if (!optionIds.length) return sendJson(request, response, 400, { error: 'optionIds is required' })

      const selected = [...new Set(optionIds)].sort()
      const correctIds = [...blank.correctOptionIds].sort()
      const correct = selected.length === correctIds.length && selected.every((value, index) => value === correctIds[index])
      const selectedWrongReason = blank.options.find((option) => selected.includes(option.id))?.wrongReason
      const validIds = new Set(blank.options.map((option) => option.id))
      if (selected.some((id) => !validIds.has(id))) {
        return sendJson(request, response, 400, { error: 'unknown practice option' })
      }
      // New chapter revisions opt into reversible attempts. No key, final
      // explanation, or completion artifact is returned for a wrong choice.
      if (!correct && loaded.question.interaction.retryUntilCorrect) {
        return sendJson(request, response, 200, {
          correct: false,
          resolved: false,
          selectedOptionIds: selected,
          ...(selectedWrongReason ? { wrongReason: selectedWrongReason } : {}),
        })
      }
      // Existing unflagged questions retain their previous one-attempt flow.
      const orderedBlankIds = loaded.question.solutionSteps.flatMap((step) => step.blankIds)
      const isFinalBlank = orderedBlankIds[orderedBlankIds.length - 1] === blank.id
      return sendJson(request, response, 200, {
        correct,
        resolved: true,
        selectedOptionIds: selected,
        correctOptionIds: blank.correctOptionIds,
        explanation: blank.explanation,
        ...(!correct && selectedWrongReason ? { wrongReason: selectedWrongReason } : {}),
        ...(isFinalBlank && loaded.question.fullExplanation
          ? { fullExplanation: loaded.question.fullExplanation }
          : {}),
        ...(isFinalBlank ? publicPracticeCompletion(loaded.question, apiOrigin) : {}),
      })
    } catch (error) {
      return sendJson(request, response, 400, { error: error instanceof Error ? error.message : 'invalid request body' })
    }
  }

  if (request.method === 'GET' && url.pathname === '/api/textbooks/export') {
    const subject = url.searchParams.get('subject')
    const units = loadedTextbookUnits
      .filter(({unit})=>!isArchivedPhysicsChapter1(unit))
      .filter(({ unit }) => unit.status === 'published')
      .filter(({ unit }) => !subject || unit.subject === subject)
      .map(({ unit, answerBook }) => publicTextbookUnit(unit, answerBook, apiOrigin))

    return sendJson(request, response, 200, {
      schemaVersion: '1.0',
      interactionContract: textbookInteractionContract,
      units,
    })
  }

  const unitMatch = url.pathname.match(/^\/api\/textbooks\/([^/]+)$/)
  if (request.method === 'GET' && unitMatch) {
    const loaded = findLoadedTextbook(decodeURIComponent(unitMatch[1]))
    if (!loaded) return sendJson(request, response, 404, { error: 'textbook unit not found' })
    return sendJson(request, response, 200, publicTextbookUnit(loaded.unit, loaded.answerBook, apiOrigin))
  }

  const assetMatch = url.pathname.match(/^\/api\/textbooks\/([^/]+)\/assets\/([^/]+)$/)
  if (request.method === 'GET' && assetMatch) {
    const unitId = decodeURIComponent(assetMatch[1])
    const fileName = decodeURIComponent(assetMatch[2])
    const loaded = findLoadedTextbook(unitId)
    if (!loaded) return sendJson(request, response, 404, { error: 'textbook unit not found' })
    const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '')
    if (safeName !== fileName || safeName === '.' || safeName === '..') {
      return sendJson(request, response, 400, { error: 'invalid asset name' })
    }

    const importedAsset = loaded.assetMap?.get(safeName)
    if (importedAsset) return sendAssetBuffer(request, response, importedAsset, safeName)

    if (!loaded.dataDir) return sendJson(request, response, 404, { error: 'textbook asset not found' })
    const assetPath = normalize(join(loaded.dataDir, 'assets', safeName))
    if (!existsSync(assetPath)) return sendJson(request, response, 404, { error: 'asset not found' })
    return sendAsset(request, response, assetPath, safeName)
  }

  const answerMatch = url.pathname.match(/^\/api\/textbooks\/([^/]+)\/items\/([^/]+)\/answer$/)
  if (request.method === 'POST' && answerMatch) {
    const unitId = decodeURIComponent(answerMatch[1])
    const itemId = decodeURIComponent(answerMatch[2])
    const loaded = findLoadedTextbook(unitId)
    if (!loaded) return sendJson(request, response, 404, { error: 'textbook unit not found' })

    const item = loaded.unit.sections.flatMap((section) => section.items).find((candidate) => candidate.id === itemId)
    if (!item) return sendJson(request, response, 404, { error: 'textbook item not found' })
    const answer = loaded.answerBook.answers[itemId]
    if (!answer) return sendJson(request, response, 500, { error: 'textbook answer key missing' })

    try {
      const body = await readJsonBody(request)
      const value = typeof body === 'object' && body !== null && 'value' in body ? String(body.value) : ''
      if (!value.trim()) return sendJson(request, response, 400, { error: 'answer value is required' })

      const correct = isTextbookAnswerCorrect(answer, value)
      const wrongReason = !correct && answer.wrongReasons?.[value]
      // Construction slots retain their authored retry behavior. Other
      // textbook blanks still resolve on the first attempt.
      const resolved = correct || !item.retryOnWrong
      return sendJson(request, response, 200, {
        correct,
        resolved,
        ...(!correct && resolved ? { correctAnswer: answer.answer } : {}),
        ...(wrongReason ? { wrongReason } : {}),
      })
    } catch (error) {
      return sendJson(request, response, 400, { error: error instanceof Error ? error.message : 'invalid request body' })
    }
  }

  return sendJson(request, response, 404, { error: 'not found' })
})

server.listen(port, host, () => {
  console.log(`kyotsu-step-api listening on ${host}:${port}`)
})
