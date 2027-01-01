import { RatioTables } from './TrigReview'
import { lookupRanges, PracticeTrigTable } from './PracticeTrigTable'
import { Fragment, type ReactNode } from 'react'
import { InlineMath } from 'react-katex'
import { ContentRenderer } from '../components/question/ContentRenderer'
import { MathText } from '../components/learning/MathText'
import type { PracticeAnswerResult, PublicPracticeBlank, PublicPracticeQuestion } from '../domain/practice'
import { useI18n } from '../i18n/runtime'
import { exerciseKey, type GeometryRow } from './geometryRowsPlan'

type Block = PublicPracticeQuestion['stem'][number]
type Props = {
  question: PublicPracticeQuestion
  blanks: PublicPracticeBlank[]
  rows: GeometryRow[]
  answers: Record<string, PracticeAnswerResult>
  current: number
  busy: boolean
  expanded: boolean
  toggle: () => void
  label: (i: number) => string
  cell: (i: number) => ReactNode
  options: (start: number, count: number) => ReactNode
  optionId: (id: string) => string
  diagram: (assetId: string, caption?: string) => ReactNode
}

// Constructed figures stay at the step at which they become available.
export function initialFigure(q: PublicPracticeQuestion) {
  return q.stem.find(b => b.type === 'image') ??
    q.solutionSteps[0]?.content.find(b => b.type === 'image')
}

// First blank of each new calculation that uses the original figure again.
const revisit: Record<string, number[]> = {
  '241-1':[7], '241-2':[5,9], '241-3':[4], '245-1':[2], '245-4':[2], '245-3':[3], '245-5':[3],
  '246-main':[5], '247-main':[11], '248-1':[5], '255-complete':[12], '261-2':[3], '249-1':[5], '249-2':[5], '249-3':[5], '249-4':[4],
  '249-5':[4], '249-6':[5], '259-main':[4], '272-1':[4], '272-2':[6], '274-1':[6],
  '274-2':[8], '287-am':[4], '303-main':[4], '306-1':[5], '313-main':[5],
  'exercise-28-1':[10], 'exercise-30-main':[3], 'exercise-32-3':[3], 'exercise-34-1':[4,8],
  'geo-152-main':[4,7,9], 'geo-164-1':[2], 'geo-165-main':[2], 'geo-173-main':[2],
}

// The new sequences have different input counts from the legacy rows.
const workedRevisit: Record<string,number[]> = {
  '303-main':[4], '306-1':[6], '313-main':[6], 'exercise-30-main':[4],
  'exercise-32-3':[3], 'exercise-34-1':[4,8],
}

function normalize(value: string) {
  return value.replace(/\\theta/g,'θ').replace(/\\angle/g,'角').replace(/\\(sin|cos|tan)/g,'$1').replace(/\^2/g,'²').replace(/[\s{}$。]/g, '').replace(/\\[dt]?frac/g,'frac')
}

// Break only at top-level equalities, never inside fractions or radicals.
export function splitEquation(value: string) {
  const terms: string[] = []
  let start = 0, depth = 0
  for (let i = 0; i < value.length; i++) {
    if (value[i] === '{') depth++
    if (value[i] === '}') depth--
    if (value[i] === '=' && !depth && i > start && !value.includes('\\left')) {
      terms.push(value.slice(start,i))
      start = i
    }
  }
  return [...terms, value.slice(start)]
}

