import type { PracticeQuestion } from './practiceSchema'

type Blank = PracticeQuestion['blanks'][number]
type Step = PracticeQuestion['solutionSteps'][number]
// A number reuses a graded blank from the reviewed revision. A new tuple
// supplies one answer, two distractors and a hint for one mathematical choice.
type Choice = [answer: string, second: string, third: string, hint: string]
type Row = [choice: number | Choice, template: string, lead?: string]
type Plan = { revision: number; count: number; priorRevision?: number; rows: Row[]; closing?: string }

function blocks(id: string, lines = ''): Step['content'] {
  return lines.split('|').filter(Boolean).map((line, i) => line.startsWith('$$')
    ? { id: id + '-' + i, type: 'latex', latex: line.slice(2), display: 'block' }
    : { id: id + '-' + i, type: 'text', text: line })
}

function createBlank(id: string, [answer, second, third, hint]: Choice): Blank {
  const options = [answer, second, third].map((value, i) => ({
    id: id + '-o' + i, label: '$' + value + '$', ...(i ? { wrongReason: hint } : {}),
  }))
  return {id, stepId: id, answerType:'single-choice', prompt:'【1】', hints:[hint],
    options, correctOptionIds:[options[0].id], explanation: options[0].label}
}

export function guideSubstitutions(q: PracticeQuestion): PracticeQuestion {
  const plan = plans[q.questionId]
  if (!plan || plan.revision !== q.revision || plan.count !== q.blanks.length) return q
  const idPrefix = plan.priorRevision ? 'triangle-input-' : 'substitution-'
  const blanks: Blank[] = []
  const solutionSteps: Step[] = []
  for (const [i, [entry, template, lead]] of plan.rows.entries()) {
    const stepId = 'substitution-step-' + (i+1)
    const old = typeof entry === 'number' ? q.solutionSteps[entry-1] : undefined
    const blank = typeof entry === 'number' ? q.blanks[entry-1] : createBlank(idPrefix + (i+1), entry)
    const marker = '【' + ('①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳㉑㉒㉓㉔㉕㉖㉗㉘㉙㉚'[i] ?? (i+1)) + '】'
    const inline = template.includes('【】')
    const answer = blank.options.find(o => blank.correctOptionIds.includes(o.id))!
    blanks.push({...blank, stepId, prompt: inline ? template.replace('【】',marker) : marker,
      formulaTemplate: inline ? undefined : template, explanation: answer.label})
    // In 287 the common angle is already known. Carry its construction
    // forward to the AD calculation instead of asking for the angle twice.
    const diagram = q.questionId === 'math-trig-practice-practice-287-ad' && i === 4
      ? q.solutionSteps[3] : old
    const media = diagram?.content.filter(b => b.type === 'image' || b.type === 'table') ?? []
    const note = blank.hints?.[0] ?? old?.purpose ?? '式に代入して計算します。'
    solutionSteps.push({id:stepId, dependsOn:i ? [solutionSteps[i-1].id] : [],
      basis: old?.basis ?? [], purpose: note, operation: old?.operation ?? note,
      content:[...media,...blocks(stepId,lead)], blankIds:[blank.id]})
  }
  const completion = plan.closing === undefined ? q.completionContent : [
    ...(q.completionContent ?? []).filter(b => b.type === 'image' || b.type === 'table'),
    ...blocks('conclusion',plan.closing),
  ]
  const previousVersions = [...(q.previousVersions ?? []), {questionId:q.questionId, revision:q.revision}]
  if (plan.priorRevision) previousVersions.push({questionId:q.questionId, revision:plan.priorRevision})
  return {...q, blanks, solutionSteps, revision:(plan.priorRevision ?? q.revision)+1, previousVersions,
    refreshFeedbackOnUpgrade: plan.closing === undefined ? 'steps' : 'steps-and-ending',
    completionContent:completion?.length ? completion : undefined}
}

