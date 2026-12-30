import { useRef, useState } from 'react'
import { useI18n } from '../i18n/runtime'
import './practice-trig-table.css'

// Start degrees of the seven-row excerpts, keyed by the first lookup in a step.
// Inverse lookups include both neighboring values. No answer cell is singled out.
export const lookupRanges: Partial<Record<string, readonly number[]>> = {
  'trig-239-1-sine': [10],
  'trig-239-2-sine': [61],
  'trig-239-3-sine': [25],
  'trig-240-1-lower': [19],
  'trig-240-2-lower': [40],
  'trig-240-3-lower': [35],
  'trig-241-1-height-table': [60],
  'trig-241-1-distance-table': [60],
  'trig-241-2-table': [51],
  'trig-241-3-lower': [3],
  'r07-p257-1-blank-3': [64],
  'r07-p257-2-blank-3': [0],
  'r07-p257-3-blank-2': [41],
  'math-trig-practice-exercise-33-1-step-2': [30, 46],
}

// The printed reference rounds to four decimal places, including trailing zeros.
const values = Array.from({ length: 91 }, (_, angle) => {
  const radians = angle * Math.PI / 180
  return {
    angle,
    sin: Math.sin(radians).toFixed(4),
    cos: Math.cos(radians).toFixed(4),
    tan: angle === 90 ? null : Math.tan(radians).toFixed(4),
  }
})

function DegreeTable({ first, count }: { first: number; count: number }) {
  const { text } = useI18n()
  return (
    <table aria-label={text('三角比の表', '三角比表') + ' ' + first + '°–' + (first + count - 1) + '°'}>
      <thead>
        <tr>
          <th scope="col">θ</th>
          <th scope="col">sin θ</th>
          <th scope="col">cos θ</th>
          <th scope="col">tan θ</th>
        </tr>
      </thead>
      <tbody>
        {values.slice(first, first + count).map(row => (
          <tr key={row.angle}>
            <th scope="row">{row.angle}°</th>
            <td>{row.sin}</td>
            <td>{row.cos}</td>
            <td>{row.tan ?? text('なし', '无定义')}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function PracticeTrigTable({ ranges }: { ranges: readonly number[] }) {
  const { text } = useI18n()
  const [first, setFirst] = useState(ranges[0])
  const [opened, setOpened] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const title = text('三角比の表', '三角比表')
  return (
    <div className="gp-trig">
      {ranges.length > 1 && (
        <div className="gp-ranges" role="group" aria-label={text('表の範囲', '表格范围')}>
          {ranges.map(start => (
            <button key={start} type="button" aria-pressed={first === start} onClick={() => setFirst(start)}>
              {start}°–{start + 6}°
            </button>
          ))}
        </div>
      )}
      <DegreeTable first={first} count={7} />
      <button type="button" className="gp-show-table" aria-haspopup="dialog" onClick={() => {
        dialog.current?.showModal()
        setOpened(true)
      }}>
        {text('三角比の表をすべて見る', '查看完整三角比表')}
      </button>
      <dialog className="tr-dialog gp-full-table" ref={dialog} aria-label={title} onClose={() => setOpened(false)}>
        <header>
          <strong>{title}　0°–90°</strong>
          <button type="button" onClick={() => dialog.current?.close()}>{text('閉じる', '关闭')}</button>
        </header>
        {opened && (
          <div className="gp-table-scroll" tabIndex={0} role="region" aria-label={title}>
            <DegreeTable first={0} count={91} />
          </div>
        )}
      </dialog>
    </div>
  )
}
