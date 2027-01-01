import type { PublicPracticeQuestion } from '../domain/practice'

// Each row uses one-based positions in the original step sequence. A new
// segment is shown only after the preceding choices have been submitted.
export type GeometryRow = { start: number; end: number; terms: string[]; number?: number; source?: number; origins?: number[] }
const chains: Record<string, [number, number][]> = {
  '243-main': [[2,3]], '244-main': [[3,4],[12,13]],
  'example-35-main': [[3,4],[7,8]],
  '245-3': [[4,5]], '245-5': [[4,5]], '247-main': [[9,10],[12,13]],
  '248-1': [[6,7]], '248-2': [[4,5],[6,7]],
  '249-1': [[2,4],[7,9]], '249-2': [[2,4],[7,9]], '249-3': [[2,3],[7,9]],
  '249-4': [[1,3],[6,8]], '249-5': [[1,3],[6,8]], '249-6': [[1,3],[7,9]],
  '251-main': [[2,3]], '265-1': [[4,5],[11,12]], '265-2': [[4,5],[6,7],[8,11]],
  '270-1': [[2,3]], '270-2': [[1,2]], '270-3': [[1,2]],
  '271-1': [[2,3]], '271-3': [[1,2]], '272-1': [[1,3]], '272-2': [[1,2],[3,4]],
  '274-1': [[1,3]], '274-2': [[1,3],[5,6]], '279-main': [[1,2]], '284-1': [[3,4]],
  '293-1': [[5,6]], '293-2': [[6,7]],
  '302-1': [[7,8],[10,11]], '302-2': [[6,7],[10,11]],
  '305-1': [[5,6]], '305-2': [[5,6]], '306-1': [[5,6]], '308-1': [[1,2]],
  '310-main': [[1,2],[6,7],[18,19]], 'exercise-28-1': [[5,6],[15,16]],
  'exercise-34-1': [[11,12]],
  '241-1': [[3,6],[9,12]], '241-2': [[6,8],[10,12]], '241-3': [[2,3],[4,5]],
  '240-1': [[1,2]], '240-2': [[1,2]], '240-3': [[1,2]],
  'example-36-main': [[14,15]],
  '259-main': [[2,3],[6,7]], '260-1': [[1,2]], '260-3': [[6,7]], '262-1': [[1,2]],
}
for (const id of ['195-2','200-1','200-3','201-1','203-1','203-2','209-1','209-2']) {
  chains['geo-' + id] = [[1,2]]
}

