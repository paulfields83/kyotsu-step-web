import katex from 'katex'
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { TextbookAnswerRecord } from '../../domain/textbook'
import { fillResolvedMathHoles } from '../../domain/textbookFormulaFill'

type GeometryMathSlotProps = {
  latex: string
  holeIds: string[]
  answers?: Record<string, TextbookAnswerRecord>
  label: string
  onOpen: (itemId: string) => void
}

export function GeometryMathSlot({ latex, holeIds, answers, label, onOpen }: GeometryMathSlotProps) {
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
      mathAnswers[id] = { ...answer, value: unwrapped }
    }
    const filled = fillResolvedMathHoles(latex, holeIds, mathAnswers, (value, state) => {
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
  }, [latex, holeIds, answers])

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

  return <span className="geometry-slot-math" ref={formula} data-testid={pendingId ? undefined : `textbook-math-filled-${holeIds[0]}`}>
    <span dangerouslySetInnerHTML={{ __html: html }} />
    {pendingId && area && <button type="button" className="geometry-slot-hit-area" style={area} aria-label={label}
      data-testid={`textbook-math-item-${pendingId}`} onClick={() => onOpen(pendingId)} />}
  </span>
}
