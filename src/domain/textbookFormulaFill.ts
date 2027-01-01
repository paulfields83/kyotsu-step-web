import katex from 'katex'

type AnswerRecord = { value: string; resolved: boolean }
type MathHoleState = 'active' | 'resolved' | 'waiting'

const mathHoleColors: Record<MathHoleState, [border: string, background: string]> = {
  active: ['#265e96', '#e8f3ff'],
  resolved: ['#285a34', '#f6fff8'],
  waiting: ['#718094', '#f5f7fa'],
}

export function markMathHole(latex: string, state: MathHoleState): string {
  const [border, background] = mathHoleColors[state]
  return String.raw`\fcolorbox{${border}}{${background}}{$\textcolor{${border}}{${latex}}$}`
}

const superscripts: Record<string, string> = {
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4',
  '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9',
}
const mathHolePattern = /\\square\b|\\underline\{[^}]*\}/g

function answerAsLatex(value: string): string {
  // A choice may carry its own math delimiters. The enclosing formula already supplies math mode.
  const trimmed = value.trim()
  const math = trimmed.match(/^\$\$([^$]+)\$\$$/u)?.[1]
    ?? trimmed.match(/^\$([^$]+)\$$/u)?.[1]
    ?? trimmed.match(/^\\\((.+)\\\)$/u)?.[1]
    ?? trimmed
  const candidate = math.trim()
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, digits => '^{' + [...digits].map(c => superscripts[c]).join('') + '}')
    .replace(/[−–—]/g, '-')
    .replace(/×/g, '\\times ')
    .replace(/÷/g, '\\div ')
    .replace(/√(\d+)/g, '\\sqrt{$1}')

  try {
    katex.renderToString(candidate, { throwOnError: true, strict: 'ignore' })
    return candidate
  } catch {
    // Japanese prose, or another non-math value, stays readable in a formula.
    return '\\text{' + math.replace(/\\/g, '\\textbackslash ')
      .replace(/[{}$%&#_^~]/g, c => '\\' + c) + '}'
  }
}

/**
 * Fill source markers in reading order, preserving still-unanswered markers.
 * The linked holeIds array comes directly from the source importer.
 */
export function fillResolvedMathHoles(
  latex: string,
  holeIds: readonly string[],
  answers: Record<string, AnswerRecord> | undefined,
  formatHole?: (latex: string, state: MathHoleState) => string,
): string {
  let index = 0
  let foundPendingHole = false
  return latex.replace(mathHolePattern, marker => {
    const itemId = holeIds[index++]
    if (!itemId) return marker
    const record = answers?.[itemId]
    if (record?.resolved) {
      const answer = answerAsLatex(record.value)
      return formatHole ? formatHole(answer, 'resolved') : answer
    }
    const state = foundPendingHole ? 'waiting' : 'active'
    foundPendingHole = true
    return formatHole ? formatHole(marker, state) : marker
  })
}