// Restore fraction bars and division signs lost in the flattened source.
// Terms never contain answer keys. @n is replaced by the graded choice.
const layout: Record<string, Record<number, string[]>> = {
  '240-1': {1:['@1<0.37<@2']}, '240-2': {1:['@1<0.73<@2']}, '240-3': {1:['@1<0.75<@2']},
  '241-1': {
    3: ['BC=@3','\\simeq 10\\times @4','=@5','\\simeq @6\\,\\mathrm m'],
    9: ['AC=@9','\\simeq 10\\times @10','=@11','\\simeq @12\\,\\mathrm m'],
  },
  '241-2': {6:['BC=@6','\\simeq 5\\times @7','=@8'],10:['BD=@10','\\simeq 7.1405+1.6=@11','\\simeq @12\\,\\mathrm m']},
  '241-3': {2:['\\sin\\theta=@2','=@3'],4:['@4<0.1<@5']},
  '244-main': {12:['(\\sqrt3-1)\\times(@12)','=@13']},
  '245-4': {2:['CD=AC\\sin\\theta','=(@2)\\sin\\theta']},
  '245-3': {4:['AD=@4','=(k\\cos\\theta)\\cos\\theta','=@5']},
  '245-5': {4:['BD=BC\\sin\\theta=(@4)\\sin\\theta','=@5']},
  'example-36-main': {14:['\\sin18^\\circ=\\dfrac{@14}{@15}']},
  '249-5': {5:['\\sin\\theta=\\dfrac{@5}{7}']},
  '250-3': {3:['\\tan50^\\circ=\\dfrac{1}{@3}']},
  '259-main': {2:['\\cos^2\\theta=@2','=1-\\left(\\dfrac13\\right)^2=@3'],5:['\\cos\\theta=@5'],6:['\\tan\\theta=@6','=@7']},
  '260-1': {1:['\\cos^2\\theta=@1','=@2'],4:['|\\cos\\theta|=@4'],5:['|\\tan\\theta|=@5']},
  '260-2': {1:['\\sin^2\\theta=@1'],2:['\\sin\\theta=@2'],3:['\\tan\\theta=@3']},
  '260-3': {2:['\\dfrac{1}{\\cos^2\\theta}=@2'],3:['\\cos^2\\theta=@3'],5:['\\cos\\theta=@5'],6:['\\sin\\theta=@6','=@7']},
  '262-1': {1:['\\text{傾き}=@1','=@2']},
  '265-1': {11:['\\text{与式}=@11','=@12']},
  '265-2': {8:['\\tan110^\\circ=\\dfrac{@8}{@9}','=@10','=@11'],13:['\\text{与式}=\\dfrac{@13}{\\sin^220^\\circ}']},
  '270-2': {1:['\\sin A=@1','=\\dfrac{1}{\\sqrt2}\\cdot\\dfrac{\\sqrt2}{2}=@2']},
  '270-3': {1:['\\sin B=@1','=\\sqrt2\\cdot\\dfrac12=@2']},
  '274-1': {1:['\\cos A=\\dfrac{@1}{2bc}','=\\dfrac{@2}{@3}']},
  '274-2': {1:['\\cos B=\\dfrac{@1}{2ac}','=\\dfrac{@2}{@3}']},
  'exercise-34-1': {11:['\\cos\\angle BAP=@11','=@12']},
}
for (const id of Object.keys(chains)) {
  if (id.startsWith('geo-')) layout[id] = {1: ['@1','=@2']}
}

export function exerciseKey(id: string) {
  return id.replace(/^math-geo-practice-/, 'geo-').replace(/^math-trig-practice-/, '').replace(/^(geo-)?practice-/, '$1')
}

function template(key: string, n: number, source: string) {
  let value = source.replace(/\\square\s*/g, '□')
  if (/^(24[1-6]-)/.test(key)) {
    value = value.replace(/=□([A-Z]{2})$/, '=\\dfrac{□}{$1}')
      .replace(/=(PH|CH|x)□$/, '=\\dfrac{$1}{□}')
  }
  if (key.startsWith('249-') && value.startsWith('\\tan')) {
    value = value.replace(/}□$/, '}\\div □').replace('=□\\dfrac', '=□\\div\\dfrac')
  }
  return value.replace('□', '@' + n + ' ').trim()
}

function originalRows(q: PublicPracticeQuestion) {
  const key = exerciseKey(q.questionId)
  const rows: GeometryRow[] = []
  let serial = 0
  const inputs = q.solutionSteps.map((step, i) => {
    const blank = q.blanks.find(b => b.id === step.blankIds[0])!
    return template(key, i + 1, blank.formulaTemplate ?? '')
  })
  for (let n = 1; n <= inputs.length;) {
    const end = chains[key]?.find(([first]) => first === n)?.[1] ?? n
    let terms = layout[key]?.[n]
    if (!terms) {
      terms = inputs.slice(n - 1, end).map((source, j) => {
        if (!j) return source
        const tail = source.slice(source.indexOf('='))
        // Some steps restate the previous result before the new blank.
        if (key.startsWith('265-') || (key.startsWith('249-') && n >= 6 && j === 2 && key !== '249-6')) {
          return source.slice(source.lastIndexOf('='))
        }
        return tail
      }).filter(Boolean)
    }
    rows.push({ start: n - 1, end: end - 1, terms, number: terms.length ? ++serial : undefined })
    n = end + 1
  }
  return rows
}