export function GeometryRows({ question: q, rows, current, blanks, answers, busy, expanded,
  toggle, label, cell, options, optionId, diagram }: Props) {
  const { text } = useI18n()
  const key = exerciseKey(q.questionId)
  const given = initialFigure(q)
  const worked = !!q.solutionSteps[0]?.id.startsWith('worked-')
  const triangleInputs = worked || blanks[0]?.id === 'triangle-input-1'
  const original = blanks.filter(b => !b.id.startsWith('calc-')).flatMap((blank,i) => blank.formulaTemplate ? [i] : [])
  function references(source: string) {
    return source.replace(/式\s*[(（](\d+)[)）]/g, (match, n) => {
      const i = original[Number(n)-1]
      const number = rows.find(row => row.origins ? row.origins.includes(i) : row.start <= i && row.end >= i)?.number
      return number ? '式 (' + number + ')' : match
    })
  }
  function content(block: Block) {
    if (block.type === 'image') return block === given ? null : diagram(block.assetId, block.caption)
    const b = block.type === 'text' ? {...block, text: references(block.text)} : block
    return <ContentRenderer blocks={[b]} assets={q.assets} mathInText />
  }
  function math(source: string, id: string) {
    if (key === '277-main') {
      // Show the side names until their lengths have been graded.
      source = source.replace(/#([12])/g, (_, n) =>
        label(Number(n)-1).replace(/^\$|\$$/g, '') || (n === '1' ? 'AB' : 'BC'))
    }
    const indices = Array.from(source.matchAll(/@(\d+)/g), match => Number(match[1])-1)
    const live = indices.includes(current)
    if (/^276-[123]$/.test(key)) {
      // Keep the comparison together and let the implication wrap on narrow screens.
      const comparison = source.match(/^(\d+|b\^2\+c\^2)@(\d+)\s+(\d+|a\^2)(.*)$/)
      if (comparison) {
        return <Fragment key={id}>
          <span className="gp-term">
            <InlineMath math={comparison[1]} />{cell(Number(comparison[2])-1)}
            <InlineMath math={comparison[3]} />
          </span>
          {comparison[4] && <span className="gp-term"><InlineMath math={comparison[4]} /></span>}
        </Fragment>
      }
    }
    // A trailing unit belongs outside the interactive cell.
    const single = key === 'exercise-28-1'
      ? source.match(/^(=?)@(\d+)\s*(\\,\\(?:mathrm|text)\{[^{}]+\})?$/)
      : source.match(/^(=?)@(\d+)$/)
    if (single) return <span key={id} className="gp-term">
      {single[1] && <InlineMath math="=" />}{cell(Number(single[2])-1)}
      {single[3] && <InlineMath math={single[3]} />}
    </span>
    // Mirrors show the same number and then the graded value, without
    // creating a second active control or another answer in progress.
    if (triangleInputs) source = source.replace(/#(\d+)/g, '@$1')
    const latex = source.replace(/@(\d+)/g, (_, n) => {
      const i = Number(n)-1
      const a = answers[blanks[i].id]
      if ((triangleInputs || key === '280-2' || key === '277-main') && !a?.resolved) {
        const mark = i < 9 ? '\\text{\\textcircled{' + n + '}}' : '\\text{(' + n + ')}'
        return i === current
          ? '\\colorbox{#245982}{\\textcolor{white}{' + mark + '}}'
          : '\\textcolor{#9eafbc}{\\boxed{' + mark + '}}'
      }
      const ink = a?.resolved && !a.correct ? '#ae312e' : i > current ? '#9eafbc' : '#245982'
      const value = a?.resolved ? label(i).replace(/^\$|\$$/g,'') : '\\vphantom{A}\\phantom{00}'
      return '\\textcolor{' + ink + '}{\\boxed{' + value + '}}'
    })
    const size = ((worked && indices.length >= 4) || (key === '280-2' && indices.length === 5)) ? '\\small ' : ''
    const body = <InlineMath math={size + '\\displaystyle ' + latex} />
    return live ? <button type="button" key={id} className="gp-term gp-active" disabled={busy}
      aria-expanded={expanded} aria-controls={expanded ? optionId(blanks[current].id) : undefined}
      aria-label={text('式の空欄を選ぶ ', '选择公式中的空格 ') + (current+1)} onClick={toggle}>{body}</button>
      : <span key={id} className="gp-term">{body}</span>
  }

  function renderRow(row: GeometryRow) {
    const { start, end, number, terms } = row
    if (start > current) return null
    const last = Math.min(current, end)
    const stepIds = Array.from({length:last-start+1}, (_,offset) => offset+start)
    const visible = terms.filter(term => {
      if ((!worked && triangleInputs || key === '277-main') && term.includes('#')) return true
      const first = term.match(/@(\d+)/)
      return !first || Number(first[1]) <= current + 1
    })
    // Carry the same annotated diagram forward, never a later construction.
    const revisitAt = worked ? workedRevisit[key] : triangleInputs && key === '287-am' ? [11] : revisit[key]
    const repeat = revisitAt?.includes(worked ? number ?? -1 : (row.origins ? (row.source ?? -2) : start)+1)
      ? q.solutionSteps.slice(0,start).flatMap(s => s.content)
        .filter(b => b.type === 'image').at(-1) ?? given : undefined
    const seen = new Set<string>()
    const blocks: ReactNode[] = []
    for (const i of stepIds) {
      const step = q.solutionSteps[i]
      const ranges = lookupRanges[blanks[i].id]
      for (const block of step.content) {
        if (ranges && block.type === 'table' && block.caption?.startsWith('三角比の表')) continue
        if (block.type === 'text') {
          const line = normalize(block.text)
          if (seen.has(line)) continue
          seen.add(line)
        }
        if (block.type === 'latex' && !row.origins) {
          if (['245-3','245-5'].includes(key) && i >= 3) continue
          if ((key === '245-1' && i === 1) || (key === '246-main' && i === 3)) continue
          if (key === '245-4' && i === 1) continue
          if (key === '245-2' && block.latex.endsWith('{AB}')) continue
          if (['270-2','270-3'].includes(key) && i === 2 && !block.latex.startsWith('\\frac{2}{')) continue
          if (key.startsWith('249-') && i > start && block.latex.includes('\\theta=')) continue
        }
        let shown = block
        if (i > start && block.type === 'text' && /^式\s*\(\d+\)/.test(block.text)) {
          // The referenced equality is now in this very row.
          shown = {...block, text: block.text.replace(/^式\s*\(\d+\)/, 'この式')}
          if (key === 'geo-200-3') shown = {...block, text: '左辺の積を計算して、$5x$ の値を求めます。'}
        }
        if (block.type === 'latex' && key === '245-2') shown = {...block, latex: '\\cos\\theta=\\dfrac{AC}{AB}=\\dfrac{AC}{k}'}
        blocks.push(<Fragment key={step.id + '/' + block.id}>{content(shown)}</Fragment>)
      }
      if (ranges) blocks.push(<PracticeTrigTable key={step.id + '/lookup'} ranges={ranges} />)
    }
    if (!row.origins && current > end && start === 0 && key === '245-1') visible.push('=\\dfrac{BC}{k}')
    if (!row.origins && current > end && start === 2 && key === '246-main') visible.push('=\\dfrac{CH}{k}')
    const prompt = blanks[start].prompt.split(/【[^】]+】/)
    const solved = stepIds.map(i => {
      const a = answers[blanks[i].id]
      if (!a?.resolved || !a.explanation || blanks[i].id.startsWith('calc-')) return null
      if (blanks[i + 1]?.id.match(/^calc-\d+-after-/)) return null
      // The filled sentence already supplies the feedback, including on resume.
      if (!terms.length && i === start) {
        seen.add(normalize(blanks[i].prompt.replace(/【[^】]+】/, () => label(i))))
      }
      const output = a.explanation.split('\n').filter(line => {
        const clean = normalize(line)
        if (!clean || clean === normalize(label(i)) || seen.has(clean)) return false
        if (blanks[i].formulaTemplate && /^\$[^$]+\$[。.]?$/.test(line.trim())) return false
        if (/^この空欄の結果を次の式に使います。$/.test(line.trim())) return false
        seen.add(clean)
        return true
      })
      return output.map((line,n) => <p className="gp-result" key={i+'-'+n}><MathText value={references(line)} /></p>)
    })
    return <div key={blanks[start].id} className="gp-step">
      {repeat && diagram(repeat.assetId, repeat.caption)}
      {blocks}
      {terms.length ? <div className="tr-equation" data-testid={'practice-formula-' + blanks[start].id}>
        <div className="tr-math">
          {visible.flatMap(splitEquation).map((term,k) => math(term,String(k)))}
        </div>
        {number && <span className="tr-tag">({number})</span>}
      </div> : <p className={blanks[start].prompt.trim().length === 3 ? 'gp-alone' : 'gp-inline'}>
        <MathText value={references(prompt[0])} />{cell(start)}<MathText value={references(prompt[1] ?? '')} />
      </p>}
      {options(start,end-start+1)}
      {solved}
    </div>
  }
  const parts = (q.guidedParts ?? []).map(part => ({
    ...part, start: q.solutionSteps.findIndex(step => step.id === part.firstStepId),
  }))
  if (key === '255-complete' && blanks.length === 20 && blanks[0].id === 'unit-255-complete-1') {
    return <RatioTables {...{question:q,current,cell,label,options,content}} />
  }
  return <div className="tr-work">
    {!parts.length ? rows.map(renderRow) : parts.map((part, i) => {
      if (part.start > current) return null
      const next = parts[i+1]?.start ?? blanks.length
      const body = rows.filter(r => r.start >= part.start && r.start < next).map(renderRow)
      const heading = <MathText value={part.title} />
      if (next <= current && i < parts.length-1) {
        const result = answers[blanks[next-1].id]?.explanation?.split('\n').at(-1)
        return <details key={part.id} className="practice-full-explanation" data-testid={'properties-recall-' + part.id}>
          <summary>{heading}{result && result.length <= 65 && <> · <MathText value={result} /></>}</summary>
          {body}
        </details>
      }
      return <div key={part.id}><h3>{heading}</h3>{body}</div>
    })}
  </div>
}
