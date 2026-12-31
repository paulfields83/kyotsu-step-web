import { useRef, useState, type ReactNode } from 'react'
import { InlineMath } from 'react-katex'
import { MathText } from '../components/learning/MathText'
import type { PracticeAnswerResult, PublicPracticeQuestion } from '../domain/practice'
import { useI18n } from '../i18n/runtime'
import { RoadFigure } from './RoadFigure'
import './road-practice.css'

type Props = {
  question:PublicPracticeQuestion
  answers:Record<string,PracticeAnswerResult & {selectedLabel:string}>
  current:number
  cell:(index:number)=>ReactNode
  options:(index:number)=>ReactNode
  label:(index:number)=>string
}

const views = [0,1,1,2,1,1,2,0]
const part = (i:number) => i<4 ? 1 : i<6 ? 2 : 3

export function RoadPractice({question,answers,current,cell,options,label}:Props) {
  const {text}=useI18n()
  const {blanks,solutionSteps}=question
  const last=blanks.length-1
  // A submitted step remains visible for feedback until the student continues.
  // On a resumed attempt start at the first unresolved blank.
  const [index,setIndex]=useState(Math.min(current,last))
  const [view,setView]=useState(views[index])
  const zoom=useRef<HTMLDialogElement>(null)
  const [left,right]=blanks[index].formulaTemplate!.split('□')
  const answer=answers[blanks[index].id]
  const finished=current===blanks.length
  const names=[text('立体図','立体图'),text('真上から','俯视图'),text('横から','侧视图')]
  const titles=['',text('建物の高さ PQ','建筑物的高度 PQ'),text('C に着くまでの時間','到达 C 所需的时间'),text('角 α の余弦','角 α 的余弦')]
  const selector=<div className="road-switch" role="group" aria-label={text('図の切り替え','切换视角')}>
    {names.map((name,i)=><button key={i} type="button" aria-pressed={view===i} onClick={()=>setView(i)}>{name}</button>)}
  </div>
  const figure=<RoadFigure index={index} view={view} />
  return <div className="tr-work road-practice">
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
    <section aria-live="polite" aria-atomic="true">
      <h3>（{part(index)}）{titles[part(index)]}</h3>
      {solutionSteps[index].content.map(b=>b.type==='text' && <p key={b.id}><MathText value={b.text} /></p>)}
      <div className="road-formula">
        <InlineMath math={'\\displaystyle '+left}/>{cell(index)}{right && <InlineMath math={right}/>}
      </div>
      {answer?.resolved ? <div className="road-feedback">
        <div>
          <strong className={answer.correct?'':'road-wrong'}>{answer.correct?text('正解','正确'):text('誤答','答错')}</strong>
          {answer.explanation && <MathText value={answer.explanation}/>}
        </div>
        {!finished && <button type="button" onClick={()=>{setView(views[current]);setIndex(current)}}>
          {part(current)===part(index)?text('次へ','下一步'):text('次の小問へ','下一小问')}
        </button>}
      </div> : options(index)}
    </section>
    {current>0 && <details className="road-history" open={finished || undefined}>
      <summary>{text('ここまでの解答','已完成的解答')}（{current}）</summary>
      {blanks.slice(0,current).map((b,i)=>{
        const a=answers[b.id]
        return <div key={b.id}>
          <span>{String.fromCodePoint(9312+i)}</span>
          <InlineMath math={b.formulaTemplate!.replace('□',()=>label(i).replace(/^\$|\$$/g,''))}/>
          {!a.correct && <span className="road-wrong">{text('選んだ答え ','所选答案 ')}<MathText value={a.selectedLabel}/></span>}
        </div>
      })}
    </details>}
  </div>
}