// Preserve continuous equations while revealing each substitution in order.
// Only the revised sequences use this layout. Older deliveries keep their plan.
function substitutionRows(q: PublicPracticeQuestion): GeometryRow[] | undefined {
  const raw = String.raw
  const rows: GeometryRow[] = []
  let index = 0
  function row(...parts: string[]) {
    const start = index
    const terms = parts.map(part => part.replace(/□/g, () => '@' + (++index)))
    if (!terms.length) index++
    rows.push({ start, end: index - 1, terms })
  }
  if (q.blanks[0]?.id === 'triangle-input-1') {
    // Each square is graded once. #n mirrors that input in the product
    // within this row. A new substitution on another row has its own ID.
    switch (exerciseKey(q.questionId)) {
      case 'example-41-main':
        row(raw`\cos B=\dfrac{□^2+□^2-□^2}{2\cdot #1\cdot #2}`, raw`=\dfrac{9+7-4}{6\sqrt7}=□`)
        row(raw`BM=\dfrac{BC}{2}=□`)
        row(raw`AM^2=□^2+\Bigl(□\Bigr)^2`, raw`-2\cdot #6\cdot #7\cdot □`, raw`=9+\dfrac74-6=□`)
        row('AM=□', '=□')
        break
      case '287-am':
        row('c^2+a^2-b^2=□^2+□^2-□^2', '=□')
        row(raw`\cos B=\dfrac{□}{2\cdot □\cdot □}`, '=□')
        row(raw`BM=\dfrac{BC}{2}=\dfrac{□}{2}`, '=□')
        row('AM^2=□^2+□^2', raw`-2\cdot #11\cdot #12\cdot □`, '=49+9-□', '=□')
        row(raw`AM=\sqrt{28}=□`)
        break
      case '287-ad':
        row(raw`BD=□\cdot\dfrac{□}{#2+□}`, '=□')
        row('AD^2=□^2+□^2', raw`-2\cdot #5\cdot #6\cdot □`, '=49+4-□', '=□')
        row('AD=□')
        break
    }
    return index === q.blanks.length ? rows.map((r, i) => ({...r, number:i+1})) : undefined
  }
  if (q.questionId === 'math-trig-practice-example-35-main' && q.blanks[3]?.id === 'tower-near-x') {
    row()
    row()
    row(raw`\tan45^\circ=\dfrac{PH}{□}`, raw`=\dfrac{□}{BH}`, '=□')
    row('BH=□')
    row('AH=□')
    row(raw`\tan30^\circ=\dfrac{PH}{□}`, raw`=\dfrac{□}{□}`, '=□')
    row('x=□')
    row('□=10+x')
    row(raw`\sqrt{3}x-□=10`)
    row('□=10')
    row('x=□')
    row(raw`x=\dfrac{10}{\sqrt{3}-1}\times\dfrac{□}{□}`, raw`=\dfrac{□}{□}`,
      raw`=\dfrac{10(\sqrt{3}+1)}{□}`, '=□')
  } else if (q.questionId === 'math-trig-practice-practice-244-main' && q.blanks[2]?.id === 'tree-near-height') {
    row()
    row()
    row(raw`\tan60^\circ=\dfrac{□}{□}`, raw`=\dfrac{□}{BH}`, '=□')
    row('BH=□')
    row('AH=□')
    row('PH=□')
    row(raw`\tan45^\circ=□`)
    row('PH=□')
    row('x=□')
    row('□')
    row(raw`(□)x=4\sqrt{3}`)
    row('x=□')
    row(raw`(\sqrt{3}-1)(□)`, '=□')
    row(raw`4\sqrt{3}(\sqrt{3}+1)=□`)
    row('x=□', '=□')
  } else if (q.questionId === 'math-trig-practice-practice-277-main' && q.blanks[0]?.id === 'review-1') {
    // #n reuses the graded value, without a second choice or a prefilled answer.
    row('AC^2=□^2+□^2', raw`-2\cdot #1\cdot #2\cos □`, raw`=34-30\cdot □`, '=□')
    row('AC=□')
    row(raw`BD^2=#1^2+#2^2`, raw`-2\cdot #1\cdot #2\cos □`, raw`=34-30\cdot(□)`, '=□')
    row('BD=□')
  } else if (q.questionId === 'math-trig-practice-practice-280-2' && q.blanks[4]?.id === 'calc-3-before-91') {
    for (const blank of q.blanks.slice(0,4)) row(blank.formulaTemplate!)
    row(raw`b=\dfrac{□\pm\sqrt{(□)^2-4\cdot □\cdot(□)}}{2\cdot □}`,
      raw`=\dfrac{8\pm\sqrt{□}}{2}`, '=□')
    row('b=□')
  }
  return index && index === q.blanks.length ? rows : undefined
}