const plans: Record<string, Plan> = {
  'math-trig-practice-practice-282-main': {
    revision: 4, count: 7,
    closing: "",
    rows: [
      [["c", "a", "b", "三辺の長さを小さい順に比べましょう。"], "最も長い辺は【】です。", "三角形では、長い辺の向かい側にある角ほど大きくなります。|まず、三辺の長さを比べましょう。"],
      [1, "その向かい側にある最大の角は【】です。"],
      [2, "a^2+b^2-c^2=4^2+5^2-6^2=□", "余弦定理で $\\cos C$ を求めるため、分子と分母を別々に計算します。"],
      [3, "2ab=2\\cdot 4\\cdot 5=□"],
      [4, "\\cos C=\\dfrac{a^2+b^2-c^2}{2ab}=\\dfrac5{40}=□"],
      [5, "内角が大きくなると、$\\cos$ の値は【】。"],
      [6, "したがって、余弦が最大になるのは【】です。"],
      [7, "この三角形では【】にあたります。"],
    ],
  },
  'math-trig-practice-practice-283-1': {
    revision: 3, count: 3,
    rows: [
      [["\\dfrac{b\\sin A}{a}", "\\dfrac{a\\sin A}{b}", "\\dfrac{b}{a\\sin A}", "$a\\sin B=b\\sin A$ の両辺を $a$ で割ります。"], "\\sin B=□", "正弦定理から $\\sin B$ を表し、与えられた値を代入します。"],
      [["\\dfrac{\\sqrt6\\cdot \\dfrac{\\sqrt2}{2}}{2}", "\\dfrac{2\\cdot \\dfrac{\\sqrt2}{2}}{\\sqrt6}", "\\dfrac{\\sqrt6\\cdot \\dfrac{\\sqrt3}{2}}{2}", "$a=2$、$b=\\sqrt6$、$A=45^\\circ$ を使います。"], "=□"],
      [3, "=□"],
    ],
  },
  'math-trig-practice-practice-285-main': {
    revision: 4, count: 6,
    rows: [
      [["(1+\\sqrt3)k", "2k", "1+\\sqrt3k", "比の第1項全体に $k$ を掛けます。"], "a=□", "辺の比を使い、正の定数 $k$ で二辺を表します。"],
      [["2k", "(1+\\sqrt3)k", "\\dfrac k2", "比の第2項にも同じ $k$ を掛けます。"], "b=□"],
      [["2R\\sin C", "\\dfrac{2R}{\\sin C}", "R\\sin C", "両辺に $\\sin C$ を掛けます。"], "c=□", "外接円の半径 $R$ と角 $C$ が分かっているので、正弦定理を使います。|$$\\dfrac{c}{\\sin C}=2R|$c$ について解くと、"],
      [["2\\sin60^\\circ", "2\\cos60^\\circ", "\\sin60^\\circ", "外接円の直径は $2R$ です。"], "c=□", "$R=1$、$C=60^\\circ$ を代入すると、"],
      [2, "=□"],
      [["6", "8", "4", "$(1+\\sqrt3)^2$ を展開し、根号を含む項をまとめます。"], "□ k^2=3", "今度は余弦定理で $c^2$ を表し、$a$、$b$ に先ほどの式を代入します。|$$3=(1+\\sqrt3)^2k^2+4k^2-2(1+\\sqrt3)k^2|$k^2$ の係数をまとめると、"],
      [4, "k=\\sqrt{\\dfrac36}=□", "$k$ は正なので、"],
      [["\\dfrac{\\sqrt6+\\sqrt2}2", "\\dfrac{\\sqrt6+1}2", "\\sqrt6+\\sqrt2", "分子と分母に $\\sqrt2$ を掛けます。"], "a=\\dfrac{1+\\sqrt3}{\\sqrt2}=□", "$k$ の値を最初の二つの式に代入します。"],
      [["\\sqrt2", "2", "\\dfrac{\\sqrt2}2", "分母を有理化しましょう。"], "b=\\dfrac{2}{\\sqrt2}=□"],
      [5, "\\sin B=\\dfrac{b}{2R}=□", "次に、正弦定理で $\\sin B$ を求めます。"],
      [["45^\\circ", "135^\\circ", "30^\\circ", "正弦が同じ二つの角のうち、内角の和に合う方を選びます。"], "B=□", "$C=60^\\circ$ なので、$A+B=120^\\circ$ です。$B<120^\\circ$ を満たす角を選びましょう。"],
      [["75^\\circ", "105^\\circ", "65^\\circ", "内角の和から $B$ と $C$ を引きます。"], "A=180^\\circ-60^\\circ-45^\\circ=□"],
    ],
  },
  'math-trig-practice-practice-286-1': {
    revision: 4, count: 5,
    rows: [
      [["13:8:7", "7:8:13", "8:13:7", "与えられた等式の分母に注目しましょう。"], "a:b:c=□", "正弦定理より、三辺の比は向かい合う角の正弦の比に等しくなります。"],
      [["A", "B", "C", "比の最も大きな項はどの辺に対応しますか。"], "最大角は【】です。", "最も長い辺の向かい側にある角を求めます。"],
      [2, "\\cos A=□", "余弦定理では分子と分母の共通因数が約分できるので、辺の比をそのまま使えます。"],
      [3, "=□"],
      [4, "=□"],
      [["120^\\circ", "60^\\circ", "150^\\circ", "余弦が負なので、鈍角を選びます。"], "A=□"],
    ],
  },
  'math-trig-practice-practice-286-2': {
    revision: 4, count: 6,
    rows: [
      [["C", "A", "B", "三辺の比は $13:8:7$ です。"], "最小角は【】です。", "（1）の辺の比から、最も短い辺の向かい側の角に注目します。"],
      [1, "\\cos C=□", "まず、余弦定理に辺の比を代入します。"],
      [2, "=□"],
      [4, "\\sin C=□", "角 $C$ は三角形の内角なので、$\\sin C$ は正です。二乗の関係から正の平方根をとります。"],
      [5, "=□"],
      [["\\dfrac{7\\sqrt3}{23}", "\\dfrac{23}{7\\sqrt3}", "\\dfrac7{23}", "二つの分数の分母が等しいことを利用しましょう。"], "\\tan C=\\dfrac{\\sin C}{\\cos C}=\\dfrac{7\\sqrt3}{26}\\div\\dfrac{23}{26}=□", "正接は正弦を余弦で割って求めます。"],
    ],
  },
  'math-trig-practice-example-41-main': {
    revision: 4, count: 6, priorRevision: 5,
    rows: [
      [["3", "\\sqrt7", "2", "$AB$ は角 $C$ の向かい側にある辺 $c$ です。"], "AB=□", "$\\triangle ABC$ と $\\triangle ABM$ では角 $B$ が共通です。まず、$\\triangle ABC$ に余弦定理を使います。|$$\\cos B=\\dfrac{AB^2+BC^2-AC^2}{2AB\\cdot BC}|$AB$、$BC$、$AC$ の順に辺の長さを代入しましょう。"],
      [["\\sqrt7", "2", "3", "$BC$ は角 $A$ の向かい側にある辺 $a$ です。"], "BC=□"],
      [["2", "3", "\\sqrt7", "$AC$ は角 $B$ の向かい側にある辺 $b$ です。"], "AC=□"],
      [1, "\\cos B=\\dfrac{9+7-4}{6\\sqrt7}=□"],
      [2, "BM=\\dfrac{BC}{2}=□", "$M$ は辺 $BC$ の中点なので、$BM$ の長さは $BC$ の半分です。"],
      [["3", "2", "\\sqrt7", "$AB$ の長さは最初の三角形と同じです。"], "AB=□", "次に、$\\triangle ABM$ で $AM$ を求めます。余弦定理に $AB$、$BM$、$\\cos B$ の値を順に代入しましょう。"],
      [["\\dfrac{\\sqrt7}{2}", "\\sqrt7", "\\dfrac72", "$BC$ 全体ではなく、中点 $M$ までの長さを使います。"], "BM=□"],
      [["\\dfrac{2}{\\sqrt7}", "\\dfrac{1}{\\sqrt7}", "\\dfrac{\\sqrt7}{2}", "$\\angle ABM$ は $\\angle ABC$ と同じ角です。"], "\\cos B=□"],
      [4, "AM^2=9+\\dfrac74-6=□"],
      [5, "AM=□"],
      [6, "=□"],
    ],
  },
  'math-trig-practice-practice-287-am': {
    revision: 8, count: 7, priorRevision: 9,
    rows: [
      [["7", "6", "5", "$c$ は辺 $AB$ の長さです。"], "c=□", "中線 $AM$ を求めるため、$\\triangle ABC$ と $\\triangle ABM$ に共通する角 $B$ に注目します。まず、余弦定理で $\\cos B$ を求めます。分子に三辺の長さを代入しましょう。"],
      [["6", "5", "7", "$a$ は辺 $BC$ の長さです。"], "a=□"],
      [["5", "7", "6", "角 $B$ の向かい側にある辺の長さを使います。"], "b=□"],
      [1, "c^2+a^2-b^2=□"],
      [["60", "84", "110", "直前に求めた分子の値を使います。"], "c^2+a^2-b^2=□", "求めた値を分子に入れ、分母の $2ca$ には $c$、$a$ の順に代入します。"],
      [["7", "6", "5", "分母の $2$ の次に $c$ を入れます。"], "c=□"],
      [["6", "5", "7", "角 $B$ をはさむもう一方の辺は $BC$ です。"], "a=□"],
      [2, "\\cos B=□"],
      [["6", "7", "5", "$BC$ は辺 $a$ です。"], "BC=□", "$M$ は辺 $BC$ の中点です。"],
      [3, "BM=□"],
      [["7", "6", "5", "$AB$ は辺 $c$ です。"], "AB=□", "$\\triangle ABM$ に余弦定理を使います。$AB$、$BM$、$\\cos B$ の値を順に代入しましょう。"],
      [["3", "6", "2", "中点 $M$ までの長さを使います。"], "BM=□"],
      [["\\dfrac57", "\\dfrac67", "\\dfrac5{14}", "角 $B$ は最初の三角形と共通です。"], "\\cos B=□"],
      [5, "2AB\\cdot BM\\cos B=□"],
      [6, "AM^2=□"],
      [7, "AM=\\sqrt{28}=□"],
    ],
  },
  'math-trig-practice-practice-287-ad': {
    revision: 8, count: 7, priorRevision: 9,
    rows: [
      [["6", "7", "5", "分ける前の辺 $BC$ の長さを使います。"], "BC=□", "まず、$BD:DC=1:2$ を使って $BD$ を求めます。$BC$ の長さに、全体に対する $BD$ の割合を掛けます。"],
      [["1", "2", "3", "分子に入るのは比のうち $BD$ に対応する数です。"], "BD:DC=□:2"],
      [["2", "1", "3", "分母では、$BD$ と $DC$ に対応する二つの数を足します。"], "BD:DC=1:□"],
      [3, "BD=□"],
      [["7", "5", "6", "$AB$ は辺 $c$ です。"], "AB=□", "$D$ は辺 $BC$ 上にあるので、$\\angle ABD=\\angle ABC$ です。$\\triangle ABD$ に余弦定理を使い、$AB$、$BD$、（1）で求めた $\\cos B$ の値を順に代入しましょう。"],
      [["2", "3", "4", "点 $B$ から点 $D$ までの長さを使います。"], "BD=□"],
      [["\\dfrac57", "\\dfrac67", "\\dfrac5{14}", "（1）で求めた余弦の値を使います。"], "\\cos B=□"],
      [5, "2AB\\cdot BD\\cos B=□"],
      [6, "AD^2=□"],
      [7, "AD=□"],
    ],
  },
  'math-trig-practice-practice-288-main': {
    revision: 4, count: 6,
    rows: [
      [1, "\\angle  PBQ=180^\\circ-75^\\circ-75^\\circ=□", "$A$、$B$、$C$ は一直線上にあります。$B$ での二つの $75^\\circ$ を平角から引きます。"],
      [["30^\\circ", "60^\\circ", "45^\\circ", "三角形の内角の和を使います。"], "\\angle  BPC=180^\\circ-105^\\circ-45^\\circ=□", "$\\triangle PBC$ で $\\angle  PBC=180^\\circ-75^\\circ=105^\\circ$ です。"],
      [["100\\sqrt6", "100\\sqrt2", "50\\sqrt6", "$BP$ の対角は $45^\\circ$ です。"], "BP=100\\sqrt3\\cdot \\dfrac{\\sin45^\\circ}{\\sin30^\\circ}=□", "正弦定理で $BC$ から $BP$ を求めます。"],
      [["45^\\circ", "75^\\circ", "30^\\circ", "残りの二角を平角から引きます。"], "\\angle  AQB=180^\\circ-105^\\circ-30^\\circ=□", "同様に、$\\triangle ABQ$ では $\\angle  ABQ=105^\\circ$ です。"],
      [["200\\sqrt2", "400\\sqrt2", "200\\sqrt3", "$AB$ と $BQ$ の対角を対応させます。"], "BQ=400\\cdot \\dfrac{\\sin30^\\circ}{\\sin45^\\circ}=□"],
      [["120000", "60000", "80000", "$\\cos30^\\circ=\\dfrac{\\sqrt3}2$ を代入し、根号をまとめます。"], "2\\cdot 100\\sqrt6\\cdot 200\\sqrt2\\cos30^\\circ=□", "$\\triangle PBQ$ で、求めた二辺とその間の角を余弦定理に代入します。|$$PQ^2=BP^2+BQ^2-2BP\\cdot BQ\\cos30^\\circ|まず、余弦を含む項を計算します。"],
      [4, "PQ^2=60000+80000-120000=□"],
      [5, "PQ=□"],
      [6, "=□"],
    ],
  },
  'math-trig-practice-example-42-main': {
    revision: 3, count: 4,
    rows: [
      [1, "AH=AC\\sin60^\\circ=□", "$A$ から $BC$ に下ろした垂線の足を $H$ とします。まず、直角三角形 $AHC$ で高さを求めます。"],
      [["\\dfrac{(\\sqrt3+1)\\sqrt3}{2\\sqrt6}", "\\dfrac{2\\sqrt6}{(\\sqrt3+1)\\sqrt3}", "\\dfrac{\\sqrt3+1}{2\\sqrt6}", "$BC$ に高さ $AH$ を掛けます。"], "\\sin75^\\circ=\\dfrac{BC\\cdot AH}{AB\\cdot AC}=□", "$\\triangle ABH$ では $\\sin45^\\circ=\\dfrac{AH}{AB}$ です。これを正弦定理 $\\sin75^\\circ=\\dfrac{BC}{AC}\\sin45^\\circ$ に代入します。"],
      [["\\dfrac{\\sqrt6+\\sqrt2}4", "\\dfrac{\\sqrt6-\\sqrt2}4", "\\dfrac{\\sqrt3+1}4", "分母を有理化しましょう。"], "=□"],
      [3, "\\cos75^\\circ=□", "次に、$75^\\circ$ の向かい側の辺が $BC$ であることから、余弦定理を使います。"],
      [["\\dfrac{\\sqrt6-\\sqrt2}4", "\\dfrac{\\sqrt6+\\sqrt2}4", "\\dfrac{\\sqrt2-\\sqrt6}4", "$(\\sqrt3+1)^2$ を展開して分母を有理化します。"], "=□"],
    ],
  },
  'math-trig-practice-practice-289-main': {
    revision: 3, count: 2,
    rows: [
      [["\\dfrac{(1+\\sqrt3)\\sqrt2}4", "\\dfrac{(1+\\sqrt3)\\sqrt2}2", "\\dfrac{\\sqrt2}{1+\\sqrt3}", "$\\sin45^\\circ=\\dfrac{\\sqrt2}2$ を代入します。"], "\\sin105^\\circ=\\dfrac{BC\\sin45^\\circ}{AC}=□", "角 $A$ の向かい側は $BC$、角 $B$ の向かい側は $AC$ です。正弦定理で $\\sin A$ を求めましょう。"],
      [["\\dfrac{\\sqrt6+\\sqrt2}4", "\\dfrac{\\sqrt6-\\sqrt2}4", "\\dfrac{\\sqrt3+\\sqrt2}4", "分子を展開します。"], "=□"],
      [1, "$105^\\circ$ は鈍角なので、$\\cos105^\\circ$ の符号は【】です。"],
      [["\\dfrac{\\sqrt2-\\sqrt6}4", "\\dfrac{\\sqrt6-\\sqrt2}4", "-\\dfrac{\\sqrt6+\\sqrt2}4", "分子を展開し、符号も確かめます。"], "\\cos105^\\circ=\\dfrac{2+4-(1+\\sqrt3)^2}{4\\sqrt2}=□", "余弦定理に三辺の長さを代入します。"],
    ],
  },
  'math-trig-practice-practice-290-1': {
    revision: 3, count: 1,
    closing: "したがって、必ずしも $A=B$ とは限りません。",
    rows: [
      [["180^\\circ", "90^\\circ", "360^\\circ", "一方の角はもう一方の補角です。"], "A+B=□", "例えば、$30^\\circ$ と $150^\\circ$ では正弦の値が等しくなります。異なる二角の和に注目しましょう。"],
    ],
  },
  'math-trig-practice-practice-290-2': {
    revision: 3, count: 2,
    closing: "よって、$\\triangle ABC$ は二等辺三角形です。",
    rows: [
      [["<", "=", ">", "正の角を引いた結果を比べます。"], "A+B=180^\\circ-C\\,□\\,180^\\circ", "（1）より、$A=B$ または $A+B=180^\\circ$ です。三角形では $C>0^\\circ$ なので、"],
      [["b", "c", "b+c", "角 $B$ の向かい側の辺を確認しましょう。"], "a=□", "したがって $A=B$ です。等しい角の向かい側にある辺を比べましょう。"],
    ],
  },
  'math-trig-practice-example-43-1': {
    revision: 3, count: 2,
    closing: "よって、左辺と右辺は等しくなります。",
    rows: [
      [["b-c", "c-b", "b+c", "分母は共通です。"], "\\sin B-\\sin C=\\dfrac{□}{2R}", "正弦定理より、$\\sin A=\\dfrac{a}{2R}$ です。ほかの二つの正弦も同じように辺で表します。"],
      [["0", "\\dfrac{ab}{R}", "\\dfrac{bc}{R}", "分子を展開し、同じ積の符号を比べましょう。"], "\\text{左辺}=\\dfrac{a(b-c)+b(c-a)+c(a-b)}{2R}=□", "左辺の各項から $\\dfrac1{2R}$ をくくり出します。"],
    ],
  },
  'math-trig-practice-example-43-2': {
    revision: 3, count: 2,
    closing: "したがって、右辺と一致します。",
    rows: [
      [1, "ca\\cos B=ca\\cdot \\dfrac{c^2+a^2-b^2}{2ca}=□", "左辺を展開すると $ca\\cos B-bc\\cos A$ です。余弦定理でそれぞれの項を辺の長さで表します。"],
      [["\\dfrac{b^2+c^2-a^2}2", "\\dfrac{a^2+b^2-c^2}2", "\\dfrac{c^2+a^2-b^2}2", "角 $A$ の対辺は $a$ です。"], "bc\\cos A=□"],
      [2, "\\text{左辺}=□", "二つの式の差をとると、$c^2$ の項が消えます。"],
    ],
  },
  'math-trig-practice-practice-291-1': {
    revision: 3, count: 2,
    closing: "これに $\\sin C=\\dfrac{c}{2R}$ を掛けると $\\dfrac{c(a^2+b^2)}{4R^2}$ となり、左辺と一致します。",
    rows: [
      [["\\dfrac{a^2}{4R^2}", "\\dfrac{a^2}{2R^2}", "\\dfrac{4R^2}{a^2}", "分母も二乗します。"], "\\sin^2 A=\\left(\\dfrac{a}{2R}\\right)^2=□", "正弦定理で正弦を辺の長さと外接円の半径 $R$ で表します。"],
      [["\\dfrac{c(a^2+b^2)}{4R^2}", "\\dfrac{c(a+b)^2}{4R^2}", "\\dfrac{a^2+b^2}{4R^2}", "括弧の外の $c$ を掛けます。"], "\\text{左辺}=c\\left(\\dfrac{a^2}{4R^2}+\\dfrac{b^2}{4R^2}\\right)=□", "$\\sin B$ も同じように置き換え、分母をそろえます。"],
      [["\\dfrac{a^2+b^2}{2R}", "\\dfrac{a+b}{2R}", "\\dfrac{a^2+b^2}{4R^2}", "各辺とその対角の正弦の積を求めます。"], "a\\sin A+b\\sin B=□", "右辺では、まず括弧の中を整理します。"],
    ],
  },
  'math-trig-practice-practice-291-2': {
    revision: 3, count: 2,
    closing: "よって、右辺と一致します。",
    rows: [
      [["b^2+c^2-a^2", "a^2-b^2-c^2", "a^2+b^2-c^2", "角 $A$ の対辺の平方を引きます。"], "2bc\\cos A=□", "余弦定理を変形し、余弦を含む項を左辺に移します。"],
      [2, "\\text{左辺}=□", "同様に、ほかの二つの角についても書き出します。|$$2ca\\cos B=c^2+a^2-b^2|$$2ab\\cos C=a^2+b^2-c^2|三つの式を辺々加えて整理すると、"],
    ],
  },
  'math-trig-practice-example-44-main': {
    revision: 3, count: 2,
    closing: "辺の長さは正なので、$a=b$ の二等辺三角形です。",
    rows: [
      [["2b\\cos A", "2a\\cos B", "b\\cos A", "共通の分母を消します。"], "c=□", "三角形の形を調べるため、正弦定理で $\\sin C$ と $\\sin B$ を辺で表します。|$$\\dfrac{c}{2R}=2\\cos A\\cdot \\dfrac{b}{2R}|両辺に $2R$ を掛けると、"],
      [["\\dfrac{b^2+c^2-a^2}{2bc}", "\\dfrac{a^2+b^2-c^2}{2ab}", "\\dfrac{b^2+c^2-a^2}{bc}", "角 $A$ をはさむ二辺は $b,c$ です。"], "c=2b\\cdot □", "余弦定理から $\\cos A$ を求めて代入します。"],
      [["b^2", "c^2", "b^2+c^2", "同じ項を消して整理します。"], "a^2=□", "約分して両辺に $c$ を掛けると $c^2=b^2+c^2-a^2$ です。両辺から $c^2$ を引くと、"],
    ],
  },
  'math-trig-practice-practice-292-1': {
    revision: 3, count: 2,
    closing: "したがって、二等辺三角形です。",
    rows: [
      [["c^2", "bc", "a^2", "右辺に残る二つの因数を掛けます。"], "b^2=□", "正弦定理で $\\sin B$ と $\\sin C$ を置き換えます。|$$b\\cdot \\dfrac b{2R}=c\\cdot \\dfrac c{2R}|両辺に $2R$ を掛けると、"],
      [["c", "a", "2c", "正の平方根をとります。"], "b=□", "辺の長さは正なので、"],
    ],
  },
  'math-trig-practice-practice-292-2': {
    revision: 3, count: 2,
    closing: "したがって、$A$ が直角の直角三角形です。",
    rows: [
      [["2bc", "2ac", "2b^2", "右辺の $\\sin B$ を $\\dfrac{b}{2R}$ に置き換えます。"], "(a+b+c)(b+c-a)=□", "正弦定理で正弦を辺で表し、両辺に $2R$ を掛けます。"],
      [["(b+c)^2-a^2", "(b+c)^2+a^2", "b^2+c^2-a^2", "$(x+y)(x-y)=x^2-y^2$ を使います。"], "((b+c)+a)((b+c)-a)=□", "左辺で $b+c$ を一つのまとまりとみて、和と差の積の公式を使います。"],
      [["b^2+c^2", "b^2-c^2", "2bc", "残った項を移項します。"], "a^2=□", "$(b+c)^2$ を展開し、両辺から $2bc$ を引くと、"],
      [["90^\\circ", "60^\\circ", "45^\\circ", "辺 $a$ の向かい側の角を考えます。"], "A=□", "三平方の定理の逆より、"],
    ],
  },
  'math-trig-practice-practice-292-3': {
    revision: 3, count: 2,
    closing: "したがって、$A$ または $B$ が直角の直角三角形です。",
    rows: [
      [["b^2+c^2-a^2", "a^2+b^2-c^2", "c^2+a^2-b^2", "角 $A$ の対辺は $a$ です。"], "a\\cos A=\\dfrac{a(□)}{2bc}", "余弦定理で三つの余弦を辺の長さで表します。まず、最初の項に注目します。"],
      [["c^4", "c^2", "2c^4", "右辺の最後の項の符号に注意します。"], "a^4-2a^2b^2+b^4=□", "残りの項も同様に置き換え、両辺に $2abc$ を掛けて分母を消します。|$$a^2(b^2+c^2-a^2)+b^2(c^2+a^2-b^2)=c^2(a^2+b^2-c^2)|展開して両辺の $a^2c^2$ と $b^2c^2$ を消すと、"],
      [["a^2-b^2+c^2", "a^2+b^2-c^2", "a^2-b^2-c^2", "$a^2-b^2$ をひとまとまりとみましょう。"], "(a^2-b^2-c^2)(□)=0", "左辺を平方の形にまとめ、右辺を移項して平方差の公式を使います。|$$(a^2-b^2)^2-c^4=0"],
      [["90^\\circ", "45^\\circ", "60^\\circ", "三平方の定理の逆を使います。"], "A=□", "積が $0$ になる場合を分けます。最初の因数が $0$ なら $a^2=b^2+c^2$ なので、"],
      [["90^\\circ", "30^\\circ", "60^\\circ", "今度は辺 $b$ に向かい合う角を考えます。"], "B=□", "もう一方の因数が $0$ なら $b^2=a^2+c^2$ なので、"],
    ],
  },
  'math-trig-practice-practice-293-1': {
    revision: 4, count: 6,
    closing: "",
    rows: [
      [1, "角 $C$ をはさむ二辺は【】です。", "二辺とその間の角を使います。"],
      [2, "S=□"],
      [3, "\\sin30^\\circ=□"],
      [4, "\\frac12\\cdot6\\cdot5=□"],
      [5, "S=□", "求めた二つの値を面積の公式に代入します。"],
      [6, "=□"],
    ],
  },
  'math-trig-practice-practice-293-2': {
    revision: 4, count: 7,
    closing: "",
    rows: [
      [1, "角 $A$ をはさむ二辺は【】です。", "角 $A$ をはさむ辺を確認します。"],
      [2, "S=□"],
      [3, "180^\\circ-120^\\circ=□", "補角を使って正弦の値を求めます。"],
      [4, "\\sin120^\\circ=□"],
      [5, "\\frac12\\cdot2\\cdot3=□"],
      [6, "S=□", "面積の公式に代入すると、"],
      [7, "=□"],
    ],
  },
  'math-trig-practice-practice-293-3': {
    revision: 4, count: 4,
    rows: [
      [1, "B=180^\\circ-30^\\circ-15^\\circ=□", "まず、二辺にはさまれた角を求めます。"],
      [["\\dfrac{\\sqrt2}2", "\\dfrac12", "\\dfrac{\\sqrt3}2", "$135^\\circ$ の補角を考えます。"], "S=\\dfrac12 ac\\sin B=\\dfrac12\\sqrt2(\\sqrt3-1)\\cdot □", "角 $B$ をはさむ二辺は $a,c$ です。面積の公式に代入します。"],
      [4, "=□"],
    ],
  },
  'math-trig-practice-practice-293-4': {
    revision: 4, count: 4,
    rows: [
      [1, "A=\\frac{180^\\circ}{3}=□", "正三角形の一つの内角を求めます。"],
      [["\\dfrac{\\sqrt3}2", "\\dfrac12", "\\dfrac{\\sqrt2}2", "$60^\\circ$ の正弦を使います。"], "S=\\dfrac12\\cdot 3\\cdot 3\\sin60^\\circ=\\dfrac92\\cdot □", "二辺の長さとその間の角を面積の公式に代入します。"],
      [4, "=□"],
    ],
  },
  'math-trig-practice-practice-294-1': {
    revision: 5, count: 15,
    closing: "",
    rows: [
      [1, "\\cos A=□", "三辺の長さから $\\cos A$ を求め、面積の公式に必要な $\\sin A$ を計算します。"],
      [2, "6^2+7^2-3^2=□", "余弦定理の分子と分母に三辺の長さを代入します。"],
      [3, "2\\cdot6\\cdot7=□"],
      [4, "\\cos A=□"],
      [5, "=□"],
      [6, "\\sin^2 A=□", "正弦と余弦の二乗の関係を使います。"],
      [7, "\\left(\\frac{19}{21}\\right)^2=□"],
      [8, "\\sin^2 A=1-\\dfrac{361}{441}=□"],
      [9, "角 $A$ は三角形の内角なので、$\\sin A$ の符号は【】です。"],
      [10, "\\sin A=□"],
      [11, "=□"],
      [12, "S=□", "辺 $b,c$ とその間の角から面積を求めます。"],
      [13, "\\frac12\\cdot6\\cdot7=□"],
      [14, "S=□"],
      [15, "=□"],
    ],
  },
  'math-trig-practice-practice-294-2': {
    revision: 5, count: 16,
    closing: "",
    rows: [
      [2, "6^2+4^2-8^2=□", "（1）と同じように、余弦定理の分子と分母を計算します。"],
      [3, "2\\cdot6\\cdot4=□"],
      [4, "\\cos A=\\dfrac{b^2+c^2-a^2}{2bc}=□"],
      [5, "=□"],
      [6, "したがって、角 $A$ は【】です。"],
      [9, "\\sin^2 A=1-\\left(-\\dfrac14\\right)^2=1-\\dfrac1{16}=□", "余弦が負でも、三角形の内角の正弦は正です。二乗の関係を使います。"],
      [11, "\\sin A=□"],
      [12, "=□"],
      [15, "S=\\dfrac12 bc\\sin A=□", "面積の公式に代入します。"],
      [16, "=□"],
    ],
  },
  'math-trig-practice-practice-295-1': {
    revision: 4, count: 4,
    rows: [
      [1, "h=□", "$AB$ を底辺とし、辺 $BC$ と角 $B$ から高さ $h$ を求めます。"],
      [2, "=□"],
      [3, "S=AB\\cdot h=□", "底辺の長さと高さを掛けます。"],
      [4, "=□"],
    ],
  },
  'math-trig-practice-practice-295-2': {
    revision: 4, count: 5,
    rows: [
      [1, "A=180^\\circ-135^\\circ=□", "$AB$ を底辺とします。平行四辺形の隣り合う角の和は $180^\\circ$ です。"],
      [2, "h=□", "辺 $AD$ と角 $A$ を使って高さを求めます。"],
      [3, "=□"],
      [4, "S=AB\\cdot h=□"],
      [5, "=□"],
    ],
  },
  'math-trig-practice-practice-296-1': {
    revision: 4, count: 7,
    rows: [
      [1, "角の二等分線より、$\\angle  BAD$ と $\\angle  DAC$ は【】です。"],
      [["AB+AC", "AB-AC", "AB+BC", "二つの面積に共通する $AD$ と正弦をくくります。"], "S_{ABC}=\\dfrac12(□)AD\\sin60^\\circ", "$\\triangle ABD$ と $\\triangle ACD$ の面積を足します。|$$S_{ABC}=\\dfrac12 AB\\cdot AD\\sin60^\\circ+\\dfrac12 AC\\cdot AD\\sin60^\\circ|共通因数をくくると、"],
      [3, "S_{ABC}=□", "一方、$AB$、$AC$ とその間の角からも面積を求められます。"],
      [4, "=□"],
      [5, "=□"],
      [6, "3\\sqrt3=□", "面積を二通りに表した式を等しくおきます。"],
      [7, "AD=3\\cdot \\dfrac47=□", "両辺を $\\sqrt3$ で割ると $3=\\dfrac74 AD$ です。"],
    ],
  },
  'math-trig-practice-practice-296-2': {
    revision: 4, count: 7,
    rows: [
      [1, "角の二等分線より、$\\angle  BAD$ と $\\angle  DAC$ は【】です。"],
      [3, "S_{ABC}=□", "まず、$AB$、$AC$ とその間の角から面積を求めます。"],
      [4, "=□"],
      [5, "=□"],
      [6, "\\frac{75\\sqrt3}2=□", "（1）と同様に、二つの面積の和を表す式 $\\dfrac12(AB+AC)AD\\sin30^\\circ$ に代入します。"],
      [7, "AD=\\dfrac{75\\sqrt3}2\\cdot \\dfrac4{25}=□", "右辺は $\\dfrac{25}4 AD$ なので、"],
    ],
  },
  'math-trig-practice-practice-297-1': {
    revision: 4, count: 4,
    rows: [
      [1, "与えられた角を使うために、対角線【】を引きます。"],
      [2, "S_{ABD}=\\dfrac12\\cdot 1\\cdot \\sqrt2\\sin135^\\circ=□", "対角線で分けた二つの三角形に面積の公式を使います。"],
      [3, "S_{BCD}=\\dfrac12\\cdot 3\\cdot \\sqrt2\\sin45^\\circ=□"],
      [4, "S=S_{ABD}+S_{BCD}=□"],
    ],
  },
  'math-trig-practice-practice-297-2': {
    revision: 4, count: 9,
    rows: [
      [["-\\dfrac12", "\\dfrac12", "-\\dfrac{\\sqrt3}2", "鈍角の余弦は負です。"], "AC^2=3^2+5^2-2\\cdot 3\\cdot 5\\cos120^\\circ=34-30\\cdot (□)", "対角線 $AC$ を引き、まず $\\triangle ABC$ に余弦定理を使います。"],
      [2, "=□"],
      [4, "AC=\\sqrt{49}=□"],
      [5, "\\cos D=\\dfrac{4^2+5^2-7^2}{2\\cdot 4\\cdot 5}=□", "次に、$\\triangle ADC$ にも共通の辺 $AC$ を使い、角 $D$ の余弦を求めます。"],
      [6, "\\sin D=□", "内角の正弦は正です。"],
      [7, "=□"],
      [["\\dfrac{15\\sqrt3}4", "\\dfrac{15\\sqrt3}2", "\\dfrac{15}4", "補角の正弦を使います。"], "S_{ABC}=\\dfrac12\\cdot 3\\cdot 5\\sin120^\\circ=□", "それぞれの三角形の面積を求めて足します。"],
      [["4\\sqrt6", "2\\sqrt6", "8\\sqrt6", "求めた $\\sin D$ を代入します。"], "S_{ADC}=\\dfrac12\\cdot 4\\cdot 5\\sin D=□"],
      [9, "S=S_{ABC}+S_{ADC}=□"],
    ],
  },
  'math-trig-practice-practice-298-main': {
    revision: 4, count: 8,
    rows: [
      [1, "D=180^\\circ-60^\\circ=□", "円に内接する四角形の向かい合う角の和は $180^\\circ$ です。"],
      [2, "AC^2=□", "$\\triangle ABC$ で余弦定理を使います。"],
      [3, "=□"],
      [["x^2+x+1", "x^2-x+1", "x^2+2x+1", "積の項の符号に注意します。"], "13=x^2+1-2x\\cos120^\\circ=□", "$AD=x$ とおきます。$\\triangle ADC$ でも同じ対角線 $AC$ について余弦定理を使います。"],
      [["(x-3)(x+4)", "(x+3)(x-4)", "(x-2)(x+6)", "積が $-12$、和が $1$ になる二数を探します。"], "□=0", "左辺の $13$ を移項し、因数分解します。|$$x^2+x-12=0"],
      [6, "AD=□", "辺の長さは正なので、"],
      [7, "S=\\dfrac12(AB\\cdot BC+AD\\cdot CD)\\sin B=□", "$\\sin D=\\sin B$ なので、二つの三角形の面積をまとめて計算できます。"],
      [8, "=□"],
    ],
  },
  'math-trig-practice-example-45-1': {
    revision: 4, count: 6,
    rows: [
      [["-\\cos B", "\\cos B", "\\sin B", "補角の余弦は元の余弦と符号が逆になります。"], "\\cos D=□", "対角線 $AC$ を引きます。円に内接する四角形では $B+D=180^\\circ$ なので、"],
      [["20-16\\cos B", "20+16\\cos B", "20-8\\cos B", "角 $B$ をはさむ二辺を掛けて二倍します。"], "AC^2=2^2+4^2-2\\cdot 2\\cdot 4\\cos B=□", "$\\triangle ABC$ と $\\triangle ADC$ で、それぞれ余弦定理を使います。"],
      [["13+12\\cos B", "13-12\\cos B", "13+6\\cos B", "$\\cos D$ を $\\cos B$ で表します。"], "AC^2=3^2+2^2-2\\cdot 3\\cdot 2\\cos D=□"],
      [2, "\\cos B=\\dfrac7{28}=□", "右辺どうしを等しくおき、余弦を含む項をまとめます。|$$20-16\\cos B=13+12\\cos B"],
      [3, "AC^2=□", "求めた値を $\\triangle ABC$ の式に戻すと、"],
      [4, "=□"],
      [5, "AC=□"],
      [6, "=□"],
    ],
  },
  'math-trig-practice-example-45-2': {
    revision: 3, count: 4,
    rows: [
      [1, "\\sin^2 B=1-\\left(\\dfrac14\\right)^2=□", "（1）の $\\cos B$ から、面積に必要な $\\sin B$ を求めます。"],
      [2, "\\sin B=□", "三角形の内角の正弦は正なので、"],
      [3, "S=□", "対角線 $AC$ で分けた二つの三角形の面積を足します。$B$ と $D$ は補角なので、$\\sin D=\\sin B$ です。"],
      [4, "=7\\cdot \\dfrac{\\sqrt{15}}4=□"],
    ],
  },
  'math-trig-practice-practice-299-1': {
    revision: 4, count: 6,
    rows: [
      [["25-24\\cos B", "25+24\\cos B", "25-12\\cos B", "二辺の積を二倍します。"], "AC^2=4^2+3^2-2\\cdot 4\\cdot 3\\cos B=□", "対角線 $AC$ を引き、$\\triangle ABC$ で余弦定理を使います。"],
      [["5+4\\cos B", "5-4\\cos B", "5+2\\cos B", "余弦の符号に注意しましょう。"], "AC^2=1^2+2^2-2\\cdot 1\\cdot 2\\cos D=□", "$\\triangle ADC$ では $D=180^\\circ-B$ なので、$\\cos D=-\\cos B$ を代入します。"],
      [2, "\\cos B=\\dfrac{20}{28}=□", "二つの式を等しくおくと、$25-24\\cos B=5+4\\cos B$ です。"],
      [3, "AC^2=□", "最初の式に代入します。"],
      [4, "=□"],
      [5, "AC=□"],
      [6, "=□"],
    ],
  },
  'math-trig-practice-practice-299-2': {
    revision: 4, count: 4,
    rows: [
      [1, "\\sin B=□", "（1）の結果から、内角 $B$ の正弦を求めます。"],
      [2, "=□"],
      [3, "S=□", "$B$ と $D$ は補角なので、$\\sin D=\\sin B$ です。対角線 $AC$ で分けた二つの三角形の面積を足します。"],
      [4, "=7\\cdot \\dfrac{2\\sqrt6}7=□"],
    ],
  },
  'math-trig-practice-example-46-main': {
    revision: 4, count: 5,
    rows: [
      [["12", "6", "24", "各辺を底辺にする三角形が一つずつできます。"], "三角形の個数は【】個です。", "中心とすべての頂点を結ぶと、合同な二等辺三角形に分かれます。"],
      [["30^\\circ", "60^\\circ", "15^\\circ", "一周を三角形の個数で割ります。"], "一つの中心角は【】です。"],
      [2, "s=□", "半径を二辺とする三角形一つの面積を $s$ とします。"],
      [3, "=□"],
      [4, "S=□", "三角形の面積をすべて足すと、"],
      [5, "=□"],
    ],
  },
  'math-trig-practice-practice-300-inscribed': {
    revision: 4, count: 5,
    rows: [
      [["1", "2", "\\sqrt3", "正三角形では三辺の長さが等しくなります。"], "一辺の長さは【】です。", "中心とすべての頂点を結びます。中心角は $360^\\circ\\div6=60^\\circ$ です。二辺が半径で、その間の角が $60^\\circ$ なので、各三角形は正三角形です。"],
      [2, "s=□", "三角形一つの面積を $s$ とします。"],
      [3, "=□"],
      [4, "S=□", "正六角形の面積はその $6$ 倍です。"],
      [5, "=□"],
    ],
  },
  'math-trig-practice-practice-300-circumscribed': {
    revision: 4, count: 4,
    rows: [
      [["1\\cdot \\tan30^\\circ", "1\\cdot \\sin30^\\circ", "1\\cdot \\tan60^\\circ", "半径が直角三角形の隣辺になります。"], "一辺の半分を $x$ とすると、$x$ は【】です。", "円の中心と隣り合う二頂点を結びます。接点に引いた半径は、中心角 $60^\\circ$ を二等分します。"],
      [2, "2x=2\\tan30^\\circ=□", "接点は一辺の中点です。一辺の長さは、"],
      [3, "S=□", "高さが半径に等しい三角形が六つあるので、"],
      [4, "=□"],
    ],
  },
  'math-trig-practice-practice-301-inscribed': {
    revision: 3, count: 2,
    rows: [
      [["\\dfrac{360^\\circ}n", "\\dfrac{180^\\circ}n", "\\dfrac{360^\\circ}{n-1}", "中心のまわりの角は合わせて $360^\\circ$ です。"], "一つの中心角は【】です。", "中心と各頂点を結び、合同な $n$ 個の三角形に分けます。"],
      [["\\dfrac12r^2\\sin\\dfrac{360^\\circ}n", "r^2\\sin\\dfrac{360^\\circ}n", "\\dfrac12r^2\\sin\\dfrac{180^\\circ}n", "二辺とその間の角を使います。"], "s=□", "中心角をはさむ二辺はどちらも半径 $r$ です。三角形一つの面積を $s$ とすると、"],
      [2, "S=ns=□"],
    ],
  },
  'math-trig-practice-practice-301-circumscribed': {
    revision: 3, count: 2,
    rows: [
      [["r\\tan\\dfrac{180^\\circ}n", "r\\sin\\dfrac{180^\\circ}n", "r\\tan\\dfrac{360^\\circ}n", "この角の隣辺は半径です。"], "一辺の半分を $x$ とすると、$x$ は【】です。", "中心から一辺の両端と接点に線を引きます。接点に引いた半径は中心角を二等分するので、直角三角形の中心側の角は $\\dfrac{180^\\circ}{n}$ です。"],
      [2, "S=n\\cdot \\dfrac12\\cdot 2x\\cdot r=□", "底辺 $2x$、高さ $r$ の三角形が $n$ 個あります。"],
    ],
  },
  'math-trig-practice-practice-302-1': {
    revision: 5, count: 17,
    closing: "",
    rows: [
      [1, "\\cos A=□", "内接円の半径を求めるため、まず面積を計算します。余弦定理より、"],
      [2, "5^2+6^2-4^2=□", "分子に三辺の長さを代入します。"],
      [3, "\\cos A=□"],
      [4, "=□"],
      [5, "\\sin^2 A=□", "正弦と余弦の二乗の関係を使います。"],
      [6, "=□"],
      [7, "角 $A$ は三角形の内角なので、$\\sin A$ の符号は【】です。"],
      [8, "\\sin A=□"],
      [9, "=□"],
      [10, "S=□", "二辺とその間の角から面積を求めます。"],
      [11, "=□"],
      [12, "=□"],
      [13, "s=□", "半周長を $s$ とします。"],
      [14, "=□"],
      [15, "r=□", "内心と三頂点を結ぶと、高さがすべて $r$ の三角形に分かれるので、$S=rs$ です。"],
      [16, "=□"],
      [17, "=□"],
    ],
  },
  'math-trig-practice-practice-302-2': {
    revision: 5, count: 15,
    closing: "",
    rows: [
      [1, "a^2=□", "余弦定理で残りの一辺を求めます。"],
      [2, "\\cos120^\\circ=□"],
      [3, "-2\\cdot7\\cdot8\\cdot\\left(-\\frac12\\right)=□", "与えられた辺の長さと余弦の値を代入します。"],
      [4, "a^2=7^2+8^2+56=□"],
      [5, "a=□"],
      [6, "=□"],
      [7, "\\sin120^\\circ=□", "次に、補角を使って正弦の値を求めます。"],
      [8, "=□"],
      [9, "S=□", "面積と半周長を求め、（1）と同じ関係を使います。"],
      [10, "=□"],
      [11, "s=□"],
      [12, "=□"],
      [14, "r=\\dfrac Ss=□"],
      [15, "=□"],
    ],
  },
  'math-trig-practice-practice-303-main': {
    revision: 4, count: 7,
    closing: "",
    rows: [
      [1, "共通の底辺を【】とします。", "対角線に沿って四角形を二つの三角形に分けます。"],
      [2, "AP=□", "$A,C$ から直線 $BD$ に下ろした垂線の足をそれぞれ $P,Q$ とします。対頂角は等しいので、$\\angle  AOB=\\angle  COD=45^\\circ$ です。"],
      [3, "CQ=□"],
      [4, "AO+CO=□", "二つの高さの和は $(AO+CO)\\sin45^\\circ$ と表せます。"],
      [5, "S=\\dfrac12 BD\\cdot (AP+CQ)=□", "共通の底辺と高さの和を使います。"],
      [6, "\\sin45^\\circ=□"],
      [7, "S=14\\cdot \\dfrac{\\sqrt2}2=□"],
    ],
  },
  'math-trig-practice-practice-304-1': {
    revision: 10, count: 8,
    closing: "",
    rows: [
      [1, "C=□", "（1）三角形の内角の和を使います。"],
      [2, "\\sin C=□", "補角の正弦は等しいので、"],
      [3, "\\frac{a}{\\sin A}=□", "正弦定理で $a$ と $c$ を結びます。"],
      [4, "a=\\dfrac{c\\sin A}{\\sin C}=□", "両辺に $\\sin A$ を掛け、$\\sin C$ を置き換えます。"],
      [5, "S=□", "（2）角 $B$ をはさむ二辺で面積を表します。"],
      [8, "S=\\dfrac12 c\\cdot \\dfrac{c\\sin A}{\\sin(A+B)}\\cdot \\sin B=□", "（1）で求めた $a$ を代入し、一つの分数にまとめます。"],
    ],
  },
  'math-trig-practice-practice-305-1': {
    revision: 5, count: 9,
    closing: "",
    rows: [
      [1, "s=\\dfrac{3+5+6}2=□", "まず、半周長 $s$ を求めます。"],
      [2, "s-a=□", "ヘロンの公式 $S^2=s(s-a)(s-b)(s-c)$ に必要な三つの差を計算します。"],
      [3, "s-b=□"],
      [4, "s-c=□"],
      [5, "S^2=□", "それぞれの値を代入すると、"],
      [6, "=□"],
      [7, "$56$ の約数のうち、$1$ より大きい完全平方数は【】です。", "平方根を簡単にするため、平方数の因数を探します。"],
      [8, "S=□"],
      [9, "=□"],
    ],
  },
  'math-trig-practice-practice-305-2': {
    revision: 5, count: 9,
    closing: "",
    rows: [
      [1, "s=\\dfrac{2+3+4}2=□", "（1）と同じように、半周長と各辺との差を求めます。"],
      [2, "s-a=\\dfrac92-2=□"],
      [3, "s-b=\\dfrac92-3=□"],
      [4, "s-c=\\dfrac92-4=□"],
      [5, "S^2=□", "ヘロンの公式に代入します。"],
      [6, "=□"],
      [8, "S=□", "分子を $135=9\\cdot 15$ と分けて平方根を簡単にします。"],
      [9, "=□"],
    ],
  },
  'math-trig-practice-practice-306-1': {
    revision: 9, count: 10,
    closing: "",
    rows: [
      [1, "AC^2=AB^2+AD^2=6+3=□", "（1）各面の対角線を三平方の定理で求めます。"],
      [["3", "9", "\\sqrt3", "正の平方根をとります。"], "AC=\\sqrt9=□"],
      [2, "CF^2=BC^2+BF^2=3+1=□"],
      [["2", "4", "\\sqrt2", "正の平方根をとります。"], "CF=\\sqrt4=□"],
      [3, "FA^2=AB^2+BF^2=6+1=□"],
      [5, "\\cos\\angle ACF=□", "$\\triangle ACF$ で、角 $ACF$ の対辺は $FA$ です。余弦定理を使うと、"],
      [6, "=□"],
      [7, "\\angle ACF=□"],
      [8, "\\sin60^\\circ=□", "（2）$AC$、$CF$ とその間の角を面積の公式に代入します。"],
      [9, "\\frac12\\cdot AC\\cdot CF=□"],
      [10, "S=3\\cdot \\dfrac{\\sqrt3}2=□"],
    ],
  },
  'math-trig-practice-practice-307-1': {
    revision: 4, count: 8,
    rows: [
      [1, "BP=3\\cdot\\frac1{1+2}=□", "内分比を使って、辺 $BC$ を分けます。"],
      [["2", "1", "3", "全体から $BP$ を引きます。"], "PC=BC-BP=□"],
      [["\\dfrac12", "\\dfrac{\\sqrt3}2", "-\\dfrac12", "最後に掛けるのは $\\cos60^\\circ$ です。"], "AP^2=3^2+1^2-2\\cdot 3\\cdot 1\\cdot □", "正四面体の各面は正三角形です。$\\triangle ABP$ で $\\angle  ABP=60^\\circ$ を使います。"],
      [3, "=□"],
      [5, "AP=AQ=□", "$CQ=BP$ で $\\angle  ACQ=60^\\circ$ なので、$\\triangle ACQ$ でも同じ計算になります。"],
      [["5-2", "5+2", "5-4", "二辺の平方の和から、余弦を含む項を引きます。"], "PQ^2=2^2+1^2-2\\cdot 2\\cdot 1\\cos60^\\circ=□", "次に、面 $BCD$ の中で $\\triangle PCQ$ に余弦定理を使います。"],
      [7, "=□"],
      [8, "PQ=□"],
    ],
  },
  'math-trig-practice-practice-307-2': {
    revision: 4, count: 5,
    rows: [
      [1, "$\\triangle APQ$ で、$\\angle  PAQ$ の向かい側の辺は【】です。"],
      [2, "AP^2+AQ^2-PQ^2=□", "余弦定理の分子を計算します。"],
      [3, "=□"],
      [4, "\\cos\\angle  PAQ=□", "分母には、角をはさむ二辺の積の $2$ 倍を入れます。"],
      [5, "=□"],
    ],
  },
  'math-trig-practice-practice-307-3': {
    revision: 4, count: 4,
    rows: [
      [1, "\\sin\\angle PAQ=□", "（2）の余弦の値から正弦を求めます。三角形の内角なので、正の平方根をとります。"],
      [2, "=□"],
      [3, "S=\\dfrac12 AP\\cdot AQ\\sin\\angle  PAQ=□", "二辺 $AP,AQ$ とその間の角を面積の公式に代入します。"],
      [4, "=□"],
    ],
  },
  'math-trig-practice-example-47-1': {
    revision: 3, count: 2,
    rows: [
      [1, "S_{ABD}=\\dfrac12 AB\\cdot AD=□", "$\\triangle ABD$ を底面とすると、$AB$ と $AD$ は垂直です。"],
      [2, "V=\\dfrac13\\cdot \\dfrac{a^2}2\\cdot a=□", "高さは $AE=a$ です。三角錐の体積の公式に代入します。"],
    ],
  },
  'math-trig-practice-example-47-2': {
    revision: 3, count: 3,
    rows: [
      [1, "BD=DE=EB=\\sqrt{a^2+a^2}=□", "$BD$、$DE$、$EB$ はいずれも一辺 $a$ の正方形の対角線です。"],
      [2, "S=□", "三辺が等しいので、正三角形の面積の公式を使います。"],
      [3, "=□"],
    ],
  },
  'math-trig-practice-example-47-3': {
    revision: 3, count: 2,
    rows: [
      [["\\dfrac13 S\\cdot AI", "S\\cdot AI", "\\dfrac12 S\\cdot AI", "三角錐の体積の公式を使います。"], "V=□", "今度は $\\triangle BDE$ を底面とすると、高さは $AI$ です。底面積を $S$ とします。"],
      [["\\dfrac{\\sqrt3}3a", "\\sqrt3a", "\\dfrac{\\sqrt3}6a", "分子と分母を $a^2$ で割ります。"], "AI=\\dfrac{3V}S=\\dfrac{3\\cdot \\dfrac{a^3}6}{\\dfrac{\\sqrt3}2 a^2}=□", "$AI$ について解き、（1）、（2）の結果を代入します。"],
    ],
  },
  'math-trig-practice-practice-308-1': {
    revision: 4, count: 9,
    rows: [
      [1, "AD^2=AB^2-BD^2=□", "$\\triangle ADB$ は $AB$ を斜辺とする直角三角形です。"],
      [2, "=□"],
      [3, "=□"],
      [4, "AD=□"],
      [5, "=□"],
      [6, "CD^2=AC^2-AD^2=□", "次に、$AC$ が斜辺の直角三角形 $ADC$ で、先ほどの $AD^2$ を使います。"],
      [7, "=□"],
      [8, "CD=□"],
      [9, "=□"],
    ],
  },
  'math-trig-practice-practice-308-2': {
    revision: 4, count: 8,
    rows: [
      [1, "\\cos\\angle DBC=□", "$AD$ は平面 $BCD$ 上で交わる $DB$ と $DC$ の両方に垂直です。そこで、$\\triangle BCD$ を底面、$AD$ を高さとします。|まず、底面の三辺から余弦定理で $\\angle  DBC$ の余弦を求めます。"],
      [2, "=□"],
      [3, "\\sin\\angle DBC=□", "内角の正弦は正なので、"],
      [4, "=□"],
      [5, "S_{BCD}=□", "$BD$ と $BC$ の間の角を使って底面積を求めます。"],
      [6, "=□"],
      [7, "V=\\dfrac13 S_{BCD}\\cdot AD=□", "（1）で求めた高さ $AD$ を三角錐の体積の公式に代入します。"],
      [8, "=□"],
    ],
  },
  'math-trig-practice-practice-308-3': {
    revision: 4, count: 6,
    rows: [
      [1, "\\dfrac{AC}2=\\dfrac{2\\sqrt5}2=□", "$AB=BC$ なので、$B$ から $AC$ に下ろした垂線は $AC$ を二等分します。"],
      [2, "h^2=3^2-(\\sqrt5)^2=□", "高さを $h$ として、三平方の定理を使います。"],
      [3, "h=□"],
      [4, "=□"],
      [5, "S_{ABC}=□", "底辺 $AC$ と高さ $h$ を使います。"],
      [6, "=□"],
    ],
  },
  'math-trig-practice-practice-308-4': {
    revision: 4, count: 4,
    rows: [
      [["\\dfrac{3V}{S_{ABC}}", "\\dfrac{V}{3S_{ABC}}", "\\dfrac{3S_{ABC}}V", "両辺を $3$ 倍してから底面積で割ります。"], "h=□", "今度は $\\triangle ABC$ を底面とし、求める高さを $h$ とします。$V=\\dfrac13 S_{ABC}h$ を $h$ について解くと、"],
      [2, "h=□", "（2）の体積と（3）の底面積を代入します。"],
      [3, "=□"],
      [4, "=□"],
    ],
  },
  'math-trig-practice-practice-309-main': {
    revision: 4, count: 4,
    rows: [
      [["\\cos\\theta", "\\sin\\theta", "\\tan\\theta", "角 $\\theta$ に接する直角辺を求めます。"], "PH=a\\cdot □", "高さは $PH$ です。直角三角形 $APH$ で、斜辺 $PA=a$ と $\\angle  APH=\\theta$ を使います。"],
      [["\\sin\\theta", "\\cos\\theta", "\\tan\\theta", "角 $\\theta$ の向かい側の辺を求めます。"], "AH=a\\cdot □"],
      [2, "S=\\dfrac12\\cdot (2AH)^2=□", "$H$ は底面の中心なので、正方形の対角線はどちらも $2AH$ です。"],
      [3, "S=□", "$AH$ の式を代入すると、"],
      [4, "V=\\dfrac13 S\\cdot PH=\\dfrac13\\cdot 2a^2\\sin^2\\theta\\cdot a\\cos\\theta=□", "底面積と高さを三角錐の体積の公式に代入します。"],
    ],
  },
  'math-trig-practice-practice-310-main': {
    revision: 5, count: 25,
    closing: "底面では $AB^2+BC^2<CA^2$ なので、角 $B$ は鈍角です。外心 $H$ が三角形の外にあっても、$PH$ が高さになります。",
    rows: [
      [1, "\\cos A=□", "底面 $ABC$ の三辺から、余弦定理で $\\cos A$ を求めます。"],
      [2, "=□"],
      [3, "\\sin^2 A=□", "面積の公式に必要な $\\sin A$ を求めます。"],
      [4, "=□"],
      [5, "内角 $A$ に対して、$\\sin A$ の符号は【】です。"],
      [6, "\\sin A=□"],
      [7, "=□"],
      [8, "S=□", "底面積を $S$ とします。"],
      [9, "=□"],
      [10, "=□"],
      [12, "PA^2=PB^2=PC^2=□", "$P$ から底面を含む平面に垂線 $PH$ を下ろします。$H$ の位置を調べるため、三つの側辺を比べます。"],
      [13, "合同条件は、【】がそれぞれ等しいことです。", "$\\triangle PAH$、$\\triangle PBH$、$\\triangle PCH$ は直角三角形で、$PH$ が共通です。"],
      [14, "対応する辺の長さを比べると、【】です。"],
      [15, "2AH=□", "したがって、$H$ は $\\triangle ABC$ の外心です。$BC$ は角 $A$ の対辺なので、正弦定理より、"],
      [16, "AH=□", "両辺を $2$ で割り、先ほどの $\\sin A$ を代入します。"],
      [17, "=□"],
      [18, "PH^2=□", "直角三角形 $PAH$ で、三平方の定理から高さを求めます。"],
      [19, "\\left(\\frac8{\\sqrt{15}}\\right)^2=□"],
      [20, "PH^2=□"],
      [21, "=□"],
      [22, "PH=□"],
      [23, "V=□", "底面積と高さを体積の公式に代入します。"],
      [24, "=□"],
      [25, "=□"],
    ],
  },
  'math-trig-practice-practice-311-1': {
    revision: 4, count: 5,
    rows: [
      [["\\sqrt3", "\\dfrac{3\\sqrt3}2", "\\dfrac{\\sqrt3}2", "中線の長さの $\\dfrac23$ が $BG$ です。"], "BG=\\dfrac23\\cdot \\dfrac{\\sqrt3}2\\cdot 3=□", "まず、正四面体全体の体積を求めます。底面 $BCD$ の重心を $G$ とすると、$AG$ が高さです。|正三角形の重心は中線を頂点から $2:1$ に分けます。"],
      [1, "AG=□", "直角三角形 $ABG$ で三平方の定理を使います。"],
      [2, "=□"],
      [3, "S_{BCD}=\\dfrac{\\sqrt3}4\\cdot 3^2=□", "底面は一辺 $3$ の正三角形です。"],
      [4, "V_{ABCD}=\\dfrac13\\cdot \\dfrac{9\\sqrt3}4\\cdot \\sqrt6=□"],
      [5, "V_{OBCD}=\\dfrac14 V_{ABCD}=□", "$O$ と各頂点を結ぶと、底面積が等しく、高さがいずれも内接球の半径である四つの三角錐に分かれます。"],
    ],
  },
  'math-trig-practice-practice-311-2': {
    revision: 4, count: 5,
    rows: [
      [["\\dfrac{3V_{OBCD}}{S_{BCD}}", "\\dfrac{V_{OBCD}}{3S_{BCD}}", "\\dfrac{S_{BCD}}{3V_{OBCD}}", "体積を $3$ 倍し、底面積で割ります。"], "r=□", "球の中心 $O$ から面 $BCD$ までの距離が半径 $r$ です。$V_{OBCD}=\\dfrac13 S_{BCD}r$ を $r$ について解きます。"],
      [2, "r=\\dfrac{3\\cdot \\dfrac{9\\sqrt2}{16}}{\\dfrac{9\\sqrt3}4}=□", "（1）の体積と底面積を代入します。"],
      [["4\\pi  r^2", "\\pi  r^2", "2\\pi  r^2", "球の表面積は大円の面積の $4$ 倍です。"], "S=□", "この半径を使い、球の表面積と体積を順に求めます。"],
      [4, "=4\\pi \\left(\\dfrac{\\sqrt6}4\\right)^2=□"],
      [["\\dfrac43\\pi  r^3", "\\dfrac13\\pi  r^3", "4\\pi  r^3", "球の体積は表面積に $\\dfrac r3$ を掛けたものです。"], "V=□"],
      [5, "=\\dfrac43\\pi \\left(\\dfrac{\\sqrt6}4\\right)^3=□"],
    ],
  },
  'math-trig-practice-practice-312-1': {
    revision: 4, count: 8,
    rows: [
      [1, "s=\\frac{5+6+7}2=□", "底面の三角形の半周長を $s$ とし、ヘロンの公式で面積 $\\Delta$ を求めます。"],
      [2, "\\Delta=\\sqrt{s(s-5)(s-6)(s-7)}=□"],
      [3, "=□"],
      [4, "r=\\dfrac{\\Delta}s=□", "球の中心を通り底面に平行な断面では、球の大円が三角形に内接します。$\\Delta=rs$ より、"],
      [5, "=□"],
      [6, "r^2=\\left(\\dfrac{2\\sqrt6}3\\right)^2=□", "求めた半径を二乗しておきます。"],
      [7, "S=4\\pi  r^2=4\\pi \\cdot \\dfrac83=□", "球の表面積と体積の公式に代入します。"],
      [8, "V=\\dfrac43\\pi  r^3=\\dfrac43\\pi \\cdot \\dfrac83\\cdot \\dfrac{2\\sqrt6}3=□"],
    ],
  },
  'math-trig-practice-practice-312-2': {
    revision: 4, count: 4,
    rows: [
      [["\\dfrac{4\\sqrt6}3", "\\dfrac{2\\sqrt6}3", "4\\sqrt6", "（1）の半径を $2$ 倍します。"], "h=2r=2\\cdot \\dfrac{2\\sqrt6}3=□", "球が上下の底面に接するので、三角柱の高さ $h$ は球の直径です。"],
      [2, "S=□", "側面を開くと、高さ $h$、横の長さ $5+6+7=18$ の長方形になります。上下の底面も加えると、"],
      [3, "S=2\\cdot 6\\sqrt6+18\\cdot \\dfrac{4\\sqrt6}3=□", "（1）の底面積 $\\Delta$ と高さ $h$ を代入します。"],
      [4, "V=\\Delta h=6\\sqrt6\\cdot \\dfrac{4\\sqrt6}3=□"],
    ],
  },
  'math-trig-practice-practice-312-3': {
    revision: 3, count: 1,
    rows: [
      [1, "\\dfrac{32\\pi }3:36\\sqrt6=□", "（1）と（2）の表面積を、球、三角柱の順に並べます。両方を $\\dfrac43$ で割ると、"],
    ],
  },
  'math-trig-practice-practice-312-4': {
    revision: 3, count: 2,
    rows: [
      [1, "\\dfrac{64\\sqrt6\\pi }{27}:48=□", "球と三角柱の体積を同じ順に並べます。両方に $\\dfrac{27}{8\\sqrt6}$ を掛けて比を簡単にします。"],
      [2, "V=□", "（3）と同じ比になる理由を考えます。球の中心と三角柱の各頂点を結ぶと、高さがすべて $r$ の錐体に分かれます。三角柱の表面積を $S$ とすると、"],
    ],
  },
  'math-trig-practice-practice-313-main': {
    revision: 5, count: 13,
    closing: "",
    rows: [
      [1, "\\tan45^\\circ=□", "まず、地点 $B$ からの仰角を使います。"],
      [2, "BH=\\dfrac{50}{\\tan45^\\circ}=□", "$PH=50$、$\\tan45^\\circ=1$ を代入します。"],
      [3, "\\tan30^\\circ=\\dfrac{50}{□}", "次に、地点 $A$ からの仰角を使います。"],
      [4, "\\tan30^\\circ=□"],
      [5, "AH=□", "$AH$ について解くと、"],
      [6, "=□"],
      [7, "$AH$ と $BH$ の間の角は【】です。", "水平面上の三角形 $AHB$ に注目します。"],
      [8, "(50\\sqrt3)^2+50^2=□", "余弦定理 $AB^2=AH^2+BH^2-2AH\\cdot BH\\cos\\angle  BHA$ の各項に代入します。"],
      [9, "2\\cdot50\\sqrt3\\cdot50\\cos30^\\circ=□"],
      [10, "AB^2=□"],
      [11, "=□"],
      [12, "AB=□"],
      [13, "=□\\,\\mathrm{m}"],
    ],
  },
  'math-trig-practice-practice-314-main': {
    revision: 4, count: 7,
    rows: [
      [["h", "\\sqrt3h", "\\dfrac h{\\sqrt3}", "仰角の正接は高さを水平距離で割った値です。"], "AH=BH=\\dfrac h{\\tan45^\\circ}=□", "山頂 $D$ の真下を $H$、高さを $h$ とします。$A$ と $B$ からの仰角はともに $45^\\circ$ です。"],
      [["\\sqrt3h", "\\dfrac h{\\sqrt3}", "2h", "$\\tan30^\\circ=\\dfrac1{\\sqrt3}$ で割ります。"], "CH=\\dfrac h{\\tan30^\\circ}=□", "$C$ からの仰角は $30^\\circ$ です。"],
      [["\\dfrac{50}h", "\\dfrac{100}h", "\\dfrac h{50}", "分子の $h^2$ の項が消えます。"], "\\cos\\angle  BAH=\\dfrac{100^2+h^2-h^2}{2\\cdot 100h}=□", "$A$ から見ると $B,C$ は同じ方向にあるので、$\\angle  BAH=\\angle  CAH$ です。まず $\\triangle ABH$ で余弦定理を使います。"],
      [["\\dfrac{40000-2h^2}{400h}", "\\dfrac{40000+2h^2}{400h}", "\\dfrac{40000-h^2}{400h}", "分子の同類項をまとめます。"], "\\cos\\angle  CAH=\\dfrac{200^2+h^2-3h^2}{400h}=□", "$\\triangle ACH$ では、$AC=200$、$CH^2=3h^2$ です。"],
      [4, "2h^2=□", "二つの余弦を等しくおき、両辺に $400h$ を掛けます。|$$20000=40000-2h^2"],
      [5, "h^2=□"],
      [6, "h=□"],
      [7, "=□\\,\\mathrm m"],
    ],
  },
  'math-trig-practice-example-48-main': {
    revision: 4, count: 6,
    rows: [
      [["2\\pi ", "6\\pi ", "\\pi ", "底面の半径は $1$ です。"], "2\\pi \\cdot 3\\cdot \\dfrac x{360}=□", "円錐の側面を開くと、半径 $3$ の扇形になります。中心角を $x^\\circ$ とすると、弧の長さは底面の円周に等しいので、"],
      [["120", "60", "240", "底面の半径と母線の比を使います。"], "x=360\\cdot \\dfrac13=□", "両辺を $6\\pi $ で割り、$x$ を求めます。"],
      [3, "(AA')^2=□", "展開図で $A$ と $A'$ を結ぶ線分が最短です。長さ $3$ の二辺とその間の角 $120^\\circ$ を使います。"],
      [4, "=□"],
      [5, "AA'=□"],
      [6, "=□"],
    ],
  },
  'math-trig-practice-practice-315-main': {
    revision: 4, count: 10,
    rows: [
      [1, "OB=□", "円錐の高さと底面の半径を直角辺として、母線の長さを求めます。"],
      [2, "=□"],
      [3, "OP=\\dfrac{OB}2=□", "$P$ は母線 $OB$ の中点です。"],
      [["240^\\circ", "120^\\circ", "270^\\circ", "底面の半径と母線の長さを比べます。"], "360^\\circ\\cdot \\dfrac46=□", "側面を開くと、半径 $6$ の扇形になります。弧の長さと半径の比から中心角を求めます。"],
      [5, "\\angle  AOP=\\dfrac{240^\\circ}2=□", "$A,B$ は底面の直径の両端なので、対応する弧は扇形の弧の半分です。"],
      [["-\\dfrac12", "\\dfrac12", "-\\dfrac{\\sqrt3}2", "$120^\\circ$ は鈍角なので、余弦は負です。"], "AP^2=6^2+3^2-2\\cdot 6\\cdot 3\\cdot \\left(□\\right)", "展開図で $A$ と $P$ を結ぶ線分の長さを余弦定理で求めます。"],
      [7, "=□"],
      [8, "=□"],
      [9, "AP=□"],
      [10, "=□"],
    ],
  },
  'math-trig-practice-exercise-26-1': {
    revision: 4, count: 6,
    rows: [
      [1, "\\cos\\theta=□", "$s=\\sin\\theta$ とおき、与えられた和から $\\cos\\theta$ を表します。"],
      [["\\dfrac14", "\\dfrac12", "1", "定数項も二乗します。"], "2s^2-s+□=1", "これを $\\sin^2\\theta+\\cos^2\\theta=1$ に代入します。|$$s^2+\\left(\\dfrac12-s\\right)^2=1|括弧を展開すると、"],
      [["8s^2-4s-3", "8s^2-4s+3", "8s^2-8s-3", "右辺を移項し、定数項をまとめます。"], "□=0", "両辺を $4$ 倍して整理します。"],
      [["112", "80", "28", "負の数を引くので、二つの正の数の和になります。"], "D=(-4)^2-4\\cdot 8\\cdot (-3)=□", "解の公式を使います。まず、根号の中を計算します。"],
      [4, "s=\\dfrac{4\\pm \\sqrt{112}}{16}=□"],
      [6, "\\sin\\theta=□", "$0^\\circ\\le \\theta\\le 180^\\circ$ では $\\sin\\theta\\ge 0$ です。この範囲に合う解を選びます。"],
    ],
  },
  'math-trig-practice-exercise-26-2': {
    revision: 3, count: 2,
    rows: [
      [["\\dfrac12-\\sin\\theta", "\\sin\\theta-\\dfrac12", "1-\\sin\\theta", "両辺から $\\sin\\theta$ を引きます。"], "\\cos\\theta=□", "和の条件から $\\cos\\theta$ を表し、（1）の結果を代入します。"],
      [2, "=\\dfrac12-\\dfrac{1+\\sqrt7}4=□"],
    ],
  },
  'math-trig-practice-exercise-26-3': {
    revision: 3, count: 5,
    rows: [
      [1, "\\tan\\theta=□", "（1）、（2）で求めた正弦と余弦の比をとります。"],
      [2, "=□"],
      [3, "分母を有理化するために、分子と分母に【】を掛けます。"],
      [4, "(1-\\sqrt7)(1+\\sqrt7)=□", "和と差の積の公式で分母を計算します。"],
      [5, "\\tan\\theta=\\dfrac{(1+\\sqrt7)^2}{-6}=\\dfrac{8+2\\sqrt7}{-6}=□", "分子も展開して約分します。"],
    ],
  },
  'math-trig-practice-exercise-27-1': {
    revision: 3, count: 4,
    rows: [
      [1, "4(1-t^2)-4t-1=□", "$t=\\cos\\theta$ とおくと、$\\sin^2\\theta=1-t^2$ です。これを左辺に代入します。"],
      [["2t+3", "2t-3", "2t+1", "展開したときの一次の係数と定数項を比べます。"], "(2t-1)(□)=0", "両辺に $-1$ を掛けて、$4t^2+4t-3=0$ を因数分解します。"],
      [["\\dfrac12", "-\\dfrac12", "2", "両辺に $1$ を加えて $2$ で割ります。"], "2t-1=0\\quad\\Rightarrow\\quad t=□", "それぞれの因数を $0$ とおきます。"],
      [["-\\dfrac32", "\\dfrac32", "-\\dfrac23", "両辺から $3$ を引いて $2$ で割ります。"], "2t+3=0\\quad\\Rightarrow\\quad t=□"],
      [4, "\\theta=□", "$-1\\le \\cos\\theta\\le 1$ なので、$t=-\\dfrac32$ は除きます。$\\cos\\theta=\\dfrac12$ を満たす角を求めましょう。"],
    ],
  },
  'math-trig-practice-exercise-27-2': {
    revision: 4, count: 4,
    closing: "$$\\theta=30^\\circ,\\quad90^\\circ,\\quad150^\\circ",
    rows: [
      [["1-\\sin^2\\theta", "1+\\sin^2\\theta", "(1-\\sin\\theta)^2", "正弦と余弦の二乗の和を使います。"], "3(1-\\sin\\theta)=2(□)", "$\\cos^2\\theta=1-\\sin^2\\theta$ を右辺に代入します。"],
      [["2\\sin^2\\theta-3\\sin\\theta+1", "2\\sin^2\\theta+3\\sin\\theta+1", "2\\sin^2\\theta-3\\sin\\theta-1", "定数項は $3-2$ です。"], "□=0", "ここで $1-\\sin\\theta$ で割ると、$\\sin\\theta=1$ の場合が抜けてしまいます。展開して一方の辺にまとめます。"],
      [2, "□=0", "左辺を因数分解します。"],
      [["\\dfrac12", "-\\dfrac12", "2", "両辺に $1$ を加えます。"], "2\\sin\\theta-1=0\\quad\\Rightarrow\\quad\\sin\\theta=□", "それぞれの因数が $0$ になる場合を分けます。"],
      [["1", "-1", "0", "第2の因数だけに注目します。"], "\\sin\\theta-1=0\\quad\\Rightarrow\\quad\\sin\\theta=□"],
      [["30^\\circ", "45^\\circ", "60^\\circ", "正弦が $\\dfrac12$ となる鋭角です。"], "\\theta=□", "上半円で高さが $\\dfrac12$ の点は二つあります。まず鋭角を求めます。"],
      [["150^\\circ", "120^\\circ", "60^\\circ", "二つの角の和は $180^\\circ$ です。"], "\\theta=180^\\circ-30^\\circ=□", "もう一つはその補角です。"],
      [["90^\\circ", "0^\\circ", "180^\\circ", "正の $y$ 軸の方向です。"], "\\theta=□", "高さが $1$ の点は上半円の頂点だけです。"],
    ],
  },
  'math-trig-practice-exercise-29-1': {
    revision: 3, count: 2,
    rows: [
      [1, "2R=2\\cdot 15=□", "正弦定理で、辺 $BC$ とその対角 $A$ を結びます。"],
      [2, "\\sin A=\\dfrac{BC}{2R}=\\dfrac{10}{30}=□"],
    ],
  },
  'math-trig-practice-exercise-29-2': {
    revision: 4, count: 8,
    rows: [
      [1, "\\sin B=□", "辺 $AC$ の対角は $B$ です。三角形の内角なので、正の平方根をとります。"],
      [2, "=□"],
      [3, "AC=2R\\sin B=□", "正弦定理に外接円の半径と $\\sin B$ を代入します。"],
      [["24", "12", "18", "直径に $\\sin B$ を掛けます。"], "=□"],
      [5, "24^2=□", "次に、$AB=x$ とおき、角 $B$ について余弦定理を使います。"],
      [["x^2-12x-476", "x^2+12x-476", "x^2-12x+476", "定数項は $100-24^2$ です。"], "□=0", "展開して整理すると、"],
      [["512", "440", "488", "一次の係数の半分を二乗して加えます。"], "(x-6)^2=476+6^2=□", "両辺に $476$ を加え、平方完成します。"],
      [7, "x=6\\pm \\sqrt{512}=□"],
      [["6+16\\sqrt2", "6-16\\sqrt2", "16\\sqrt2-6", "二つの解の符号を比べます。"], "AB=□", "$AB$ は辺の長さなので、正の解を選びます。"],
    ],
  },
  'math-trig-practice-exercise-29-3': {
    revision: 3, count: 3,
    rows: [
      [1, "\\dfrac12 AB\\cdot AC=□", "（2）で求めた $AB$、$AC$ と、その間の角 $A$ を使います。"],
      [["\\dfrac13", "\\dfrac35", "\\dfrac45", "辺 $BC$ の対角の正弦を使います。"], "S=\\dfrac12 AB\\cdot AC\\sin A=12(6+16\\sqrt2)\\cdot □", "（1）の $\\sin A$ を掛けます。"],
      [3, "=□"],
    ],
  },
  'math-trig-practice-exercise-29-4': {
    revision: 4, count: 3,
    rows: [
      [1, "s=\\frac{10+24+6+16\\sqrt2}2=□", "内接円の半径を求めるため、（2）の結果から半周長 $s$ を計算します。"],
      [2, "r=\\dfrac Ss=□", "面積と半周長の関係 $S=rs$ に、（3）の面積を代入します。"],
      [["5-2\\sqrt2", "5+2\\sqrt2", "2\\sqrt2", "平方差の公式を使うために根号の項の符号を変えます。"], "分母を有理化するために分子と分母に【】を掛けます。", "分子と分母を $4$ で割ると、分母は $5+2\\sqrt2$ です。"],
      [3, "r=\\dfrac{(6+16\\sqrt2)(5-2\\sqrt2)}{25-8}=□"],
    ],
  },
  'math-trig-practice-exercise-30-main': {
    revision: 4, count: 12,
    rows: [
      [["\\dfrac13rS", "rS", "\\dfrac12rS", "各面を底面とする三角錐の体積を足します。"], "V=□", "球の中心と各頂点を結ぶと、高さがすべて $r$ の四つの三角錐に分かれます。表面積を $S$ とすると、"],
      [2, "S_{ABC}=□", "$AB^2+AC^2=BC^2$ より、$AB$ と $AC$ は垂直です。同様に $AD$ は $AB$ と $AC$ の両方に垂直です。"],
      [3, "=□"],
      [4, "V=□", "底面を $\\triangle ABC$ とすると、高さは $AD$ です。"],
      [5, "=□"],
      [6, "S_{BCD}=□", "残る面 $BCD$ は一辺 $6\\sqrt2$ の正三角形です。"],
      [7, "=□"],
      [8, "S=□", "面 $ABC$ と合同な面はほかに二つあります。四つの面積を足すと、"],
      [["18(3+\\sqrt3)", "18(1+\\sqrt3)", "18(3+3\\sqrt3)", "共通因数 $18$ をくくり出します。"], "=□"],
      [10, "r=□", "最初の式を $r$ について解き、体積と表面積を代入します。"],
      [11, "=□"],
      [12, "r=\\dfrac{6(3-\\sqrt3)}{9-3}=□", "約分した後、分子と分母に $3-\\sqrt3$ を掛けて有理化します。"],
    ],
  },
  'math-trig-practice-exercise-31-main': {
    revision: 4, count: 10,
    closing: "最大値は $\\theta=60^\\circ$ のとき $8$、最小値は $\\theta=180^\\circ$ のとき $-1$ です。",
    rows: [
      [1, "$0^\\circ\\le \\theta\\le 180^\\circ$ での $t$ の範囲は【】です。", "$t=\\cos\\theta$ とおきます。"],
      [2, "\\sin^2\\theta=□", "正弦と余弦の二乗の関係を使います。"],
      [3, "y=□"],
      [4, "=□"],
      [["\\dfrac12", "-\\dfrac12", "2", "展開したときの一次の項が $4t$ になるようにします。"], "y=-4\\left(t-□\\right)^2+8", "平方完成して、放物線の頂点を調べます。"],
      [6, "\\text{最大値}\\quad y\\left(\\dfrac12\\right)=□", "頂点は区間内にあり、放物線は上に凸なので、頂点で最大値をとります。"],
      [["60^\\circ", "30^\\circ", "120^\\circ", "余弦が正の角を考えます。"], "\\theta=□", "$\\cos\\theta=\\dfrac12$ より、"],
      [7, "y(1)=□", "最小値を求めるために、区間の両端での値を比べます。"],
      [8, "y(-1)=□"],
      [["-1", "1", "\\dfrac12", "小さい方の値に対応する端点を選びます。"], "t=□", "小さい方が最小値です。そのときの $t$ は、"],
      [["180^\\circ", "0^\\circ", "90^\\circ", "余弦が $-1$ になる角です。"], "\\theta=□", "$t=\\cos\\theta$ に戻すと、"],
    ],
  },
  'math-trig-practice-exercise-32-1': {
    revision: 3, count: 2,
    rows: [
      [["\\cos\\theta", "\\sin\\theta", "\\tan\\theta", "角 $B$ に接する直角辺を求めます。"], "BC=AB\\cos\\theta=□", "まず、直角三角形 $ABC$ で斜辺 $AB=1$ と角 $B=\\theta$ を使います。"],
      [["\\sin\\theta\\cos\\theta", "\\cos^2\\theta", "\\sin^2\\theta", "先ほどの $BC$ を代入します。"], "CD=BC\\sin\\theta=□", "次に、$\\triangle BCD$ では $BC$ が斜辺です。"],
      [["\\cos^2\\theta", "\\sin^2\\theta", "\\sin\\theta\\cos\\theta", "斜辺に角 $B$ の余弦を掛けます。"], "BD=BC\\cos\\theta=□"],
      [["\\cos^2\\theta+\\cos\\theta+\\sin\\theta\\cos\\theta", "\\sin^2\\theta+\\cos\\theta+\\sin\\theta\\cos\\theta", "\\cos^2\\theta+\\sin\\theta+\\sin\\theta\\cos\\theta", "求めた三つの項を一度ずつ足します。"], "\\ell_1=BC+CD+BD=□", "三辺を足すと、"],
    ],
  },
  'math-trig-practice-exercise-32-2': {
    revision: 3, count: 2,
    rows: [
      [["\\sin\\theta", "\\cos\\theta", "\\tan\\theta", "斜辺の長さは $1$ です。"], "AC=AB\\sin\\theta=□", "直角三角形 $ABC$ で角 $B$ の向かい側の辺を求めます。"],
      [["\\sin^2\\theta", "\\cos^2\\theta", "\\sin\\theta\\cos\\theta", "$AC$ に先ほどの値を代入します。"], "AD=AC\\sin\\theta=□", "$\\angle  CAD=90^\\circ-\\theta$ なので、$\\cos\\angle  CAD=\\sin\\theta$ です。"],
      [["\\sin^2\\theta+\\sin\\theta+\\sin\\theta\\cos\\theta", "\\cos^2\\theta+\\sin\\theta+\\sin\\theta\\cos\\theta", "\\sin^2\\theta+\\cos\\theta+\\sin\\theta\\cos\\theta", "共通の辺は $\\sin\\theta\\cos\\theta$ です。"], "\\ell_2=AC+AD+CD=□", "（1）で求めた共通の辺 $CD$ を使い、三辺を足します。"],
    ],
  },
  'math-trig-practice-exercise-32-3': {
    revision: 3, count: 4,
    rows: [
      [["\\dfrac49", "\\dfrac19", "\\dfrac29", "両辺を $2$ 倍します。"], "\\sin\\theta\\cos\\theta=□", "$\\triangle ABC$ の面積は $\\dfrac12\\sin\\theta\\cos\\theta=\\dfrac29$ なので、"],
      [["\\cos\\theta+\\sin\\theta+1", "\\cos\\theta+\\sin\\theta-1", "\\cos\\theta+\\sin\\theta", "最後の二項も同じ因数でくくります。"], "\\ell=(\\cos\\theta-\\sin\\theta)(□)", "二つの周長を引くと、共通の辺 $CD$ が消えます。|$$\\ell=\\cos^2\\theta-\\sin^2\\theta+\\cos\\theta-\\sin\\theta|平方差の公式を使い、共通因数をくくると、"],
      [["\\dfrac19", "\\dfrac{17}9", "\\dfrac59", "差の二乗では積の項を引きます。"], "(\\cos\\theta-\\sin\\theta)^2=1-2\\cdot \\dfrac49=□", "正弦と余弦の差と和をそれぞれ二乗し、先ほどの積を代入します。"],
      [["\\dfrac{17}9", "\\dfrac19", "\\dfrac{13}9", "和の二乗では積の項を足します。"], "(\\cos\\theta+\\sin\\theta)^2=1+2\\cdot \\dfrac49=□"],
      [["\\dfrac13", "-\\dfrac13", "\\dfrac19", "差は正です。"], "\\cos\\theta-\\sin\\theta=□", "$0^\\circ<\\theta<45^\\circ$ では $\\cos\\theta>\\sin\\theta>0$ です。どちらも正の平方根をとります。"],
      [["\\dfrac{\\sqrt{17}}3", "\\dfrac{17}3", "-\\dfrac{\\sqrt{17}}3", "分子と分母の平方根をとります。"], "\\cos\\theta+\\sin\\theta=□"],
      [4, "\\ell=\\dfrac13\\left(\\dfrac{\\sqrt{17}}3+1\\right)=□", "因数分解した式に戻すと、"],
    ],
  },
  'math-trig-practice-exercise-33-1': {
    revision: 3, count: 2,
    closing: "整数の角度では $34^\\circ\\le \\alpha\\le 49^\\circ$ です。",
    rows: [
      [["15\\tan\\alpha", "15\\sin\\alpha", "\\dfrac{15}{\\tan\\alpha}", "直角三角形 $PHQ$ で $\\dfrac{HQ}{PH}$ を考えます。"], "HQ=□", "上から見て、ボールの進路とゴール線との交点を $Q$ とします。$PH=15$ より、"],
      [1, "ボールが二本の柱の間を通る条件は【】です。", "柱までの距離はそれぞれ $10$ m と $17.5$ m です。柱に当たる場合は含みません。"],
      [["34^\\circ", "33^\\circ", "35^\\circ", "正接が下限を上回る方を選びます。"], "条件を満たす最小の整数の角度は【】です。", "各辺を $15$ で割ると $\\dfrac23<\\tan\\alpha<\\dfrac76$ です。三角比の表で境界の前後を比べます。|$$\\tan33^\\circ≈0.6494<\\dfrac23<0.6745≈\\tan34^\\circ"],
      [["49^\\circ", "50^\\circ", "48^\\circ", "正接が上限を下回る方を選びます。"], "最大の整数の角度は【】です。", "$$\\tan49^\\circ≈1.1504<\\dfrac76<1.1918≈\\tan50^\\circ"],
    ],
  },
  'math-trig-practice-exercise-33-2': {
    revision: 3, count: 4,
    closing: "ボールはゴールの上を通るので、ゴールに入りません。",
    rows: [
      [1, "15\\tan45^\\circ=□", "まず、上から見たときにゴール線を横切る位置を調べます。"],
      [["15\\sqrt2", "15", "\\dfrac{15\\sqrt2}2", "上から見た直角三角形の斜辺です。"], "d=\\dfrac{15}{\\cos45^\\circ}=□", "$10<15<17.5$ なので、左右の柱の間を通ります。次に、地面に沿った水平距離 $d$ を求めます。"],
      [["5\\sqrt6", "15\\sqrt6", "5\\sqrt2", "分母を有理化します。"], "h=d\\tan30^\\circ=15\\sqrt2\\cdot \\dfrac1{\\sqrt3}=□", "仰角 $30^\\circ$ を使い、ゴール線を通るときの高さ $h$ を求めます。"],
      [[">", "<", "=", "$\\sqrt6$ は $2$ より大きい数です。"], "h\\,□\\,2.5", "ゴールの高さ $2.5$ m と比べます。"],
    ],
  },
  'math-trig-practice-exercise-34-1': {
    revision: 10, count: 16,
    closing: "",
    rows: [
      [1, "最短経路を表す線分は【】です。", "正四面体の表面を展開します。展開図では、出発点と到着点を結ぶ直線が最短です。"],
      [2, "A_2A_1=4+4=□", "三角形 $A_2A_1M$ の辺の長さを調べます。正三角形の一辺は $4$、$M$ は $AD$ の中点です。"],
      [3, "A_1M=4+\\dfrac42=□"],
      [4, "$\\triangle A_2BP$ と $\\triangle A_2A_1M$ の相似比は【】です。", "$BP$ と $A_1M$ は平行なので、対応する辺の比を使います。"],
      [5, "BP=□"],
      [6, "=□"],
      [7, "S_{ABP}=□", "$\\triangle ABP$ の二辺とその間の角を面積の公式に代入します。"],
      [8, "=□"],
      [9, "\\angle A_2A_1M=□", "次に、最短経路の長さを余弦定理で求めます。"],
      [["\\dfrac12", "\\dfrac{\\sqrt3}2", "-\\dfrac12", "二辺の間の角の余弦を代入します。"], "A_2M^2=8^2+6^2-2\\cdot 8\\cdot 6\\cdot □"],
      [11, "=□"],
      [12, "A_2M=□"],
      [13, "=□"],
      [14, "$\\triangle A_1A_2M$ で、その角の対辺は【】です。", "最後に、展開図で $\\angle  BAP$ に対応する角に注目します。"],
      [15, "\\cos\\angle BAP=□", "余弦定理で、対辺の長さの平方を分子で引きます。"],
      [16, "=□"],
    ],
  },
}
