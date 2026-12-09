import katex from 'katex'
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { TextbookAnswerRecord } from '../../domain/textbook'
import { fillResolvedMathHoles } from '../../domain/textbookFormulaFill'

type GeometryMathSlotProps = {
  latex: string
  holeIds: string[]
  answers?: Record<string, TextbookAnswerRecord>
  answerLines?: Readonly<Record<string, readonly string[]>>
  hasMultilineAnswers?: boolean
  label: string
  onOpen: (itemId: string) => void
}

export function GeometryMathSlot({ latex, holeIds, answers, answerLines, hasMultilineAnswers, label, onOpen }: GeometryMathSlotProps) {
  const pendingId = holeIds.find((id) => !answers?.[id]?.resolved)
  const formula = useRef<HTMLSpanElement>(null)
  const [area, setArea] = useState<{ left: number; top: number; width: number; height: number } | null>(null)
  const html = useMemo(() => {
    const mathAnswers: Record<string, TextbookAnswerRecord> = {}
    for (const id of holeIds) {
      const answer = answers?.[id]
      if (!answer) continue
      const value = answer.value.trim()
      const unwrapped = value.match(/^\$\$?(.+?)\$\$?$/su)?.[1] ?? value.match(/^\\\((.*)\\\)$/su)?.[1] ?? value
      const lines = answerLines?.[id]
      mathAnswers[id] = { ...answer, value: lines && lines.length > 1
        ? String.raw`\begin{aligned}&${lines.join(String.raw`\\&`)}\end{aligned}`
        : unwrapped }
    }
    const template = hasMultilineAnswers ? latex.replace(/=(?=\\square)/g, String.raw`=\nobreak`) : latex
    const filled = fillResolvedMathHoles(template, holeIds, mathAnswers, (value, state) => {
      if (state === 'resolved') return String.raw`\htmlData{geometry-filled-slot=1}{\boxed{${value}}}`
      if (state === 'waiting') return value
      return String.raw`\htmlData{geometry-active-slot=1}{\boxed{${value}}}`
    })
    return katex.renderToString(filled, {
      throwOnError: false,
      strict: 'ignore',
      trust: (context) => context.command === '\\htmlData' &&
        'attributes' in context && Object.keys(context.attributes).length === 1 &&
        (context.attributes['data-geometry-active-slot'] === '1' ||
          context.attributes['data-geometry-filled-slot'] === '1'),
    })
  }, [latex, holeIds, answers, answerLines, hasMultilineAnswers])

  useLayoutEffect(() => {
    const host = formula.current
    if (!host || !pendingId) return
    let disposed = false
    const measure = () => {
      if (disposed) return
      const marker = host.querySelector<HTMLElement>('.katex-html [data-geometry-active-slot="1"]')
      if (!marker) {
        setArea(null)
        return
      }
      const parent = host.getBoundingClientRect()
      const box = marker.getBoundingClientRect()
      setArea({ left: box.left - parent.left + box.width / 2, top: box.top - parent.top + box.height / 2,
        width: Math.max(44, box.width), height: Math.max(44, box.height) })
    }
    measure()
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure)
    observer?.observe(host)
    void document.fonts?.ready.then(measure)
    return () => { disposed = true; observer?.disconnect() }
  }, [html, pendingId])

  return <span className={`geometry-slot-math${hasMultilineAnswers ? ' geometry-slot-math--multiline' : ''}`}
    ref={formula} data-testid={pendingId ? undefined : `textbook-math-filled-${holeIds[0]}`}>
    <span dangerouslySetInnerHTML={{ __html: html }} />
    {pendingId && area && <button type="button" className="geometry-slot-hit-area" style={area} aria-label={label}
      data-testid={`textbook-math-item-${pendingId}`} onClick={() => onOpen(pendingId)} />}
  </span>
}
