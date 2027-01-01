import { Fragment, type ReactNode } from 'react'
import { BlockMath, InlineMath } from 'react-katex'
import type { PublicPracticeQuestion } from '../domain/practice'
import { MathText } from '../components/learning/MathText'
import './trig-review.css'

type Props = {
  question: PublicPracticeQuestion
  current: number
  cell: (index:number) => ReactNode
  label: (index:number) => string
  options: (start:number,count:number) => ReactNode
  content: (block:PublicPracticeQuestion['stem'][number]) => ReactNode
}

const m = String.raw
const half = m`\dfrac12`, third = m`\dfrac{\sqrt3}2`, inv = m`\dfrac1{\sqrt2}`
const headers = [m`\theta`,m`\sin\theta`,m`\cos\theta`,m`\tan\theta`]

export function RatioTables({question, current, cell, label, options, content}: Props) {
  function intro(i:number) {
    return question.solutionSteps[i].content.map(b=><Fragment key={b.id}>{content(b)}</Fragment>)
  }
  function equation(i:number) {
    if (current<i) return null
    const [lhs,rhs] = question.blanks[i].formulaTemplate!.split('□')
    return <Fragment key={i}>
      {intro(i)}
      <div className="ratio-line"><InlineMath math={lhs}/>{cell(i)}{rhs && <InlineMath math={rhs}/>}</div>
      {options(i,1)}
    </Fragment>
  }
  function grid(first:number,count:number,rows:(string|number)[][]) {
    const columns = first===3 ? [headers[0],'P(x,y)',...headers.slice(1)] : headers
    function entry(value:string|number) {
      if (typeof value==='string') return <InlineMath math={value}/>
      if (value<first) return <MathText value={label(value)} />
      return cell(value)
    }
    return <>
      {intro(first)}
      <div className="ratio-scroll"><table className="ratio-values">
        <thead><tr>{columns.map(col=><th scope="col" key={col}><InlineMath math={col}/></th>)}</tr></thead>
        <tbody>{rows.map(([angle,...values])=><tr key={angle}>
          <th scope="row"><InlineMath math={angle+'^\\circ'}/></th>
          {values.map((v,i)=><td key={i}>{entry(v)}</td>)}
        </tr>)}</tbody>
      </table></div>
      {options(first,count)}
    </>
  }
  return <div className="tr-work ratio-tables">
    {[0,1,2].map(equation)}
    {current>=3 && grid(3,3,[
      ['0','(1,0)',3,'1','0'],['90','(0,1)','1','0',4],['180','(-1,0)','0',5,'0'],
    ])}
    {current>=6 && grid(6,6,[
      ['30',6,third,7],['45',inv,8,9],['60',10,11,m`\sqrt3`],
    ])}
    {[12,13,14,15].map(equation)}
    {current>=16 && grid(16,4,[
      ['120',13,14,15],['135',16,'-'+inv,17],['150',half,18,19],
    ])}
  </div>
}

export function AlternativeSolution({part}:{part:2|3}) {
  return <details className="trig-alternative">
    <summary>別解　{part===2 ? '正接を正弦と余弦で表す' : '正弦と余弦の二乗の和を二組つくる'}</summary>
    {part===2 ? <>
      <p>まず、<InlineMath math={m`\tan110^\circ`}/> を <InlineMath math="\sin"/> と <InlineMath math="\cos"/> で表します。</p>
      <BlockMath math={m`\tan^2 110^\circ=\dfrac{\sin^2 110^\circ}{\cos^2 110^\circ}`}/>
      <p>ここで、<InlineMath math={m`110^\circ=90^\circ+20^\circ`}/> なので、</p>
      <BlockMath math={m`\begin{aligned}\sin110^\circ&=\cos20^\circ\\\cos110^\circ&=-\sin20^\circ\end{aligned}`}/>
      <p>これらを代入すると、</p>
      <BlockMath math={m`\tan^2 110^\circ=\dfrac{\cos^2 20^\circ}{\sin^2 20^\circ}`}/>
      <p>したがって、</p>
      <BlockMath math={m`\begin{aligned}\text{与式}&=\dfrac1{\sin^2 20^\circ}-\dfrac{\cos^2 20^\circ}{\sin^2 20^\circ}\\[5pt]&=\dfrac{1-\cos^2 20^\circ}{\sin^2 20^\circ}\\[5pt]&=1\end{aligned}`}/>
    </> : <>
      <p>第1項と第3項を組み合わせると、</p>
      <BlockMath math={m`\begin{aligned}&\sin^2(180^\circ-\theta)+\sin^2(90^\circ+\theta)\\&=\sin^2\theta+\cos^2\theta\\&=1\end{aligned}`}/>
      <p>第2項と第4項は、角が同じなので、</p>
      <BlockMath math={m`\begin{aligned}&\sin^2(90^\circ-\theta)+\cos^2(90^\circ-\theta)\\&=1\end{aligned}`}/>
      <p>したがって、</p>
      <BlockMath math={m`\text{与式}=1+1=2`}/>
    </>}
  </details>
}
