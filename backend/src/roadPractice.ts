import type { PracticeQuestion } from './practiceSchema'

type Blank = PracticeQuestion['blanks'][number]
const m = String.raw

function update(q: PracticeQuestion, revision: number): PracticeQuestion {
  return {...q, revision, refreshFeedbackOnUpgrade: 'steps-and-ending',
    previousVersions:[...(q.previousVersions ?? []), {questionId:q.questionId, revision:q.revision}]}
}

function choice(id:string, index:number, formulaTemplate:string, values:string[], answer:number, feedback:string): Blank {
  const options = values.map((value,i) => ({
    id:id+'-o'+(i+1), label:'$'+value+'$', ...(i!==answer && {wrongReason:feedback}),
  }))
  return {id, stepId:id+'-step', prompt:'【'+String.fromCodePoint(9312+index)+'】', formulaTemplate,
    answerType:'single-choice', options, correctOptionIds:[options[answer].id], explanation:options[answer].label}
}

function factor(q: PracticeQuestion): PracticeQuestion {
  const [a,b,c] = q.blanks
  const [first,second,last] = q.solutionSteps
  const f = choice('ex27-factor',1,'□=0',[
    m`(2\sin\theta+1)(\sin\theta-1)`,
    m`(2\sin\theta-1)(\sin\theta-1)`,
    m`(2\sin\theta-1)(\sin\theta+1)`,
  ],1,m`展開したとき、定数項が $1$、$\sin\theta$ の係数が $-3$ になるか確認しましょう。`)
  const line = '左辺を因数分解すると、'
  return {...update(q,4),
    blanks:[a,f,{...b,prompt:'したがって、【③】。'},{...c,prompt:c.prompt.replace('【③】','【④】')}],
    solutionSteps:[first,
      {id:f.stepId,basis:[],purpose:'二次式を因数分解する',operation:line,dependsOn:[first.id],
        content:[{id:'factor-prompt',type:'text',text:line}],blankIds:[f.id]},
      {...second, dependsOn:[f.stepId]},last],
  }
}

type RoadStep = [question:string, equation:string, choices:string[], answerIndex:number, reason:string]
const steps: RoadStep[] = [
  [m`車は毎秒 $10\,\mathrm{m}$ で走り、$A$ から $B$ まで $10$ 秒かかりました。`,
    m`AB=□\,\mathrm{m}`,['10','100','20'],1,'速さに時間を掛けると、進んだ距離が求められます。'],
  [m`$B$ での $60^\circ$ は、$\triangle ABP$ の外角です。$\angle BAP=30^\circ$ のとき、$\angle APB$ は何度ですか。`,
    m`\angle APB=□`,[m`60^\circ`,m`90^\circ`,m`30^\circ`],2,
    m`外角は、隣り合わない二つの内角の和です。$60^\circ-30^\circ=30^\circ$ です。`],
  [m`$\angle BAP$ と $\angle APB$ が等しいので、それぞれの角の向かい側にある辺を比べましょう。`,
    m`BP=□\,\mathrm{m}`,['100','50',m`50\sqrt3`],0,m`等しい角の向かい側にある $BP$ と $AB$ は同じ長さです。`],
  [m`$B$ から $Q$ を見上げた仰角は $45^\circ$ です。直角三角形 $BPQ$ で、底辺 $BP$ と高さ $PQ$ の関係を使いましょう。`,
    m`PQ=100\tan45^\circ=□\,\mathrm{m}`,[m`50\sqrt2`,'100',m`100\sqrt2`],1,
    m`$\tan45^\circ=1$ なので、建物の高さは $BP$ と同じです。`],
  [m`$P$ から道路に垂線を下ろし、その足を $C$ とします。直角三角形 $BCP$ で、斜辺 $BP$ と $\angle CBP$ を使いましょう。`,
    m`BC=100\cos60^\circ=□\,\mathrm{m}`,[m`50\sqrt3`,'100','50'],2,
    m`$BC$ は $60^\circ$ に隣り合う辺です。$\cos60^\circ=\dfrac12$ を使います。`],
  [m`車は $B$ から $C$ までの $50\,\mathrm{m}$ を、毎秒 $10\,\mathrm{m}$ で進みます。`,
    m`50\div10=□\,\text{秒}`,['5','10','0.5'],0,'かかった時間は、進んだ距離を速さで割って求めます。'],
  [m`$\angle CBQ$ を考える前に、直角三角形 $BPQ$ で三平方の定理を使い、視線の長さ $BQ$ を求めましょう。`,
    m`BQ=\sqrt{100^2+100^2}=□\,\mathrm{m}`,['200',m`100\sqrt2`,m`50\sqrt2`],1,
    m`$BP$ と $PQ$ がともに $100\,\mathrm{m}$ の直角二等辺三角形です。`],
  [m`道路は $CP$ と鉛直方向の両方に垂直なので、$BC\perp CQ$ です。直角三角形 $BCQ$ で、$\alpha=\angle CBQ$ の余弦を求めましょう。`,
    m`\cos\alpha=\dfrac{BC}{BQ}=\dfrac{50}{100\sqrt2}=□`,
    [m`\dfrac{\sqrt2}{2}`,m`\dfrac12`,m`\dfrac{\sqrt2}{4}`],2,
    m`分母と分子に $\sqrt2$ を掛けて有理化します。`],
]

function road(q: PracticeQuestion): PracticeQuestion {
  const blanks = steps.map(([,formula,choices,answer,reason],i) => ({
    ...choice('road28-'+(i+1),i,formula,choices,answer,reason), explanation:reason,
  }))
  return {...update(q,11), stem:q.stem.filter(b=>b.type!=='image'), assets:undefined,
    interaction:{...q.interaction,retryUntilCorrect:undefined}, completionContent:undefined, blanks,
    solutionSteps:blanks.map(({id,stepId},i) => ({
      id:stepId, dependsOn:i?[blanks[i-1].stepId]:[], blankIds:[id], basis:[],
      purpose:steps[i][0], operation:steps[i][1], content:[{type:'text',id:id+'-prompt',text:steps[i][0]}],
    })),
  }
}

// Apply only to the two reviewed versions. Existing answers for 27 retain their IDs.
export function reviewExercises27And28(q: PracticeQuestion): PracticeQuestion {
  if (q.questionId==='math-trig-practice-exercise-27-2' && q.revision===3 && q.blanks.length===3) return factor(q)
  if (q.questionId==='math-trig-practice-exercise-28-1' && q.revision===10 && q.blanks.length===24) return road(q)
  return q
}
