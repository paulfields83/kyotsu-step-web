import type { PublicTextbookSection, PublicTextbookUnit } from './textbookPublic'
import type { TextbookReadingBlock, TextbookReadingPart } from './textbookSchema'

export const geometryMeasurementUnitId = 'math-1a-geometry-measurement'

const referenceTableTargets = new Map([
  ['trig-c02-table', 'gm-acute-q2-table-1'],
  ['trig-c03-table', 'gm-acute-q4-table-1'],
])

export function removeGeometryIntroductions(unit: PublicTextbookUnit): PublicTextbookUnit {
  if (unit.unitId !== geometryMeasurementUnitId) return unit
  return { ...unit, sections: unit.sections.map(removeSectionIntroductions) }
}

function removeSectionIntroductions(section: PublicTextbookSection): PublicTextbookSection {
  const topics = section.readingFlow.filter((block) => block.type === 'topic')
  const introTopicIds = new Set(section.knowledgeGroups?.flatMap(({ topicIds }) => {
    const orderedTopics = topics.filter((topic) => topicIds.includes(topic.id))
    const firstExercise = orderedTopics.findIndex((topic) => topic.role === 'application')
    return firstExercise < 1 ? [] : orderedTopics.slice(0, firstExercise).map((topic) => topic.id)
  }))
  if (!introTopicIds.size) return section

  const removedItems = new Set<string>()
  const retainedItems = new Set<string>()
  const referenceTables = new Map<string, TextbookReadingBlock>()
  let inIntroduction = false
  const retainedBlocks = section.readingFlow.filter((block) => {
    if (block.type === 'topic') inIntroduction = introTopicIds.has(block.id)
    const itemIds = inIntroduction ? removedItems : retainedItems
    if ('parts' in block) {
      for (const part of block.parts ?? []) {
        if (part.type === 'choice') itemIds.add(part.itemId)
        if (part.type === 'math') part.holeIds?.forEach((id) => itemIds.add(id))
      }
    }
    if (inIntroduction && block.type === 'reference-table') {
      const target = referenceTableTargets.get(block.id)
      if (target) referenceTables.set(target, block)
    }
    return !inIntroduction
  })

  return {
    ...section,
    readingFlow: retainedBlocks.flatMap((block) => {
      const reference = referenceTables.get(block.id)
      return reference ? [block, reference] : [block]
    }),
    items: section.items.filter(({ id }) => !removedItems.has(id) || retainedItems.has(id)),
    knowledgeGroups: section.knowledgeGroups?.map((group) => ({
      ...group,
      topicIds: group.topicIds.filter((id) => !introTopicIds.has(id)),
    })),
  }
}