// These revised templates contain their own operators. Group continuations
// without carrying over the original positional offsets.
function continuationRows(q: PublicPracticeQuestion): GeometryRow[] {
  const rows: GeometryRow[] = []
  let number = 0
  for (const [i, blank] of q.blanks.entries()) {
    const term = template('', i + 1, blank.formulaTemplate ?? '')
    const prior = rows.at(-1)
    if (prior?.terms.length && /^(=|\\div|\\cdot)/.test(term)) {
      prior.terms.push(term)
      prior.end = i
    } else {
      rows.push({start:i, end:i, terms:term ? [term] : [], number:term ? ++number : undefined})
    }
  }
  return rows
}

// In worked exercises each row is authored once. A square consumes one
// input, a local #n only mirrors it. Road subquestions can therefore use
// the same layout after their steps have been sliced for display.
function workedRows(q: PublicPracticeQuestion): GeometryRow[] {
  const rows: GeometryRow[] = []
  let number = 0
  for (let start = 0; start < q.blanks.length;) {
    const formula = q.blanks[start].formulaTemplate
    let next = start
    const terms = formula ? formula.split('|').map(term => term
      .replace(/#(\d+)/g, (_, n) => '#' + (start + Number(n)))
      .replace(/□/g, () => '@' + (++next) + ' ').trim()) : []
    if (!formula) next++
    if (next <= start || next > q.blanks.length) throw new Error('Invalid geometry input count')
    rows.push({start, end:next-1, terms, number:formula ? ++number : undefined})
    start = next
  }
  return rows
}

// Calculation steps sit on either side of their source blank. Plan the
// original rows first so formula references and figure anchors never drift.
export function geometryRows(q: PublicPracticeQuestion): GeometryRow[] {
  if (q.solutionSteps[0]?.id.startsWith('worked-')) return workedRows(q)
  // New worked solutions provide the left side once. Only explicit
  // continuations join it, without applying the legacy per-index chains.
  if (q.solutionSteps[0]?.id === 'substitution-step-1') {
    if (q.blanks[0]?.id === 'triangle-input-1') return substitutionRows(q) ?? continuationRows(q)
    return continuationRows(q)
  }
  if ((q.questionId === 'math-trig-practice-practice-279-main' && q.blanks[1]?.id === 'calc-1-after-91') ||
      (q.questionId === 'math-trig-practice-practice-249-2' && q.blanks[0]?.id === 'trig-249-2-isolate-sin-square') ||
      (q.questionId === 'math-trig-practice-practice-259-main' && q.blanks[0]?.id === 'r07-p259-1-blank-2')) {
    return continuationRows(q)
  }
  // 272(1) now starts with substitution. Its surviving blanks keep their
  // original IDs, which still refer to the earlier symbolic step numbering.
  if (q.questionId === 'math-trig-practice-practice-272-1' && q.blanks[0]?.id === 'c4-272-1-equation' && q.blanks.length === 5) {
    const terms = q.blanks.map((b,i) => template('',i+1,b.formulaTemplate!))
    return [
      {start:0,end:3,terms:[terms[0].replace(/@1$/, ''), '@1', ...terms.slice(1,4)],number:1},
      {start:4,end:4,terms:terms.slice(4),number:2},
    ]
  }
  const substitutions = substitutionRows(q)
  if (substitutions) return substitutions
  if (!q.blanks.some(b => b.id.startsWith('calc-'))) return originalRows(q)
  const source = q.solutionSteps.filter(step => !step.blankIds[0].startsWith('calc-'))
  const base = originalRows({...q, solutionSteps:source})
  const key = exerciseKey(q.questionId)
  const original = source.map(s => q.blanks.findIndex(b => b.id === s.blankIds[0]))
  const rows: GeometryRow[] = []
  for (const row of base) {
    const start = q.blanks.findIndex(b => b.id.startsWith('calc-'+(row.start+1)+'-before-') || b.id === source[row.start].blankIds[0])
    // A removed prompt can leave a gap in the original numbering. Follow the
    // adjacent calculations so their saved answer IDs can stay unchanged.
    let end = original[row.end]
    while (/^calc-\d+-after-/.test(q.blanks[end+1]?.id ?? '')) end++
    let terms = row.terms
    if (key === '241-2' && row.start === 9) terms = ['BD=@10','=@11','\\simeq @12\\,\\mathrm m']
    if (key === '245-4' && row.start === 1) terms = ['=(@2)\\sin\\theta']
    if (key === '245-3' && row.start === 3) terms = ['AD=@4','=@5']
    if (key === '245-5' && row.start === 3) terms = ['=(@4)\\sin\\theta','=@5']
    if (['259-main','270-2','270-3'].includes(key) && row.end > row.start) terms = [terms[0],'=@'+(row.end+1)]
    if (/^249-[12345]$/.test(key) && row.start >= 5 && row.end > row.start) {
      const op = key === '249-3' ? '\\cdot ' : '\\div '
      const pos = row.start+2
      terms = [terms[0], (['249-2','249-5'].includes(key)?'=':op)+'@'+pos,'=@'+(pos+1)]
    }
    if (key === '249-6' && row.start === 6) terms = [terms[0],terms[1],'=@9']
    if (key === '308-1' && row.start === 0) terms = [terms[0],'=@2']
    if (key === '249-5' && row.start === 4) terms = ['=\\dfrac{@5}{7}']
    if (key.startsWith('249-') && row.start < 3 && row.end > row.start) terms = [...terms.slice(0,-1),'=@'+(row.end+1)]
    if (['260-1','260-2','260-3','259-main'].includes(key) && start < original[row.start]) terms = ['=@'+(row.start+1)]
    const pieces = new Map<number,string>()
    for (const term of terms) {
      const match = term.match(/@(\d+)/)
      if (match) pieces.set(original[Number(match[1])-1],term.replace(/@(\d+)/g,(_,n) => '@'+(original[Number(n)-1]+1)))
    }
    let group: GeometryRow | undefined
    for (let i = start; i <= end; i++) {
      const made = q.blanks[i].id.startsWith('calc-')
      const term = made ? template('', i+1, q.blanks[i].formulaTemplate!) : pieces.get(i)
      const join = group && term && group.terms.length && /^(=|\\simeq|\\approx|\\div|\\cdot)/.test(term)
      if (!group || (!join && (made || i === original[row.start]))) {
        group = {start:i,end:i,terms:[],source:i===start?row.start:undefined,origins:[]}
        rows.push(group)
      }
      group.end = i
      if (term) group.terms.push(term)
      if (!made) {
        group.number = row.number
        group.origins!.push(original.indexOf(i))
      }
    }
  }
  return rows
}
