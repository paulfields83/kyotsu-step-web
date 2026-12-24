import { useRef, useState, type MouseEvent } from 'react'
import type { PublicPracticeBlank, PracticeHotspots } from '../domain/practice'
import { resolveAssetSrc } from '../components/question/ContentRenderer'

type Props = {
  src: string
  alt: string
  hotspots?: PracticeHotspots
  blank?: PublicPracticeBlank
  selected?: string[]
  disabled?: boolean
  choose?: (blankId: string, optionId: string) => void
}

export function PracticePointFigure({ src, alt, hotspots, blank, selected = [], disabled = false, choose }: Props) {
  const image = useRef<HTMLImageElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [zoomed, setZoomed] = useState(false)
  const url = resolveAssetSrc(src)

  function selectPoint(event: MouseEvent<HTMLButtonElement>, fallbackId: string) {
    if (!hotspots || !blank || disabled || !choose) return
    let optionId = fallbackId
    // The CSS targets can overlap on phones. A pointer selects the nearest marked point.
    // A keyboard activation selects the focused button irrespective of pointer position.
    if (event.detail && image.current) {
      const box = image.current.getBoundingClientRect()
      const x = event.clientX - box.left
      const y = event.clientY - box.top
      let nearest = Infinity
      for (const point of hotspots.points) {
        const distance = Math.hypot(point.x * box.width - x, point.y * box.height - y)
        if (distance < nearest) { nearest = distance; optionId = point.optionId }
      }
    }
    choose(blank.id, optionId)
  }

  return <figure className="direct-practice-figure">
    <div className="direct-figure-surface" data-testid="native-figure-surface">
      <img ref={image} src={url} alt={alt} />
      {hotspots && blank && hotspots.points.map(point => {
        const option = blank.options.find(o => o.id === point.optionId)
        if (!option) return null
        return <button key={option.id} className="direct-figure-point" type="button"
          data-testid={'native-hotspot-' + blank.id + '-' + option.id}
          aria-label={'図で ' + option.label + ' を選ぶ'} aria-pressed={selected.includes(option.id)} disabled={disabled}
          style={{ left: (point.x * 100) + '%', top: (point.y * 100) + '%' }}
          onClick={event => selectPoint(event, option.id)} />
      })}
    </div>
    <figcaption><button type="button" className="direct-zoom-opener" data-testid="native-zoom-open"
      onClick={() => { setZoomed(false); dialog.current?.showModal() }}>図を拡大</button></figcaption>
    <dialog ref={dialog} className="direct-zoom" aria-label="図を拡大">
      <div className="native-actions">
        <button type="button" data-testid="native-zoom-close" onClick={() => dialog.current?.close()}>閉じる</button>
        <button type="button" aria-pressed={zoomed} onClick={() => setZoomed(v => !v)}>{zoomed ? '標準に戻す' : '2倍に拡大'}</button>
      </div>
      <div className="direct-zoom-scroll"><img src={url} alt={alt} className={zoomed ? 'double' : ''} /></div>
    </dialog>
  </figure>
}