const methodTitles: Record<string, string> = {
  'q01-01': '辺の比から三角比を求める',
  'q01-02': '角が右側にある図で三角比を求める',
  'q01-03': '直角が上にある図で三角比を求める',
  q02: '角度から三角比の表を読む',
  q03: '三角比の表から角を見積もる',
  q04: '斜面の長さから水平距離を求める',
  q05: '俯角から水平距離を求める',
  q06: '勾配から傾斜角を求める',
  q07: '余弦から正弦と正接を求める',
  q08: '正接から余弦と正弦を求める',
  q09: '余角の三角比に置き換える',
  s1e01: '二つの正接を共通の辺で結ぶ',
  's1e02-01': '元の直角三角形で辺を求める',
  's1e02-02': '小さい直角三角形の高さを求める',
  's1e02-03': '小さい直角三角形のもう一方の辺を求める',
  s1e03: '塔の高さと長さから傾きを読む',
  's1e04-01': '余弦から正弦を求める',
  's1e04-02': '正弦と余弦から正接を求める',
  's1e04-03': '基準角を替えて余弦を求める',
  's1e04-04': '基準角を替えて正接を求める',
  q10: '半円上の座標から三角比を求める',
  q11: '鈍角の三角比を補角で表す',
  q12: '正弦が同じになる場合を分ける',
  q13: '正接と角の範囲から符号を決める',
  q14: '上半円との交点から角を求める',
  q15: '正接を直線の傾きとして読む',
  q16: '直線の傾きから傾き角を求める',
  s2e01: '三角形の内角の和と補角を使う',
  s2e02: '鈍角の余弦から正弦と正接を求める',
  s2e03: '余弦の二乗から角を絞る',
  s2e04: '正弦と余弦の符号から角を絞る',
  s2e05: '二直線の傾きからなす角を求める',
  q17: '円周角から内接四角形の対角を考える',
  'q18-01': '正弦定理で外接円の半径を求める',
  'q18-02': '辺と外接円の半径から角を求める',
  'q19-01': '二角と一辺から残りの辺を求める',
  'q19-02': '正弦定理と角の範囲から対角を求める',
  q20: '二辺と挟角から余弦定理で辺を求める',
  q21: '三辺から余弦定理で角を求める',
  q22: '三辺から角の種類を判定する',
  q23: '最も大きい角で三角形を分類する',
  'q24-01': '一辺と二角から三角形を解く',
  'q24-02': '二辺と挟角から三角形を解く',
  rsh01: '余弦を辺で表して三角形の形を調べる',
  rsh02: '正弦を辺で表して三角形の形を調べる',
  's3e01-01': '垂線を使って鈍角の正弦を求める',
  's3e01-02': '辺と対角から外接円の半径を求める',
  's3e01-03': '外接円の直径から正弦を求める',
  's3e02-01': '三辺から余弦を求める',
  's3e02-02': '余弦定理で中線の長さを求める',
  s3e03: '三辺から内角と外接円の半径を求める',
  s3e04: '内角の和と正弦定理で三角形を解く',
  s3e05: '正弦の比を辺の比に直す',
  q25: '二辺と挟角から面積を求める',
  q26: '三辺から余弦と正弦を使って面積を求める',
  q27: '三角錐の高さと体積を求める',
  rhe01: 'ヘロンの公式で三辺から面積を求める',
  rin01: '面積と半周長から内接円の半径を求める',
  's4e01-01': '三辺と外接円の半径で面積を表す',
  's4e01-02': '外接円の半径と正弦で面積を表す',
  s4e02: '対角線とそのなす角で面積を表す',
  's4e03-01': '直方体の中の三角形で角を求める',
  's4e03-02': '直方体の中の三角形の面積を求める',
  's4e03-03': '底面を替えて平面までの距離を求める',
  s4e04: '測った二辺と挟角から距離を求める',
  ca01: '垂線を引いて15°の正接を求める',
  ca02: '平行線と余弦定理で対角線を求める',
  ca03: '二地点からの観測で建物の高さを求める',
  cb04: '共通の高さから底辺の比を求める',
  'cb05-01': '外接円の半径を使って三角形を解く',
  'cb05-02': '三角形の面積から内接円の半径を求める',
  'cb06-01': '内接四角形の対角線を求める',
  'cb06-02': '対角線と正弦から外接円の半径を求める',
  'cb06-03': '二つの三角形を足して四角形の面積を求める',
  'cb07-01': '二つの直角三角形から共通の辺を求める',
  'cb07-02': '二辺と挟角から三角錐の一つの面を測る',
  'cb07-03': '三辺から三角錐の別の面の面積を求める',
  'cb07-04': '三角錐の底面を替えて高さを求める',
}

function isSourceNote(block: TextbookReadingBlock): block is Extract<TextbookReadingBlock, { type: 'note' }> {
  return block.type === 'note' && block.text.startsWith('深進数学Ⅰ 教科書ガイド')
}

export function geometrySourceNotes(blocks: TextbookReadingBlock[]) {
  return blocks.filter(isSourceNote)
}

// These authored problems predate the stem/problem ID convention.
const originalProblemStatementIds = new Set([
  'gm-r07-q5-b1', 'gm-r07-q6-b1',
  'gm-r07-q10-b1', 'gm-r07-q10-b2', 'gm-r07-q10-b38',
  'gm-r07-q11-b1', 'gm-r07-q11-b2', 'gm-r07-q11-b44', 'gm-r07-q11-b56', 'gm-r07-q11-b74',
  'gm-r07-q12-b1', 'gm-r07-q13-b1',
  'gm-r07-q14-b1', 'gm-r07-q14-b3', 'gm-r07-q14-b20', 'gm-r07-q14-b31', 'gm-r07-q14-b38',
  'gm-r07-q15-b1', 'gm-r07-q15-b2', 'gm-r07-q15-b19',
  'gm-r07-q16-b1', 'gm-r07-q16-b3', 'gm-r07-q16-b15',
  'gm-r07-end1-b1', 'gm-r07-end1-b2', 'gm-r07-end1-b10',
  'gm-r07-end2-b1', 'gm-r07-end3-b1', 'gm-r07-end4-b1', 'gm-r07-end5-b1',
  'trig-l-trig-q17-01-r2-p2',
])

export function isGeometryProblemStatement(block: TextbookReadingBlock) {
  return (block.type === 'paragraph' || block.type === 'formula')
    && (/(?:-(?:stem|problem)(?:-\d+)?(?:-context-\d+)?|^trig-acute-table-[23]-expressions)$/u.test(block.id)
      || originalProblemStatementIds.has(block.id))
    && block.parts.every((part) => part.type !== 'choice' && (part.type !== 'math' || !part.holeIds?.length))
}

