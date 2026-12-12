import { useLayoutEffect, useRef, type ReactNode } from 'react'

export function GeometryDerivation({ id, children }: { id: string; children: ReactNode }) {
  const group = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const host = group.current
    if (!host) return
    let disposed = false
    const align = () => {
      if (disposed) return
      const rows = Array.from(host.querySelectorAll<HTMLElement>(':scope > div > .reading-formula-line > .geometry-math-content'))
      for (const row of rows) row.style.removeProperty('--geometry-relation-shift')
      const entries = rows.flatMap((row) => {
        const relation = row.querySelector<HTMLElement>('.katex-html > .base > .mrel')
        if (!relation) return []
        const bounds = row.getBoundingClientRect()
        const symbol = relation.getBoundingClientRect()
        const anchor = symbol.left + symbol.width / 2
        return [{ row, anchor, before: anchor - bounds.left, after: bounds.right - anchor }]
      })
      const body = host.querySelector('.reading-formula-line')?.getBoundingClientRect()
      if (body && entries.length > 1) {
        const before = Math.max(...entries.map((entry) => entry.before))
        const after = Math.max(...entries.map((entry) => entry.after))
        if (before + after <= body.width - 12) {
          const column = body.left + (body.width + before - after) / 2
          for (const { row, anchor } of entries) row.style.setProperty('--geometry-relation-shift', `${column - anchor}px`)
        }
      }

      const numbered = host.querySelector<HTMLElement>('.geometry-equation-number')
      const formula = numbered?.parentElement
      const math = formula?.querySelector('.geometry-math-content')
      if (numbered && formula && math) {
        const right = formula.getBoundingClientRect().right
        const clearance = right - math.getBoundingClientRect().right - numbered.getBoundingClientRect().width
        const below = clearance < 8
        formula.classList.toggle('geometry-formula-line--number-below', below)
        numbered.style.removeProperty('--geometry-number-offset')
        const mathBaseline = math.querySelector('.geometry-equation-baseline')
        const numberBaseline = numbered.querySelector('.geometry-equation-baseline')
        if (!below && mathBaseline && numberBaseline) {
          const offset = mathBaseline.getBoundingClientRect().top - numberBaseline.getBoundingClientRect().top
          numbered.style.setProperty('--geometry-number-offset', `${offset}px`)
        }
      }
    }
    align()
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(align)
    observer?.observe(host)
    void document.fonts?.ready.then(align)
    return () => { disposed = true; observer?.disconnect() }
  }, [children])

  return <div ref={group} className="geometry-derivation" data-testid={`geometry-derivation-${id}`}>{children}</div>
}
