import { useEffect, useRef, useState, type ComponentProps } from 'react'
import { MathText } from '../components/learning/MathText'
import { useI18n } from '../i18n/runtime'
import { GeometryPracticeFlow } from './TriangleRatioSample'
import { RoadFigure } from './RoadFigure'
import './road-practice.css'

type Props = ComponentProps<typeof GeometryPracticeFlow>

const originalRanges = [[0,4], [4,6], [6,8]] as const
const defaultViews = [0,1,1,2,1,1,2,0]

function RoadDiagram({index}: {index:number}) {
  const {text} = useI18n()
  const [view,setView] = useState(defaultViews[index])
  const zoom = useRef<HTMLDialogElement>(null)
  const names = [text('立体図','立体图'),text('真上から','俯视图'),text('横から','侧视图')]
  const selector = <div className="road-switch" role="group" aria-label={text('図の切り替え','切换视角')}>
    {names.map((name,i) => <button key={i} type="button" aria-pressed={view===i} onClick={()=>setView(i)}>{name}</button>)}
  </div>
  const figure = <RoadFigure index={index} view={view} />
  return <div className="tr-sample tr-general geo-part-diagram road-practice">
    <div className="road-scene">
      {selector}
      {figure}
      <button className="road-expand" type="button" onClick={()=>zoom.current?.showModal()}>{text('図を拡大','放大图形')}</button>
    </div>
    <dialog ref={zoom} className="tr-dialog road-scene" aria-label={text('図の拡大','放大图形')}>
      <header><strong>{text('図の拡大','放大图形')}</strong><button type="button" onClick={()=>zoom.current?.close()}>{text('閉じる','关闭')}</button></header>
      {selector}
      {figure}
    </dialog>
  </div>
}

// This exercise is stored and graded as one question. Slice only the displayed
// steps so the original question, blank IDs and progress key all stay intact.
export function RoadPractice({question,answers,...flow}:Props) {
  const {text} = useI18n()
  const prompts = [
    text('建物の高さ $PQ$ を求めよ。','求建筑物的高度 $PQ$。'),
    text('$B$ を通過してから、建物に最も近い道路上の点 $C$ に着くまでの時間を求めよ。',
      '求汽车经过 $B$ 后到达道路上离建筑物最近的点 $C$ 所需的时间。'),
    text('$\\alpha=\\angle CBQ$ とするとき、$\\cos\\alpha$ を求めよ。',
      '设 $\\alpha=\\angle CBQ$，求 $\\cos\\alpha$。'),
  ]
  // The eight diagram stages follow calculations, not individual inputs.
  const worked = question.solutionSteps[0]?.id === 'worked-1-1'
  const stage = (i:number) => worked ? Number(question.solutionSteps[i].id.split('-')[1])-1 : i
  const boundary = (r:number) => question.solutionSteps.findIndex(step => step.id === 'worked-'+r+'-1')
  const ranges = worked ? [[0,boundary(5)], [boundary(5),boundary(7)], [boundary(7),question.blanks.length]] : originalRanges
  const first = question.blanks.findIndex(b => !answers[b.id]?.resolved)
  const current = first < 0 ? question.blanks.length : first
  const active = ranges.findIndex(([,end]) => current < end)
  const target = useRef<HTMLElement>(null)
  const previous = useRef(active)

  useEffect(() => {
    const resumed = previous.current === active
    previous.current = active
    if (active <= 0) return
    const frame = requestAnimationFrame(() => {
      const el = target.current
      if (!el) return
      if (resumed) el.scrollIntoView({block:'start',behavior:'instant'})
      else {
        const delta = el.getBoundingClientRect().top - Math.max(120,window.innerHeight*.38)
        if (delta > 0) window.scrollBy({top:delta,behavior:'instant'})
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [active])

  return <div className="geo-exercise">
    {ranges.map(([start,end],i) => {
      if (start > current) return null
      const partId = question.questionId + '-part-' + (i+1)
      const part = {...question, blanks:question.blanks.slice(start,end), solutionSteps:question.solutionSteps.slice(start,end)}
      const diagramStep = stage(Math.min(current,end-1))
      return <section className="geo-part" key={partId} ref={active===i ? target : undefined}
        aria-label={text('小問 ','小问 ')+(i+1)}>
        <div className="geo-part-prompt">
          <strong>({i+1})</strong>
          <p><MathText value={prompts[i]}/></p>
        </div>
        <RoadDiagram key={diagramStep} index={diagramStep}/>
        <GeometryPracticeFlow {...flow} question={part} partId={partId} answers={answers}/>
      </section>
    })}
  </div>
}