export function geometryProblemStatementRows(parts: TextbookReadingPart[]): TextbookReadingPart[][] {
  const rows: TextbookReadingPart[][] = []
  let row: TextbookReadingPart[] = []
  const endRow = () => {
    if (row.some((part) => part.type !== 'text' || part.text.trim())) rows.push(row)
    row = []
  }

  for (const part of parts) {
    if (part.type === 'text') {
      let start = 0
      // A number inside a cross-reference such as 問26(1) stays inline.
      for (const marker of part.text.matchAll(/(?:^|[\s、。])(?=[(（]\d+[)）])/gu)) {
        const index = marker.index + marker[0].length
        if (index > start) row.push({ ...part, text: part.text.slice(start, index) })
        endRow()
        start = index
      }
      if (start < part.text.length) row.push({ ...part, text: part.text.slice(start) })
      continue
    }
    if (part.type === 'math' && /^\(\d+\)\\;/u.test(part.latex)) endRow()
    row.push(part)
  }
  endRow()
  return rows
}

export function geometryProblemStatementNumber(topic: TextbookReadingBlock, hasNumberedRows: boolean) {
  if (topic.type !== 'topic') return ''
  const title = topic.text.replace(/^\d+(?:\.\d+)?\s+/u, '')
    .replace(/^章末問題([AB])(?=\s)/u, '章末問題 $1')
    .replace(/\s+(?:単問(?:・.*)?|証明)$/u, '')
  if (!title.includes('問')) return ''
  return hasNumberedRows ? title.replace(/\s+\(\d+\)$/u, '') : title
}

export function geometryReadingBlocks(blocks: TextbookReadingBlock[]) {
  const topic = blocks[0]
  if (topic?.type !== 'topic') return blocks
  const application = topic.role === 'application'
  const method = topic.id.replace(/^trig-l-trig-/u, '').replace(/-topic$/u, '')
  const methodTitle = methodTitles[method] ?? methodTitles[method.replace(/-\d+$/u, '')]
  const reading: TextbookReadingBlock[] = []
  let atStart = true

  for (const block of blocks) {
    if (isSourceNote(block)) continue
    if (block.type === 'paragraph' && /^trig-acute-(?:[23]-)?(?:sine|cosine|tangent)-prompt$/u.test(block.id)
      && geometryComparablePrompt(geometryInstructionText(block)) === '空欄に入る辺の比を選ぼう') continue
    if (application && block.type === 'topic') {
      reading.push({ id: block.id, type: 'heading', text: methodTitle ?? block.text })
      continue
    }
    if (application && atStart && block.type === 'heading' && /^問\s*\d+\s*(?:\(\d+\))?$/u.test(block.text)) continue
    if (block.type !== 'topic') atStart = false
    if (block.type === 'heading' && block.id === 'trig-acute-same-angle') {
      reading.push({ ...block, text: '同じ角と辺の比' })
    } else if (block.type === 'heading' && block.id === 'trig-acute-apply') {
      reading.push({ ...block, text: '元の図で三角比を求める' })
    } else {
      reading.push(block.type === 'formula' ? { ...block, parts: geometryWholeFormula(block.parts) } : block)
    }
  }
  return reading
}

export function geometryWholeFormula(parts: TextbookReadingPart[]): TextbookReadingPart[] {
  if (!parts.some((part) => part.type === 'choice') || !parts.every((part) => part.type === 'math' || part.type === 'choice')) return parts
  const holeIds = parts.flatMap((part) => part.type === 'choice' ? [part.itemId] : part.holeIds ?? [])
  const latex = parts.map((part) => part.type === 'choice' ? String.raw`\square` : part.latex).join(' ')
  return [{ type: 'math', latex, holeIds }]
}

export function geometryComparablePrompt(value: string) {
  return value.normalize('NFKC').replace(/\\(?:angle|dfrac|frac|left|right|text)/gu, (command) => command === '\\angle' ? '∠' : '')
    .replace(/[\s$\\{}「」。？?、,]/gu, '')
}

export function geometryInstructionText(block: TextbookReadingBlock | undefined) {
  if (block?.type !== 'paragraph' || block.parts.some((part) => part.type === 'choice' || (part.type === 'math' && part.holeIds?.length))) return ''
  return block.parts.map((part) => part.type === 'math' ? part.latex : part.type === 'choice' ? '' : part.text).join('')
}
