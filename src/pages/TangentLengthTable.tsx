import { useEffect, useRef, useState } from 'react'
import type { TangentMeasurements } from '../repositories/guidedProgress'

const vertices = ['A', 'B', 'C'] as const
const formatter = new Intl.NumberFormat('ja-JP', { useGrouping: false, maximumSignificantDigits: 8 })

function measurementResult(lengths: string[]) {
  const values = lengths.map(value => value.normalize('NFKC').trim())
  if (values.some(value => value === '')) {
    return { status: 'incomplete', text: '三つの長さをそろえてください。' }
  }
  const numbers = values.map(Number)
  if (values.some(value => !/^\+?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value))
      || numbers.some(number => !Number.isFinite(number) || number <= 0)) {
    return { status: 'invalid', text: '各頂点の長さには、0 より大きい数を入れてください。' }
  }
  const [x, y, z] = numbers
  const half = x + y + z
  const area = Math.sqrt(x) * Math.sqrt(y) * Math.sqrt(z) * Math.sqrt(half)
  if (!Number.isFinite(2 * half) || !Number.isFinite(area) || area === 0) {
    return { status: 'range', text: 'この大きさは表示できません。単位をそろえて数値を換算してください。' }
  }
  const [ab, bc, ca, perimeter, surface] = [x+y, y+z, z+x, 2*half, area].map(value => formatter.format(Number(value.toPrecision(8))))
  return { status: 'ready', text: `AB = ${ab}、BC = ${bc}、CA = ${ca}。周長 = ${perimeter}、面積 ≈ ${surface}。` }
}

function same(left: TangentMeasurements | undefined, right: TangentMeasurements) {
  return left?.open === right.open && left.lengths.every((value, i) => value === right.lengths[i])
}

function isMeasurement(value: unknown): value is TangentMeasurements {
  if (!value || typeof value !== 'object' || !('open' in value) || !('lengths' in value)) return false
  return typeof value.open === 'boolean' && Array.isArray(value.lengths) && value.lengths.length === 3
    && value.lengths.every(input => typeof input === 'string')
}

export function measurementKey(id: string, revision: number) {
  return ['math-plane-tangents', localStorage.getItem('math-plane-proto-student-v1'), id, revision].join(':')
}

export function clearMeasurementDraft(key: string) {
  try { sessionStorage.removeItem(key) } catch { /* Server progress remains available. */ }
}

function recover(key: string, current: TangentMeasurements, version: number) {
  try {
    const pending = JSON.parse(sessionStorage.getItem(key) || 'null')
    if (pending && isMeasurement(pending.draft) && (pending.version === version
        || (pending.version + 1 === version && isMeasurement(pending.sent) && same(pending.sent, current)))) {
      return pending.draft as TangentMeasurements
    }
  } catch { /* Invalid or unavailable session state falls back to the server. */ }
  return current
}

type Props = {
  storageKey: string; version: number; saved: TangentMeasurements; busy: boolean; failed: boolean
  save: (draft: TangentMeasurements) => void
}

export function TangentLengthTable({ storageKey, version, saved, busy, failed, save }: Props) {
  const [draft, setDraft] = useState(() => recover(storageKey, saved, version))
  const sent = useRef<TangentMeasurements | undefined>(undefined)
  const dirty = !same(draft, saved)
  function remember(next: TangentMeasurements, inFlight?: TangentMeasurements) {
    try { sessionStorage.setItem(storageKey, JSON.stringify({ version, draft: next, sent: inFlight })) }
    catch { /* Saving to the server works without session storage. */ }
  }
  function edit(next: TangentMeasurements) {
    remember(next, sent.current)
    setDraft(next)
  }
  useEffect(() => {
    if (!dirty) {
      sent.current = undefined
      clearMeasurementDraft(storageKey)
      return
    }
    if (busy || failed) return
    const timer = window.setTimeout(() => {
      sent.current = draft
      try { sessionStorage.setItem(storageKey, JSON.stringify({ version, draft, sent: draft })) } catch { /* Optional reload buffer. */ }
      save(draft)
    }, 120)
    return () => window.clearTimeout(timer)
  }, [draft, dirty, busy, failed, save, storageKey, version])
  const result = measurementResult(draft.lengths)
  return <details id="tangentTable" className="native-step tangent-model" open={draft.open}
    onToggle={event => { if (event.currentTarget.open !== draft.open) edit({ ...draft, open: event.currentTarget.open }) }}>
    <summary>三頂点の接線長を入力して検算する</summary>
    <p>A、B、C からの接線長を同じ単位で入力する。周長と面積は三辺から計算し、有効数字8桁まで表示する。</p>
    <div className="tangent-inputs">{vertices.map((vertex, i) =>
      <label key={vertex} htmlFor={'tangent-' + vertex}>{vertex} からの長さ
        <input id={'tangent-' + vertex} type="text" inputMode="decimal"
          placeholder={String([6, 7, 8][i])} value={draft.lengths[i]} onChange={event => {
            const lengths: TangentMeasurements['lengths'] = [...draft.lengths]
            lengths[i] = event.target.value
            edit({ ...draft, lengths })
          }} />
      </label>)}</div>
    <output htmlFor="tangent-A tangent-B tangent-C" aria-live="polite" data-status={result.status}>{result.text}</output>
    <small role="status">{failed && dirty ? <button type="button" disabled={busy} onClick={() => save(draft)}>保存を再試行</button>
      : dirty ? '保存中…' : '保存済み'}</small>
  </details>
}
