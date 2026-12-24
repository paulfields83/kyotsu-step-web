import { describe, expect, it } from 'vitest'
import katex from 'katex'
import { fillResolvedMathHoles, markMathHole } from './textbookFormulaFill'

describe('textbook in-formula answer placement', () => {
  it('restores wrapped choices inside a single formula without printing delimiters', () => {
    const area = fillResolvedMathHoles('S_{ABM}=36\\times\\square=\\square', ['ratio', 'area'], {
      ratio: { value: '$\\frac12$', resolved: true },
      area: { value: '$18$', resolved: true },
    })
    expect(area).toBe('S_{ABM}=36\\times\\frac12=18')
    expect(() => katex.renderToString(area, { throwOnError: true })).not.toThrow()
    expect(fillResolvedMathHoles('BD:DC=\\square=\\square', ['a', 'b'], {
      a: { value: ' $8:4$ ', resolved: true },
      b: { value: '$2:1$', resolved: false },
    })).toBe('BD:DC=8:4=\\square')
  })

  it('unwraps only a complete math choice and preserves mixed text', () => {
    for (const value of ['$$x²$$', '\\(x²\\)']) {
      expect(fillResolvedMathHoles('\\square', ['x'], { x: { value, resolved: true } })).toBe('x^{2}')
    }
    expect(fillResolvedMathHoles('\\square', ['x'], {
      x: { value: '$A$ と $B$', resolved: true },
    })).toBe('\\text{\\$A\\$ と \\$B\\$}')
  })

  it('fills the original square instead of appending a separate answer', () => {
    const input = '-x^2y^2=\\square\\times x\\times x\\times y\\times y'
    const filled = fillResolvedMathHoles(input, ['math-revised-n01-question-01'], {
      'math-revised-n01-question-01': { value: '-1', resolved: true },
    })
    expect(filled).toBe('-x^2y^2=-1\\times x\\times x\\times y\\times y')
    expect(filled).not.toContain('\\square')
    expect(() => katex.renderToString(filled, { throwOnError: true })).not.toThrow()
  })

  it('fills two separate math holes in order and leaves an unanswered hole', () => {
    const input = 'a=\\square,\\ b=\\square'
    expect(fillResolvedMathHoles(input, ['one','two'], {
      one: { value: '2', resolved: true },
      two: { value: '3', resolved: false },
    })).toBe('a=2,\\ b=\\square')
    expect(fillResolvedMathHoles(input, ['one','two'], {
      one: { value: '2', resolved: true },
      two: { value: '3', resolved: true },
    })).toBe('a=2,\\ b=3')
  })

  it('supports underlined manuscript gaps and mathematical superscripts', () => {
    const filled = fillResolvedMathHoles('x=\\underline{\\quad}+\\square', ['one','two'], {
      one: { value: '5x²', resolved: true },
      two: { value: '2', resolved: true },
    })
    expect(filled).toBe('x=5x^{2}+2')
    expect(() => katex.renderToString(filled, { throwOnError: true })).not.toThrow()
  })

  it('marks the exact solved and active locations in a formula', () => {
    const angle = fillResolvedMathHoles(String.raw`\angle HOP=\square`, ['angle'], {
      angle: { value: String.raw`45^\circ`, resolved: true },
    }, markMathHole)
    expect(angle).toBe(String.raw`\angle HOP=\fcolorbox{#285a34}{#f6fff8}{$\textcolor{#285a34}{45^\circ}$}`)
    expect(katex.renderToString(angle, { throwOnError: true })).toContain('background-color:#f6fff8')

    const fraction = fillResolvedMathHoles(String.raw`\dfrac{\square}{\square}`, ['first', 'second'], undefined, markMathHole)
    expect(katex.renderToString(fraction, { throwOnError: true })).toContain('background-color:#e8f3ff')
    expect(fraction).toContain('#f5f7fa')

    const next = fillResolvedMathHoles(String.raw`\dfrac{\square}{\square}`, ['first', 'second'], {
      first: { value: '1', resolved: true },
    }, markMathHole)
    const html = katex.renderToString(next, { throwOnError: true })
    expect(html).toContain('background-color:#f6fff8')
    expect(html).toContain('background-color:#e8f3ff')
    expect(html).not.toContain('background-color:#f5f7fa')
  })

  it('preserves unchanged formulas and source holes when no answer was submitted', () => {
    expect(fillResolvedMathHoles('x=\\square', ['one'], undefined)).toBe('x=\\square')
    expect(fillResolvedMathHoles('x=4', [], undefined)).toBe('x=4')
  })
})
