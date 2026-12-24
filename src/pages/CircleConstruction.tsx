import { useState } from 'react'
import { PracticePointFigure } from './PracticePointFigure'
import type { GuidedProgress, ProofAction } from '../repositories/guidedProgress'

export function StageFigureViews({ views, src, alt }: {
  views?: GuidedProgress['views']; src: string; alt: string
}) {
  const [choice, setChoice] = useState<number | null>(null)
  const selected = choice === null ? null : views?.options[choice]
  return <>
    <PracticePointFigure src={selected?.src ?? src} alt={selected?.alt ?? alt} />
    {views && <div className="native-actions figure-view-choices" data-testid="native-views" role="group" aria-label={views.groupLabel}>
      <button type="button" data-testid="view-base" aria-pressed={choice === null} onClick={() => setChoice(null)}>{views.baseLabel}</button>
      {views.options.map((option, i) => <button type="button" key={option.assetId + ':' + i} data-testid={'view-option-' + i}
        aria-pressed={choice === i} onClick={() => setChoice(i)}>{option.label}</button>)}
    </div>}
  </>
}

const vertices = Array.from({ length: 6 }, (_, i) => {
  const angle = Math.PI * i / 3 - Math.PI / 2
  return { x: 50 + 36 * Math.cos(angle), y: 50 + 36 * Math.sin(angle), name: i ? 'P' + i : 'A' }
})
type HexagonAction = Extract<ProofAction, { action: 'hexagon' }>

export function HexagonConstruction({ plan, busy, confirmed, submit }: {
  plan: NonNullable<GuidedProgress['hexagon']>; busy: boolean; confirmed: boolean; submit: (action: HexagonAction) => void
}) {
  const lines = plan.path.map(i => vertices[i].x + ',' + vertices[i].y).join(' ')
  const edgeCount = Math.max(0, plan.path.length - 1)
  return <section className="native-step hexagon-construction" data-testid="native-hexagon" data-complete={plan.complete}>
    <h2>六つの頂点を結んで仕上げる</h2>
    <p>半径と同じ長さで円周を区切った六点です。A から一方向に隣の点を順に選び、最後に A を選んで六角形を閉じよう。</p>
    <div className="hexagon-board" role="group" aria-label="円周上の六つの頂点">
      <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <circle cx="50" cy="50" r="36" fill="none" stroke="#627887" strokeWidth=".55" />
        <polyline points={lines} fill="none" stroke="#176578" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
      {vertices.map((point, i) => <button type="button" key={point.name} data-testid={'hex-vertex-' + i}
        style={{ left: point.x + '%', top: point.y + '%' }} disabled={busy || plan.complete}
        aria-label={point.name + ' を選ぶ'} onClick={() => submit({ action: 'hexagon', op: 'point', vertex: i })}>
        <span>{point.name}</span></button>)}
    </div>
    <p data-testid="hex-status" role="status">{edgeCount}/6 辺{plan.complete ? '。六本の辺が A で閉じました。' : '。現在の点は ' + vertices[plan.path.at(-1) ?? 0].name + ' です。'}</p>
    <div className="native-actions">
      <button type="button" data-testid="hex-undo" disabled={busy || confirmed || edgeCount === 0}
        onClick={() => submit({ action: 'hexagon', op: 'undo' })}>一本戻す</button>
      <button type="button" data-testid="hex-clear" disabled={busy || confirmed || edgeCount === 0}
        onClick={() => submit({ action: 'hexagon', op: 'clear' })}>作図だけやり直す</button>
    </div>
  </section>
}
