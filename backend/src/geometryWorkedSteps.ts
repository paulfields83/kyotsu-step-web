import type { PracticeQuestion } from './practiceSchema'

type Blank = PracticeQuestion['blanks'][number]
type Step = PracticeQuestion['solutionSteps'][number]
// A number preserves the original selection, feedback options and progress ID.
// New inputs are independent choices. #n repeats the nth input in this row,
// and | separates terms revealed as the student progresses.
type Input = number | [answer:string, alt:string, other:string, hint?:string]
type Row = [formula:string, inputs:Input[], introduction?:string]
type Lesson = {revision:number; count:number; ending?:string; rows:Row[]}

function inputBlank(id:string, [answer,alt,other,hint]: Exclude<Input, number>): Blank {
  const options = [answer,alt,other].map((v,i) => ({
    id:id+'-o'+i, label:'$'+v+'$', ...(i && hint ? {wrongReason:hint} : {}),
  }))
  return {id, stepId:id, prompt:'【1】', answerType:'single-choice', options,
    correctOptionIds:[options[0].id], ...(hint ? {hints:[hint]} : {}), explanation:options[0].label}
}

function intro(id:string, lines:string): Step['content'] {
  return lines.split('|').filter(Boolean).map((text,i) => text.startsWith('$$')
    ? {id:id+'-l'+i,type:'latex',latex:text.slice(2),display:'block'}
    : {id:id+'-t'+i,type:'text',text})
}

export function workedGeometry(q:PracticeQuestion):PracticeQuestion {
  const lesson = lessons[q.questionId]
  if (!lesson || q.revision !== lesson.revision || q.blanks.length !== lesson.count) return q
  const blanks: Blank[] = []
  const solutionSteps: Step[] = []
  for (const [r,[formula,inputs,lead='']] of lesson.rows.entries()) {
    for (const [j,input] of inputs.entries()) {
      const id = 'worked-'+(r+1)+'-'+(j+1)
      const b = typeof input === 'number' ? q.blanks[input-1] : inputBlank(id,input)
      const answer = b.options.find(o=>b.correctOptionIds.includes(o.id))!
      const mark = '【'+String.fromCodePoint(9312+blanks.length)+'】'
      const inline = formula.includes('【】')
      blanks.push({...b,stepId:id, prompt:inline?formula.replace('【】',mark):mark,
        formulaTemplate:inline?undefined:formula, explanation:answer.label})
      const prev = solutionSteps.at(-1)
      const note = b.hints?.[0] ?? '対応する値を代入し、式を整理します。'
      solutionSteps.push({id, blankIds:[b.id], dependsOn:prev?[prev.id]:[],
        basis:[], purpose:note, operation:note, content:j===0?intro(id,lead):[]})
    }
  }
  return {...q,blanks,solutionSteps,revision:q.revision+1,
    previousVersions:[...(q.previousVersions??[]),{questionId:q.questionId,revision:q.revision}],
    completionContent:lesson.ending === undefined ? q.completionContent : lesson.ending ? intro('worked-end',lesson.ending) : undefined,
    refreshFeedbackOnUpgrade:lesson.ending === undefined ? 'steps' : 'steps-and-ending'}
}

const lessons:Record<string,Lesson> = {
  'math-trig-practice-practice-288-main': {
    revision:5, count:9, rows:[
      ["\\angle  PBQ=180^\\circ-75^\\circ-75^\\circ=□", [1], "$A,B,C$ はこの順に一直線上にあります。点 $B$ で、平角から二つの $75^\\circ$ を引きます。"],
      ["\\angle  PBC=180^\\circ-75^\\circ=□", [["105^\\circ", "75^\\circ", "115^\\circ"]], "$BA$ と $BC$ は反対向きなので、$\\angle  PBA$ と $\\angle  PBC$ は補角です。"],
      ["\\angle  BPC=180^\\circ-105^\\circ-45^\\circ=□", [2], "$\\triangle PBC$ の内角の和を使います。"],
      ["BP=□\\cdot \\dfrac{\\sin □}{\\sin □}|=□", [["100\\sqrt3", "400", "100\\sqrt6"], ["45^\\circ", "30^\\circ", "105^\\circ", "分子は $BP$ の対角です。"], ["30^\\circ", "45^\\circ", "105^\\circ", "分母は $BC$ の対角です。"], 3], "$\\triangle PBC$ の外接円の半径を $R$ とします。正弦定理で各辺とその対角を対応させます。|$$\\dfrac{BP}{\\sin\\angle  PCB}=\\dfrac{BC}{\\sin\\angle  BPC}=\\dfrac{PC}{\\sin\\angle  PBC}=2R|最初の二つの比を使い、$BC$ の長さと二つの角を代入しましょう。"],
      ["\\angle  AQB=180^\\circ-105^\\circ-30^\\circ=□", [4], "$\\angle  ABQ$ も $75^\\circ$ の補角です。次は $\\triangle ABQ$ に注目します。"],
      ["BQ=□\\cdot \\dfrac{\\sin □}{\\sin □}|=□", [["400", "100\\sqrt3", "200"], ["30^\\circ", "45^\\circ", "105^\\circ"], ["45^\\circ", "30^\\circ", "105^\\circ"], 5], "同様に、$AB$ と $BQ$ をそれぞれの対角に対応させます。"],
      ["PQ^2=(□)^2+(□)^2|-2\\cdot #1\\cdot #2\\cos □", [["100\\sqrt6", "200\\sqrt2", "100\\sqrt3"], ["200\\sqrt2", "100\\sqrt6", "400"], ["30^\\circ", "45^\\circ", "75^\\circ"]], "$\\triangle PBQ$ では二辺とその間の角が分かったので、余弦定理を使います。|$$PQ^2=BP^2+BQ^2-2BP\\cdot BQ\\cos\\angle  PBQ|$BP$、$BQ$、$\\angle  PBQ$ の順に代入します。"],
      ["PQ^2=□+□-□|=□", [["60000", "10000", "600"], ["80000", "40000", "400"], 6, 7], "二辺の平方と、余弦を含む項をそれぞれ計算しましょう。"],
      ["PQ=\\sqrt{20000}=□", [9], "長さは正なので、正の平方根をとります。"],
    ],
  },
  'math-trig-practice-example-42-main': {
    revision:4, count:5, rows:[
      ["AH=AC\\sin C|=□\\sin □|=□", [["2", "\\sqrt6", "\\sqrt3+1"], ["60^\\circ", "45^\\circ", "75^\\circ"], 1], "$A$ から $BC$ に下ろした垂線の足を $H$ とします。まず、直角三角形 $AHC$ で高さを求めます。"],
      ["\\sin75^\\circ=\\dfrac{BC\\cdot AH}{AB\\cdot AC}|=\\dfrac{(□)\\cdot □}{□\\cdot □}|=□", [["\\sqrt3+1", "\\sqrt3", "\\sqrt6"], ["\\sqrt3", "\\sqrt6", "2"], ["\\sqrt6", "2", "\\sqrt3"], ["2", "\\sqrt6", "\\sqrt3+1"], 3], "$\\triangle ABC$ で正弦定理を使います。|$$\\dfrac{BC}{\\sin A}=\\dfrac{AC}{\\sin B}=\\dfrac{AB}{\\sin C}=2R|$\\triangle ABH$ では $\\sin B=AH/AB$ です。最初の二つの比にこれを代入し、分子は $BC,AH$、分母は $AB,AC$ の順に入れます。"],
      ["\\cos75^\\circ=\\dfrac{(□)^2+□^2-(□)^2}{2\\cdot #1\\cdot #2}|=□", [["\\sqrt6", "\\sqrt3+1", "2"], ["2", "\\sqrt6", "\\sqrt3+1"], ["\\sqrt3+1", "\\sqrt6", "2"], 5], "角 $A$ の対辺は $BC$ です。余弦定理に $AB,AC,BC$ の順で代入します。|$$\\cos A=\\dfrac{AB^2+AC^2-BC^2}{2AB\\cdot AC}"],
    ],
  },
  'math-trig-practice-practice-289-main': {
    revision:4, count:4, rows:[
      ["\\sin105^\\circ=\\dfrac{BC}{AC}\\sin45^\\circ|=\\dfrac{□}{□}\\cdot □|=□", [["1+\\sqrt3", "\\sqrt2", "2"], ["2", "\\sqrt2", "1+\\sqrt3"], ["\\dfrac{\\sqrt2}2", "\\dfrac12", "\\dfrac{\\sqrt3}2"], 2], "辺とその対角を対応させて、正弦定理を使います。|$$\\dfrac{BC}{\\sin A}=\\dfrac{AC}{\\sin B}=\\dfrac{AB}{\\sin C}=2R|$BC,AC$ と $\\sin45^\\circ$ の値を使います。"],
      ["$105^\\circ$ は鈍角なので、$\\cos105^\\circ$ の符号は【】です。", [3]],
      ["\\cos105^\\circ=\\dfrac{(□)^2+□^2-(□)^2}{2\\cdot #1\\cdot #2}|=□", [["\\sqrt2", "2", "1+\\sqrt3"], ["2", "\\sqrt2", "1+\\sqrt3"], ["1+\\sqrt3", "2", "\\sqrt2"], 4], "余弦定理に $AB,AC,BC$ の順に代入し、符号を確かめましょう。|$$\\cos A=\\dfrac{AB^2+AC^2-BC^2}{2AB\\cdot AC}"],
    ],
  },
  'math-trig-practice-example-43-1': {
    revision:4, count:2, rows:[
      ["\\sin B-\\sin C=\\dfrac{□}{2R}", [1], "正弦定理を使い、三つの正弦を辺の長さで表します。|$$\\dfrac{a}{\\sin A}=\\dfrac{b}{\\sin B}=\\dfrac{c}{\\sin C}=2R|$\\sin A=a/(2R)$ と同様に、最初の括弧を整理します。"],
      ["\\text{左辺}=\\dfrac{a(b-c)+b(c-a)+c(a-b)}{2R}=□", [2], "$1/(2R)$ をくくり出します。分子を展開し、$ab,bc,ca$ の項をそれぞれまとめます。"],
    ],
  },
  'math-trig-practice-example-43-2': {
    revision:4, count:3, ending:"$2$ で約分すると $a^2-b^2$ となり、右辺に一致します。", rows:[
      ["ca\\cos B=ca\\cdot \\dfrac{c^2+a^2-b^2}{2ca}=□", [1], "左辺を展開し、まず $ca\\cos B$ に余弦定理を使います。|$$\\cos B=\\dfrac{c^2+a^2-b^2}{2ca}"],
      ["bc\\cos A=\\dfrac{b^2+c^2-□^2}{2}", [["a", "b", "c"]], "次は角 $A$ の対辺の長さを使います。"],
      ["\\text{左辺}=\\dfrac{□}{2}", [["2a^2-2b^2", "a^2-b^2", "2a^2+2b^2"]], "二式の差をとると $c^2$ が消えます。分子の $a^2$ と $b^2$ をまとめます。"],
    ],
  },
  'math-trig-practice-practice-291-1': {
    revision:4, count:3, ending:"整理すると $\\dfrac{c(a^2+b^2)}{4R^2}$ となり、左辺と一致します。", rows:[
      ["\\sin^2 A=\\left(\\dfrac{a}{2R}\\right)^2=□", [1], "外接円の半径を $R$ とし、正弦定理で正弦を辺の長さに置き換えます。|$$\\dfrac{a}{\\sin A}=\\dfrac{b}{\\sin B}=\\dfrac{c}{\\sin C}=2R"],
      ["\\text{左辺}=c\\left(\\dfrac{a^2}{4R^2}+\\dfrac{b^2}{4R^2}\\right)=□", [2], "$\\sin B$ も同じように置き換え、分母をそろえます。"],
      ["a\\sin A+b\\sin B=□", [3], "右辺では、まず括弧の中を整理します。"],
      ["\\text{右辺}=\\dfrac{a^2+b^2}{2R}\\cdot □", [["\\dfrac{c}{2R}", "\\dfrac{2R}c", "\\dfrac{a}{2R}"]], "残る $\\sin C$ を辺で表して掛けると、左辺と同じ形になります。"],
    ],
  },
  'math-trig-practice-practice-291-2': {
    revision:4, count:2, ending:"$b^2,c^2$ の係数も同じなので、左辺は $a^2+b^2+c^2$ となり、右辺に一致します。", rows:[
      ["2bc\\cos A=□", [1], "最初の項は余弦定理 $a^2=b^2+c^2-2bc\\cos A$ を変形します。"],
      ["-1+1+1=□", [["1", "3", "-1"]], "同様に角 $B,C$ の項を表します。|$$2ca\\cos B=c^2+a^2-b^2|$$2ab\\cos C=a^2+b^2-c^2|三式を足します。$a^2$ の係数はどうなりますか。"],
    ],
  },
  'math-trig-practice-example-44-main': {
    revision:4, count:3, rows:[
      ["\\dfrac{□}{2R}=2\\cos A\\cdot \\dfrac{□}{2R}", [["c", "b", "a"], ["b", "c", "a"]], "正弦定理で $\\sin C$ と $\\sin B$ を辺の長さで表します。|$$\\dfrac{a}{\\sin A}=\\dfrac{b}{\\sin B}=\\dfrac{c}{\\sin C}=2R"],
      ["c=□", [1], "両辺に $2R$ を掛けます。"],
      ["c=2b\\cdot □", [2], "角 $A$ について余弦定理 $a^2=b^2+c^2-2bc\\cos A$ を使います。"],
      ["a^2=□", [3], "約分して両辺に $c$ を掛けると $c^2=b^2+c^2-a^2$ です。両辺から $c^2$ を引くと、"],
    ],
  },
  'math-trig-practice-practice-292-1': {
    revision:4, count:2, rows:[
      ["b\\cdot \\dfrac{□}{2R}=c\\cdot \\dfrac{□}{2R}", [["b", "a", "c"], ["c", "b", "a"]], "正弦定理で二つの正弦を辺の長さに置き換えます。|$$\\dfrac{a}{\\sin A}=\\dfrac{b}{\\sin B}=\\dfrac{c}{\\sin C}=2R"],
      ["b^2=□", [1], "両辺に $2R$ を掛けます。"],
      ["b=□", [2], "辺の長さは正なので、"],
    ],
  },
  'math-trig-practice-practice-292-2': {
    revision:4, count:4, rows:[
      ["(a+b+c)(b+c-a)=□", [1], "（1）と同様に正弦を辺で表します。|$$\\dfrac{a+b+c}{2R}(b+c-a)=2c\\cdot \\dfrac{b}{2R}|両辺に $2R$ を掛けて分母を消します。"],
      ["((b+c)+a)((b+c)-a)=□", [2], "左辺で $b+c$ を一つのまとまりとみて、和と差の積の公式を使います。"],
      ["a^2=□", [3], "$(b+c)^2$ を展開し、両辺から $2bc$ を引くと、"],
      ["A=□", [4], "三平方の定理の逆より、"],
    ],
  },
  'math-trig-practice-practice-292-3': {
    revision:4, count:5, rows:[
      ["a\\cos A=\\dfrac{a(□)}{2bc}", [1], "まず、余弦定理 $a^2=b^2+c^2-2bc\\cos A$ を使って、最初の項を表します。"],
      ["\\dfrac{2abc\\cdot a}{2bc}=□", [["a^2", "a", "bc"]], "分母を消すために両辺に $2abc$ を掛けます。最初の項で括弧の前に残る因数を求めます。"],
      ["a^4-2a^2b^2+b^4=□", [2], "残りの項も同様に置き換え、両辺に $2abc$ を掛けて分母を消します。|$$a^2(b^2+c^2-a^2)+b^2(c^2+a^2-b^2)=c^2(a^2+b^2-c^2)|展開して両辺の $a^2c^2$ と $b^2c^2$ を消すと、"],
      ["(a^2-b^2-c^2)(□)=0", [3], "左辺を平方の形にまとめ、右辺を移項して平方差の公式を使います。|$$(a^2-b^2)^2-c^4=0"],
      ["A=□", [4], "積が $0$ になる場合を分けます。最初の因数が $0$ なら $a^2=b^2+c^2$ なので、"],
      ["B=□", [5], "もう一方の因数が $0$ なら $b^2=a^2+c^2$ なので、"],
    ],
  },
  'math-trig-practice-practice-293-1': {
    revision:5, count:6, rows:[
      ["S=\\dfrac12\\cdot □\\cdot □\\cdot \\sin □", [["6", "5", "3"], ["5", "6", "3"], ["30^\\circ", "60^\\circ", "45^\\circ"]], "角 $C$ をはさむ二辺を使うと、面積は $S=\\dfrac12 ab\\sin C$ です。$a,b,C$ の順に代入します。"],
      ["\\sin30^\\circ=□", [3]],
      ["S=□\\cdot \\dfrac12|=□", [4, 6], "二辺の積の半分を計算して、正弦の値を掛けます。"],
    ],
  },
  'math-trig-practice-practice-293-2': {
    revision:5, count:7, rows:[
      ["180^\\circ-120^\\circ=□", [3], "今度は角 $A$ をはさむ二辺を使います。まず、補角を使って正弦を求めます。"],
      ["\\sin120^\\circ=□", [4]],
      ["S=\\dfrac12\\cdot □\\cdot □\\cdot □|=□", [["2", "3", "4"], ["3", "2", "6"], ["\\dfrac{\\sqrt3}2", "\\dfrac12", "-\\dfrac12"], 7], "$b,c$ と $\\sin A$ の値を順に代入します。"],
    ],
  },
  'math-trig-practice-practice-293-3': {
    revision:5, count:3, rows:[
      ["B=180^\\circ-30^\\circ-15^\\circ=□", [1], "まず、二辺にはさまれた角を求めます。"],
      ["S=\\dfrac12\\cdot □\\cdot (□)\\cdot □|=□", [["\\sqrt2", "2", "\\sqrt3"], ["\\sqrt3-1", "\\sqrt3+1", "\\sqrt2"], 2, 3], "角 $B$ をはさむ $a,c$ と $\\sin B$ を順に代入します。"],
    ],
  },
  'math-trig-practice-practice-293-4': {
    revision:5, count:3, rows:[
      ["A=\\frac{180^\\circ}{3}=□", [1], "正三角形の一つの内角を求めます。"],
      ["S=\\dfrac12\\cdot □^2\\cdot \\sin □|=\\dfrac92\\cdot □|=□", [["3", "6", "9"], ["60^\\circ", "30^\\circ", "120^\\circ"], 2, 3], "二辺の長さが等しいので、積は一辺の長さの二乗になります。"],
    ],
  },
  'math-trig-practice-practice-294-1': {
    revision:6, count:15, rows:[
      ["b^2+c^2-a^2=□^2+□^2-□^2|=□", [["6", "7", "3"], ["7", "3", "6"], ["3", "6", "7"], 2], "三辺の長さから余弦定理で $\\cos A$ を求めます。|$$\\cos A=\\dfrac{b^2+c^2-a^2}{2bc}|まず分子に $b,c,a$ の順で代入します。"],
      ["\\cos A=\\dfrac{□}{2\\cdot □\\cdot □}|=□", [["76", "84", "94"], ["6", "7", "3"], ["7", "3", "6"], 5], "分子の結果と、角 $A$ をはさむ $b,c$ を入れます。"],
      ["\\sin^2 A=1-\\cos^2 A|=1-\\Bigl(□\\Bigr)^2|=1-□|=□", [["\\dfrac{19}{21}", "\\dfrac{21}{19}", "\\dfrac{19}{42}"], 7, 8], "面積に必要な正弦を、正弦と余弦の二乗の関係から求めます。"],
      ["角 $A$ は三角形の内角なので、$\\sin A$ の符号は【】です。", [9]],
      ["\\sin A=□|=□", [10, 11]],
      ["S=\\dfrac12\\cdot □\\cdot □\\cdot □|=□", [["6", "7", "3"], ["7", "6", "3"], ["\\dfrac{4\\sqrt5}{21}", "\\dfrac{19}{21}", "\\dfrac{80}{441}"], 15], "面積の公式 $S=\\dfrac12 bc\\sin A$ に $b,c,\\sin A$ の順で代入します。"],
    ],
  },
  'math-trig-practice-practice-294-2': {
    revision:6, count:10, rows:[
      ["b^2+c^2-a^2=□^2+□^2-□^2|=□", [["6", "4", "8"], ["4", "6", "8"], ["8", "6", "4"], 1], "（1）と同様に、まず余弦定理の分子に $b,c,a$ の順で代入します。"],
      ["\\cos A=\\dfrac{□}{2\\cdot □\\cdot □}|=□", [["-12", "12", "48"], ["6", "8", "4"], ["4", "6", "8"], 4], "先ほどの分子と二辺 $b,c$ を入れ、約分します。"],
      ["したがって、角 $A$ は【】です。", [5]],
      ["\\sin^2 A=1-\\Bigl(□\\Bigr)^2|=□", [["-\\dfrac14", "\\dfrac14", "-\\dfrac1{16}", "角 $A$ の余弦を符号も含めて入れます。"], 6], "余弦の符号に注意して二乗します。"],
      ["\\sin A=□|=□", [7, 8], "三角形の内角なので、正の平方根をとります。"],
      ["S=\\dfrac12\\cdot □\\cdot □\\cdot □|=□", [["6", "8", "4"], ["4", "6", "8"], ["\\dfrac{\\sqrt{15}}4", "-\\dfrac14", "\\dfrac{15}{16}"], 10], "二辺 $b,c$ と $\\sin A$ を使って面積を求めます。"],
    ],
  },
  'math-trig-practice-practice-295-1': {
    revision:5, count:4, rows:[
      ["h=BC\\sin B|=□\\sin □|=□", [["5", "3", "8"], ["60^\\circ", "30^\\circ", "45^\\circ"], 2], "$AB$ を底辺とします。辺 $BC$ と角 $B$ から高さ $h$ を求めます。"],
      ["S=AB\\cdot h|=□\\cdot □|=□", [["3", "5", "8"], ["\\dfrac{5\\sqrt3}2", "\\dfrac52", "\\dfrac{3\\sqrt3}2"], 4], "底辺の長さと高さを掛けます。"],
    ],
  },
  'math-trig-practice-practice-295-2': {
    revision:5, count:5, rows:[
      ["A=180^\\circ-135^\\circ=□", [1], "$AB$ を底辺とします。平行四辺形の隣り合う角の和は $180^\\circ$ です。"],
      ["h=□\\sin □|=□", [["6", "4", "3"], ["45^\\circ", "135^\\circ", "90^\\circ"], 3], "今度は辺 $AD$ と角 $A$ から高さを求めます。"],
      ["S=□\\cdot □|=□", [["4", "6", "3"], ["3\\sqrt2", "2\\sqrt2", "6"], 5], "底辺 $AB$ と高さ $h$ を順に代入します。"],
    ],
  },
  'math-trig-practice-practice-296-1': {
    revision:5, count:7, rows:[
      ["\\angle  BAD=\\angle  DAC=\\dfrac{120^\\circ}2=□", [["60^\\circ", "30^\\circ", "90^\\circ"]], "角の二等分線なので、二つの角は等しくなります。"],
      ["S_{ABC}=\\dfrac12(□)AD\\sin60^\\circ", [2], "$\\triangle ABD$ と $\\triangle ACD$ の面積を足します。|$$S_{ABC}=\\dfrac12 AB\\cdot AD\\sin60^\\circ+\\dfrac12 AC\\cdot AD\\sin60^\\circ|共通因数をくくると、"],
      ["S_{ABC}=\\dfrac12\\cdot □\\cdot □\\cdot \\sin □|=6\\cdot □|=□", [["4", "3", "7"], ["3", "4", "7"], ["120^\\circ", "60^\\circ", "30^\\circ"], ["\\dfrac{\\sqrt3}2", "-\\dfrac12", "\\dfrac12"], 5], "一方、三角形全体の面積は $S_{ABC}=\\dfrac12 AB\\cdot AC\\sin A$ です。$AB,AC,A$ の順に代入します。"],
      ["3\\sqrt3=\\dfrac12(□+□)AD\\cdot □", [["4", "3", "7"], ["3", "4", "7"], ["\\dfrac{\\sqrt3}2", "\\dfrac12", "1"]], "二つの面積の和では半分の角を使います。$AB,AC$ の順で入れましょう。"],
      ["3=□\\,AD", [["\\dfrac74", "\\dfrac72", "\\dfrac47"]], "両辺を $\\sqrt3$ で割り、$AD$ の係数をまとめます。"],
      ["AD=3\\cdot \\dfrac47|=□", [7]],
    ],
  },
  'math-trig-practice-practice-296-2': {
    revision:5, count:6, rows:[
      ["\\angle  BAD=\\angle  DAC=\\dfrac{60^\\circ}2=□", [["30^\\circ", "60^\\circ", "15^\\circ"]], "（1）と同じように、二等分した角を求めます。"],
      ["S_{ABC}=\\dfrac12\\cdot □\\cdot □\\cdot \\sin □|=75\\cdot □|=□", [["10", "15", "25"], ["15", "10", "5"], ["60^\\circ", "30^\\circ", "120^\\circ"], ["\\dfrac{\\sqrt3}2", "\\dfrac12", "\\dfrac{\\sqrt2}2"], 4], "三角形全体には $AB,AC,A$ を順に代入します。"],
      ["\\dfrac{75\\sqrt3}2=\\dfrac12(□+□)AD\\cdot □|=□\\,AD", [["10", "15", "5"], ["15", "10", "25"], ["\\dfrac12", "\\dfrac{\\sqrt3}2", "1"], ["\\dfrac{25}4", "\\dfrac{25}2", "\\dfrac4{25}"]], "二つの面積の和にも $AB,AC$ を入れ、半分の角の正弦を掛けます。"],
      ["AD=\\dfrac{75\\sqrt3}2\\cdot \\dfrac4{25}=□", [6], "両辺を $AD$ の係数で割ります。"],
    ],
  },
  'math-trig-practice-practice-297-1': {
    revision:5, count:4, rows:[
      ["与えられた角を使うために、対角線【】を引きます。", [1]],
      ["S_{ABD}=\\dfrac12\\cdot □\\cdot □\\cdot \\sin □|=□", [["1", "3", "\\sqrt2"], ["\\sqrt2", "1", "3"], ["135^\\circ", "45^\\circ", "90^\\circ"], 2], "二つの三角形の面積を足します。まず $S_{ABD}=\\dfrac12 AB\\cdot AD\\sin A$ に $AB,AD,A$ の順で代入します。"],
      ["S_{BCD}=\\dfrac12\\cdot □\\cdot □\\cdot \\sin □|=□", [["3", "1", "\\sqrt2"], ["\\sqrt2", "1", "3"], ["45^\\circ", "135^\\circ", "90^\\circ"], 3], "次は $BC,CD,C$ の順で代入します。"],
      ["S=S_{ABD}+S_{BCD}=□", [4]],
    ],
  },
  'math-trig-practice-practice-297-2': {
    revision:5, count:9, rows:[
      ["AC^2=□^2+□^2|-2\\cdot #1\\cdot #2\\cdot (□)|=□", [["3", "5", "4"], ["5", "4", "3"], 1, 2], "対角線 $AC$ を引きます。$\\triangle ABC$ で余弦定理を使います。|$$AC^2=AB^2+BC^2-2AB\\cdot BC\\cos B|$AB,BC$ と $\\cos B$ を順に代入します。"],
      ["AC=\\sqrt{49}=□", [3]],
      ["\\cos D=\\dfrac{□^2+□^2-□^2}{2\\cdot #1\\cdot #2}|=□", [["4", "3", "5"], ["5", "7", "4"], ["7", "5", "4"], 4], "次は $\\triangle ADC$ で角 $D$ の余弦を求めます。$AD,CD,AC$ の順に代入します。"],
      ["\\sin D=□|=□", [5, 6], "内角の正弦は正です。"],
      ["S_{ABC}=\\dfrac12\\cdot □\\cdot □\\cdot □|=□", [["3", "4", "5"], ["5", "4", "3"], ["\\dfrac{\\sqrt3}2", "\\dfrac12", "-\\dfrac12"], 7], "二辺とその間の角を使います。まず $AB,BC$ と $\\sin B$ を代入します。"],
      ["S_{ADC}=\\dfrac12\\cdot □\\cdot □\\cdot □|=□", [["4", "3", "5"], ["5", "7", "4"], ["\\dfrac{2\\sqrt6}5", "-\\dfrac15", "\\dfrac15"], 8], "同様に $AD,CD$ と $\\sin D$ を代入します。"],
      ["S=S_{ABC}+S_{ADC}=□", [9]],
    ],
  },
  'math-trig-practice-practice-298-main': {
    revision:5, count:8, rows:[
      ["D=180^\\circ-60^\\circ=□", [1], "円に内接する四角形の向かい合う角の和は $180^\\circ$ です。"],
      ["AC^2=□^2+□^2|-2\\cdot #1\\cdot #2\\cdot □|=□", [["4", "3", "1"], ["3", "4", "1"], ["\\dfrac12", "-\\dfrac12", "\\dfrac{\\sqrt3}2"], 3], "$\\triangle ABC$ に余弦定理を使います。|$$AC^2=AB^2+BC^2-2AB\\cdot BC\\cos B|$AB,BC,\\cos B$ の順で代入します。"],
      ["13=x^2+□^2|-2x\\cdot #1\\cdot (□)|=□", [["1", "3", "4"], ["-\\dfrac12", "\\dfrac12", "\\dfrac{\\sqrt3}2"], 4], "$AD=x$ とおきます。$\\triangle ADC$ では $CD$ と $\\cos D$ を代入します。"],
      ["□=0", [5], "左辺の $13$ を移項し、因数分解します。|$$x^2+x-12=0"],
      ["AD=□", [6], "辺の長さは正なので、"],
      ["S=\\dfrac12(□+□)\\cdot □|=□", [["12", "7", "6"], ["3", "4", "1"], ["\\dfrac{\\sqrt3}2", "\\dfrac12", "-\\dfrac12"], 8], "$\\sin D=\\sin B$ なので、二つの面積をまとめます。$AB\\cdot BC$、$AD\\cdot CD$、$\\sin B$ の順に入れます。"],
    ],
  },
  'math-trig-practice-example-45-1': {
    revision:5, count:8, rows:[
      ["\\cos D=□", [1], "対角線 $AC$ を引きます。円に内接する四角形では $B+D=180^\\circ$ なので、"],
      ["AC^2=□^2+□^2|-2\\cdot #1\\cdot #2\\cos B|=□", [["2", "4", "3"], ["4", "2", "3"], 2], "$\\triangle ABC$ に余弦定理を使います。|$$AC^2=AB^2+BC^2-2AB\\cdot BC\\cos B|$AB,BC$ の順に代入します。"],
      ["AC^2=□^2+□^2|-2\\cdot #1\\cdot #2\\cos D|=□", [["3", "2", "4"], ["2", "4", "3"], 3], "$\\triangle ADC$ では $CD,DA$ の順に入れ、$\\cos D$ を $\\cos B$ で表します。"],
      ["□\\cos B=□", [["28", "4", "16"], ["7", "33", "-7"]], "右辺どうしを等しくおき、余弦を含む項をまとめます。|$$20-16\\cos B=13+12\\cos B"],
      ["\\cos B=\\dfrac7{28}=□", [4]],
      ["AC^2=20-16\\cdot □|=□", [["\\dfrac14", "\\dfrac47", "\\dfrac17"], 6], "求めた余弦を最初の式に戻します。"],
      ["AC=□|=□", [7, 8]],
    ],
  },
  'math-trig-practice-example-45-2': {
    revision:4, count:4, rows:[
      ["\\sin^2 B=1-\\Bigl(□\\Bigr)^2|=□", [["\\dfrac14", "\\dfrac12", "\\dfrac1{16}"], 1], "（1）の $\\cos B$ から、面積に必要な $\\sin B$ を求めます。"],
      ["\\sin B=□", [2], "三角形の内角の正弦は正なので、"],
      ["S=\\dfrac12(AB\\cdot BC+CD\\cdot DA)\\sin B|=\\dfrac12(□+□)\\cdot □|=□", [["8", "6", "4"], ["6", "8", "5"], ["\\dfrac{\\sqrt{15}}4", "\\dfrac14", "\\dfrac{15}{16}"], 4], "対角線 $AC$ で分けた二つの三角形の面積を足します。$B$ と $D$ は補角なので、$\\sin D=\\sin B$ です。"],
    ],
  },
  'math-trig-practice-practice-299-1': {
    revision:5, count:7, rows:[
      ["AC^2=□^2+□^2|-2\\cdot #1\\cdot #2\\cos B|=□", [["4", "3", "2"], ["3", "1", "4"], 1], "対角線 $AC$ を引き、$\\triangle ABC$ に余弦定理を使います。|$$AC^2=AB^2+BC^2-2AB\\cdot BC\\cos B|$AB,BC$ の順に入れます。"],
      ["AC^2=□^2+□^2|-2\\cdot #1\\cdot #2\\cos D|=□", [["1", "2", "3"], ["2", "1", "4"], 2], "$\\triangle ADC$ では $D=180^\\circ-B$ なので、$\\cos D=-\\cos B$ を代入します。"],
      ["□\\cos B=□", [["28", "20", "24"], ["20", "30", "5"]], "同じ対角線なので、右辺を等しくおきます。|$$25-24\\cos B=5+4\\cos B|余弦を含む項を左辺にまとめます。"],
      ["\\cos B=\\dfrac{20}{28}=□", [3]],
      ["AC^2=25-24\\cdot □|=□", [["\\dfrac57", "\\dfrac75", "\\dfrac27"], 5], "最初の式に代入します。"],
      ["AC=□|=□", [6, 7]],
    ],
  },
  'math-trig-practice-practice-299-2': {
    revision:5, count:4, rows:[
      ["\\sin B=\\sqrt{1-\\Bigl(□\\Bigr)^2}|=□", [["\\dfrac57", "\\dfrac75", "\\dfrac{25}{49}"], 2], "（1）の結果から、内角 $B$ の正弦を求めます。"],
      ["S=\\dfrac12(AB\\cdot BC+CD\\cdot DA)\\sin B|=\\dfrac12(□+□)\\cdot □|=□", [["12", "7", "6"], ["2", "3", "4"], ["\\dfrac{2\\sqrt6}7", "\\dfrac57", "\\dfrac{24}{49}"], 4], "$B$ と $D$ は補角なので、$\\sin D=\\sin B$ です。対角線 $AC$ で分けた二つの三角形の面積を足します。"],
    ],
  },
  'math-trig-practice-example-46-main': {
    revision:5, count:6, rows:[
      ["三角形の個数は【】個です。", [1], "中心とすべての頂点を結ぶと、合同な二等辺三角形に分かれます。"],
      ["\\dfrac{360^\\circ}{□}|=□", [["12", "6", "24"], ["30^\\circ", "60^\\circ", "15^\\circ"]], "一周の角を三角形の個数で割ります。"],
      ["s=\\dfrac12\\cdot □^2\\sin □|=□", [["1", "2", "12"], ["30^\\circ", "60^\\circ", "15^\\circ"], 4], "二辺が半径 $r$、その間の角が $\\theta$ の三角形の面積は $s=\\dfrac12r^2\\sin \\theta$ です。"],
      ["S=□\\cdot □|=□", [["12", "6", "24"], ["\\dfrac14", "\\dfrac12", "\\dfrac18"], 6], "三角形の個数と一つの面積を掛けます。"],
    ],
  },
  'math-trig-practice-practice-300-inscribed': {
    revision:5, count:5, rows:[
      ["\\dfrac{360^\\circ}{6}=□", [["60^\\circ", "30^\\circ", "120^\\circ"]], "中心と各頂点を結びます。一周の角を六等分しましょう。"],
      ["s=\\dfrac12\\cdot □^2\\sin □|=□", [["1", "2", "6"], ["60^\\circ", "30^\\circ", "120^\\circ"], 3], "二辺が半径で、その間の角が $60^\\circ$ なので、各三角形は正三角形です。半径 $r$ と中心角 $\\theta$ を $s=\\dfrac12r^2\\sin \\theta$ に入れます。"],
      ["S=□\\cdot □|=□", [["6", "3", "12"], ["\\dfrac{\\sqrt3}4", "\\dfrac{\\sqrt3}2", "\\dfrac14"], 5], "三角形の個数と一つの面積を掛けます。"],
    ],
  },
  'math-trig-practice-practice-300-circumscribed': {
    revision:5, count:4, rows:[
      ["\\dfrac{60^\\circ}2=□", [["30^\\circ", "60^\\circ", "15^\\circ"]], "円の中心から接点に引いた半径は、接線に垂直です。中心と一辺の両端を結ぶと、この半径は中心角も二等分します。"],
      ["x=□\\tan □", [["1", "2", "6"], ["30^\\circ", "60^\\circ", "120^\\circ"]], "一辺の半分を $x$ とします。直角三角形で、半径と今求めた角を使います。"],
      ["2x=2\\tan30^\\circ=□", [2], "接点は一辺の中点です。一辺の長さは、"],
      ["S=6\\cdot \\dfrac12\\cdot □\\cdot □|=□", [["\\dfrac2{\\sqrt3}", "\\dfrac1{\\sqrt3}", "2\\sqrt3"], ["1", "2", "6"], 4], "六つの三角形の底辺は $2x$、高さは半径です。"],
    ],
  },
  'math-trig-practice-practice-301-circumscribed': {
    revision:4, count:2, rows:[
      ["\\dfrac{360^\\circ}n\\div 2=□", [["\\dfrac{180^\\circ}n", "\\dfrac{90^\\circ}n", "\\dfrac{360^\\circ}n"]], "中心から一辺の両端と接点へ線を引きます。接点に引いた半径は、（1）の中心角を二等分します。"],
      ["一辺の半分を $x$ とすると、$x$ は【】です。", [1]],
      ["S=n\\cdot \\dfrac12\\cdot 2x\\cdot r=□", [2], "底辺 $2x$、高さ $r$ の三角形が $n$ 個あります。"],
    ],
  },
  'math-trig-practice-practice-302-1': {
    revision:6, count:17, rows:[
      ["b^2+c^2-a^2=□^2+□^2-□^2|=□", [["5", "4", "6"], ["6", "5", "4"], ["4", "5", "6"], 2], "内接円の半径を求めるため、まず底辺と高さに必要な三角比を求めます。余弦定理より、|$$\\cos A=\\dfrac{b^2+c^2-a^2}{2bc}|分子には $b,c,a$ の順に代入します。"],
      ["\\cos A=\\dfrac{□}{2\\cdot □\\cdot □}|=□", [["45", "60", "77"], ["5", "6", "4"], ["6", "5", "4"], 4], "分子の結果と二辺 $b,c$ を使って約分します。"],
      ["\\sin^2 A=1-\\Bigl(□\\Bigr)^2|=□", [["\\dfrac34", "\\dfrac43", "\\dfrac9{16}"], 6], "正弦と余弦の二乗の関係を使います。"],
      ["角 $A$ は三角形の内角なので、$\\sin A$ の符号は【】です。", [7]],
      ["\\sin A=□|=□", [8, 9]],
      ["S=\\dfrac12\\cdot □\\cdot □\\cdot □|=□", [["5", "4", "6"], ["6", "5", "4"], ["\\dfrac{\\sqrt7}4", "\\dfrac34", "\\dfrac7{16}"], 12], "面積の公式 $S=\\dfrac12 bc\\sin A$ に $b,c,\\sin A$ の順で代入します。"],
      ["s=\\dfrac{a+b+c}2|=\\dfrac{□}2|=□", [["15", "11", "30"], 14], "三辺の和を半分にしたものを半周長 $s$ とします。"],
      ["r=\\dfrac{S}{s}|=□\\div □|=□", [["\\dfrac{15\\sqrt7}4", "\\dfrac{15}2", "\\dfrac{\\sqrt7}4"], ["\\dfrac{15}2", "15", "\\dfrac{15\\sqrt7}4"], 17], "内心と三頂点を結ぶと、高さがすべて $r$ の三角形に分かれるので、$S=rs$ です。面積を半周長で割ります。"],
    ],
  },
  'math-trig-practice-practice-302-2': {
    revision:6, count:14, rows:[
      ["\\cos120^\\circ=□", [2], "今度は二辺とその間の角が分かっているので、余弦定理を使って対辺 $a$ を求めます。まず、鈍角の余弦の符号に注意しましょう。"],
      ["a^2=□^2+□^2|-2\\cdot #1\\cdot #2\\cdot (□)|=49+64+□|=□", [["7", "8", "6"], ["8", "7", "6"], ["-\\dfrac12", "\\dfrac12", "\\dfrac{\\sqrt3}2"], 3, 4], "$b,c,\\cos A$ の順で代入します。"],
      ["a=□|=□", [5, 6]],
      ["\\sin120^\\circ=□|=□", [7, 8], "次に、補角を使って正弦の値を求めます。"],
      ["S=\\dfrac12\\cdot □\\cdot □\\cdot □|=□", [["7", "8", "13"], ["8", "13", "7"], ["\\dfrac{\\sqrt3}2", "\\dfrac12", "-\\dfrac12"], 10], "（1）と同じように $b,c,\\sin A$ を代入して面積を求めます。"],
      ["s=\\dfrac{□}2|=□", [["28", "15", "21"], 12], "三辺の和を求めて半周長を計算します。"],
      ["r=□\\div □|=□", [["14\\sqrt3", "14", "28\\sqrt3"], ["14", "28", "14\\sqrt3"], 14], "面積を半周長で割ります。"],
    ],
  },
  'math-trig-practice-practice-303-main': {
    revision:5, count:7, rows:[
      ["共通の底辺を【】とします。", [1], "対角線に沿って四角形を二つの三角形に分けます。"],
      ["AP=□", [2], "$A,C$ から直線 $BD$ に下ろした垂線の足をそれぞれ $P,Q$ とします。対頂角は等しいので、$\\angle  AOB=\\angle  COD=45^\\circ$ です。"],
      ["CQ=□", [3]],
      ["AO+CO=□", [4], "二つの高さの和は $(AO+CO)\\sin45^\\circ$ と表せます。"],
      ["S=\\dfrac12 BD\\cdot (AP+CQ)|=\\dfrac12\\cdot □\\cdot □\\sin □", [["7", "4", "11"], ["4", "7", "3"], ["45^\\circ", "90^\\circ", "135^\\circ", "ここでは $\\angle  AOB$ を使います。"]], "共通の底辺 $BD$、対角線 $AC$、対角線のなす角を順に入れます。"],
      ["\\sin45^\\circ=□", [6]],
      ["S=14\\cdot \\dfrac{\\sqrt2}2=□", [7]],
    ],
  },
  'math-trig-practice-practice-304-1': {
    revision:11, count:6, ending:"分子の $c$ をまとめると、求める式が得られます。|$$S=\\dfrac{c^2\\sin A\\sin B}{2\\sin(A+B)}", rows:[
      ["C=□", [1], "（1）三角形の内角の和を使います。"],
      ["\\sin C=□", [2], "補角の正弦は等しいので、"],
      ["a=\\dfrac{c\\sin A}{\\sin C}=□", [4], "正弦定理で $a,c$ を結びます。|$$\\dfrac{a}{\\sin A}=\\dfrac{b}{\\sin B}=\\dfrac{c}{\\sin C}=2R|最初と最後の分数を使い、両辺に $\\sin A$ を掛けます。"],
      ["S=□", [5], "（2）角 $B$ をはさむ二辺で面積を表します。"],
      ["S=\\dfrac12 c\\cdot □\\cdot \\sin B", [["\\dfrac{c\\sin A}{\\sin(A+B)}", "\\dfrac{c\\sin B}{\\sin(A+B)}", "\\dfrac{c\\sin(A+B)}{\\sin A}"]], "（1）で求めた $a$ を代入します。"],
    ],
  },
  'math-trig-practice-practice-305-1': {
    revision:6, count:9, rows:[
      ["s=\\dfrac{□+□+□}2|=□", [["3", "5", "6"], ["5", "3", "6"], ["6", "5", "3"], 1], "半周長は $s=\\dfrac{a+b+c}2$ です。$a,b,c$ の順に代入します。"],
      ["s-a=□", [2], "ヘロンの公式 $S^2=s(s-a)(s-b)(s-c)$ に必要な三つの差を計算します。"],
      ["s-b=□", [3]],
      ["s-c=□", [4]],
      ["S^2=□\\cdot □\\cdot □\\cdot □|=□", [["7", "4", "14"], ["4", "2", "3"], ["2", "4", "5"], ["1", "2", "6"], 6], "$s,s-a,s-b,s-c$ の順に、四つの因数を入れます。"],
      ["$56$ の約数のうち、$1$ より大きい完全平方数は【】です。", [7], "平方根を簡単にするため、平方数の因数を探します。"],
      ["S=\\sqrt{4\\cdot 14}=□", [9]],
    ],
  },
  'math-trig-practice-practice-305-2': {
    revision:6, count:8, rows:[
      ["s=\\dfrac{□+□+□}2|=□", [["2", "3", "4"], ["3", "4", "2"], ["4", "3", "2"], 1], "（1）と同様に $a,b,c$ の順で代入し、半周長を求めます。"],
      ["s-a=\\dfrac92-2=□", [2]],
      ["s-b=\\dfrac92-3=□", [3]],
      ["s-c=\\dfrac92-4=□", [4]],
      ["S^2=\\dfrac{□}2\\cdot \\dfrac{□}2\\cdot \\dfrac{□}2\\cdot \\dfrac{□}2|=□", [["9", "7", "5"], ["5", "3", "7"], ["3", "1", "5"], ["1", "3", "7"], 6], "ヘロンの公式に $s,s-a,s-b,s-c$ の順で入れます。四つの分母はすべて $2$ です。"],
      ["S=\\sqrt{\\dfrac{9\\cdot 15}{16}}=□", [8], "分子を $135=9\\cdot 15$ と分けて平方根を簡単にします。"],
    ],
  },
  'math-trig-practice-practice-306-1': {
    revision:10, count:11, rows:[
      ["AC^2=AB^2+AD^2|=(□)^2+(□)^2|=□", [["\\sqrt6", "6", "\\sqrt3"], ["\\sqrt3", "3", "1"], 1], "（1）各面の対角線は直角三角形の斜辺です。まず、三平方の定理に $AB,AD$ の長さを順に入れます。"],
      ["AC=\\sqrt9=□", [2]],
      ["CF^2=□+□|=□", [["3", "\\sqrt3", "6"], ["1", "3", "6"], 3], "平行な辺は等しいので、$BC=AD$、$BF=AE$ です。今度は $BC^2,BF^2$ を入れます。"],
      ["CF=\\sqrt4=□", [4]],
      ["FA^2=□+□|=□", [["6", "\\sqrt6", "3"], ["1", "6", "3"], 5], "最後は $AB^2,BF^2$ の順です。"],
      ["\\cos\\angle  ACF=\\dfrac{□+□-□}{2\\cdot □\\cdot □}|=□", [["9", "3", "7"], ["4", "2", "9"], ["7", "\\sqrt7", "4"], ["3", "9", "2"], ["2", "4", "3"], 7], "$\\triangle ACF$ で角 $ACF$ の対辺は $FA$ です。余弦定理より、|$$\\cos\\angle  ACF=\\dfrac{AC^2+CF^2-FA^2}{2AC\\cdot CF}|分子には平方、分母には辺の長さを順に入れます。"],
      ["\\angle ACF=□", [8]],
      ["\\sin60^\\circ=□", [9], "（2）二辺とその間の角を使って面積を求めます。"],
      ["S=\\dfrac12\\cdot □\\cdot □\\cdot □|=□", [["3", "9", "2"], ["2", "4", "3"], ["\\dfrac{\\sqrt3}2", "\\dfrac12", "1"], 11], "$S=\\dfrac12 AC\\cdot CF\\sin\\angle  ACF$ に順に代入します。"],
    ],
  },
  'math-trig-practice-practice-307-1': {
    revision:5, count:8, rows:[
      ["BP=□\\cdot \\dfrac{□}{#2+□}|=□", [["3", "2", "1"], ["1", "2", "3"], ["2", "1", "3"], 1], "$BP:PC=1:2$ です。$BC$ の長さに、全体に対する $BP$ の割合を掛けます。"],
      ["PC=BC-BP=□", [2]],
      ["AP^2=□^2+□^2|-2\\cdot #1\\cdot #2\\cdot □|=□", [["3", "1", "2"], ["1", "2", "3"], 3, 4], "各面は正三角形です。$\\triangle ABP$ で余弦定理を使います。|$$AP^2=AB^2+BP^2-2AB\\cdot BP\\cos\\angle  ABP|$AB,BP$ と $60^\\circ$ の余弦を入れます。"],
      ["AP=AQ=□", [5], "$CQ=BP$ で $\\angle  ACQ=60^\\circ$ なので、$\\triangle ACQ$ でも同じ計算になります。"],
      ["PQ^2=□^2+□^2|-2\\cdot #1\\cdot #2\\cos60^\\circ|=□", [["2", "1", "3"], ["1", "2", "3"], 7], "$\\triangle PCQ$ でも間の角は $60^\\circ$ です。$PC,CQ$ の順に代入します。"],
      ["PQ=□", [8]],
    ],
  },
  'math-trig-practice-practice-307-2': {
    revision:5, count:5, rows:[
      ["$\\triangle APQ$ で、$\\angle  PAQ$ の向かい側の辺は【】です。", [1]],
      ["AP^2+AQ^2-PQ^2=□+#1-□|=□", [["7", "\\sqrt7", "3"], ["3", "\\sqrt3", "7"], 3], "まず、余弦定理の分子に三辺の平方を入れます。$AP=AQ$ なので、二つの平方は同じ値です。"],
      ["\\cos\\angle  PAQ=\\dfrac{□}{2\\cdot □\\cdot #2}|=□", [["11", "14", "7"], ["\\sqrt7", "7", "\\sqrt3"], 5], "分子の結果を使います。分母には $AP,AQ$ の長さを順に入れます。"],
    ],
  },
  'math-trig-practice-practice-307-3': {
    revision:5, count:4, rows:[
      ["\\sin\\angle  PAQ=\\sqrt{1-\\Bigl(□\\Bigr)^2}|=□", [["\\dfrac{11}{14}", "\\dfrac{14}{11}", "\\dfrac{121}{196}"], 2], "（2）の余弦の値から正弦を求めます。三角形の内角なので、正の平方根をとります。"],
      ["S=\\dfrac12\\cdot □\\cdot □|=□", [["7", "\\sqrt7", "14"], ["\\dfrac{5\\sqrt3}{14}", "\\dfrac{11}{14}", "\\dfrac{5\\sqrt3}7"], 4], "$S=\\dfrac12 AP\\cdot AQ\\sin\\angle  PAQ$ に、二辺の積と正弦の値を入れます。"],
    ],
  },
  'math-trig-practice-example-47-1': {
    revision:4, count:2, rows:[
      ["S_{ABD}=\\dfrac12 AB\\cdot AD=□", [1], "$\\triangle ABD$ を底面とすると、$AB$ と $AD$ は垂直です。"],
      ["V=\\dfrac13\\cdot □\\cdot □|=□", [["\\dfrac{a^2}2", "a^2", "\\dfrac{a}2"], ["a", "\\sqrt2a", "\\dfrac{a}2"], 2], "底面 $ABD$ に垂直な $AE$ が高さです。三角錐の体積 $V=\\dfrac13 Sh$ に、底面積と高さを順に入れます。"],
    ],
  },
  'math-trig-practice-example-47-2': {
    revision:4, count:3, rows:[
      ["BD=DE=EB=\\sqrt{a^2+a^2}=□", [1], "$BD$、$DE$、$EB$ はいずれも一辺 $a$ の正方形の対角線です。"],
      ["S=\\dfrac{\\sqrt3}4(□)^2|=□", [["\\sqrt2a", "a", "2a"], 3], "三辺が等しいので、一辺 $x$ の正三角形の面積 $S=\\dfrac{\\sqrt3}4x^2$ を使います。"],
    ],
  },
  'math-trig-practice-example-47-3': {
    revision:4, count:2, rows:[
      ["AI=\\dfrac{3V}S|=\\dfrac{3\\cdot □}{□}|=□", [["\\dfrac{a^3}6", "\\dfrac{a^2}2", "\\dfrac{a^3}3"], ["\\dfrac{\\sqrt3}2a^2", "\\dfrac{a^2}2", "\\sqrt2a"], 2], "底面を $\\triangle BDE$ に変えても体積は同じです。今度の高さは $AI$ です。$V=\\dfrac13 S\\cdot AI$ を高さについて解いて、（1）の体積と（2）の底面積を代入します。"],
    ],
  },
  'math-trig-practice-practice-308-1': {
    revision:5, count:9, rows:[
      ["AD^2=AB^2-BD^2|=□^2-□^2|=□", [["3", "1", "2\\sqrt5"], ["1", "3", "2"], 3], "$\\triangle ADB$ は $AB$ を斜辺とする直角三角形です。"],
      ["AD=\\sqrt8=□", [5]],
      ["CD^2=AC^2-AD^2|=(□)^2-□|=□", [["2\\sqrt5", "\\sqrt5", "3"], ["8", "2\\sqrt2", "4"], 7], "次に、$AC$ が斜辺の直角三角形 $ADC$ で、先ほどの $AD^2$ を使います。"],
      ["CD=\\sqrt{12}=□", [9]],
    ],
  },
  'math-trig-practice-practice-308-2': {
    revision:5, count:8, rows:[
      ["\\cos\\angle  DBC=\\dfrac{□^2+□^2-(□)^2}{2\\cdot #1\\cdot #2}|=□", [["1", "3", "2"], ["3", "1", "2\\sqrt3"], ["2\\sqrt3", "2\\sqrt2", "3"], 2], "$AD$ は平面 $BCD$ 上で交わる $DB,DC$ の両方に垂直です。$\\triangle BCD$ を底面、$AD$ を高さとします。|底面の角 $DBC$ に余弦定理を使います。|$$\\cos\\angle  DBC=\\dfrac{BD^2+BC^2-CD^2}{2BD\\cdot BC}|$BD,BC,CD$ の順に入れます。"],
      ["\\sin\\angle  DBC=\\sqrt{1-\\Bigl(□\\Bigr)^2}|=□", [["-\\dfrac13", "\\dfrac13", "-\\dfrac19"], 4], "三角形の内角なので、正弦は正です。求めた余弦を代入します。"],
      ["S_{BCD}=\\dfrac12\\cdot □\\cdot □\\cdot □|=□", [["1", "3", "2"], ["3", "1", "2\\sqrt3"], ["\\dfrac{2\\sqrt2}3", "-\\dfrac13", "\\dfrac{\\sqrt2}3"], 6], "底面積は $S_{BCD}=\\dfrac12 BD\\cdot BC\\sin\\angle  DBC$ です。順に代入します。"],
      ["V=\\dfrac13 S_{BCD}\\cdot AD|=\\dfrac13\\cdot □\\cdot □|=□", [["\\sqrt2", "2\\sqrt2", "2\\sqrt3"], ["2\\sqrt2", "\\sqrt2", "2\\sqrt3"], 8], "三角錐の体積の公式に、底面積と（1）の高さを入れます。"],
    ],
  },
  'math-trig-practice-practice-308-3': {
    revision:5, count:6, rows:[
      ["\\dfrac{AC}2=\\dfrac{□}{2}|=□", [["2\\sqrt5", "\\sqrt5", "3"], 1], "$AB=BC$ なので、$B$ から $AC$ に下ろした垂線は $AC$ を二等分します。"],
      ["h^2=□^2-(□)^2|=□", [["3", "2\\sqrt5", "1"], ["\\sqrt5", "2\\sqrt5", "5"], 2], "高さを $h$ とします。斜辺 $AB$ と底辺の半分を使います。"],
      ["h=\\sqrt4=□", [4]],
      ["S_{ABC}=\\dfrac12\\cdot □\\cdot □|=□", [["2\\sqrt5", "\\sqrt5", "3"], ["2", "4", "\\sqrt5"], 6], "面積の計算には、底辺 $AC$ 全体と高さ $h$ を使います。"],
    ],
  },
  'math-trig-practice-practice-308-4': {
    revision:5, count:4, rows:[
      ["h=\\dfrac{3V}{S_{ABC}}|=\\dfrac{3\\cdot □}{□}|=□|=□", [["\\dfrac43", "\\sqrt2", "\\dfrac34"], ["2\\sqrt5", "\\sqrt2", "\\sqrt5"], 3, 4], "底面を $\\triangle ABC$ に変えても体積は同じです。求める高さを $h$ として、（2）の体積と（3）の底面積を代入します。"],
    ],
  },
  'math-trig-practice-practice-309-main': {
    revision:5, count:5, rows:[
      ["PH=a\\cdot □", [1], "高さは $PH$ です。直角三角形 $APH$ で、斜辺 $PA=a$ と $\\angle  APH=\\theta$ を使います。"],
      ["AH=a\\cdot □", [2]],
      ["S=\\dfrac12\\cdot (2AH)^2=□", [3], "$H$ は底面の中心なので、正方形の対角線はどちらも $2AH$ です。"],
      ["S=□", [4], "$AH$ の式を代入すると、"],
      ["V=\\dfrac13 S\\cdot PH|=\\dfrac13\\cdot □\\cdot □|=□", [["2a^2\\sin^2\\theta", "2a^2\\cos^2\\theta", "a^2\\sin^2\\theta"], ["a\\cos\\theta", "a\\sin\\theta", "a"], 5], "正四角錐の体積の公式に、底面積 $S$ と高さ $PH$ を順に入れます。"],
    ],
  },
  'math-trig-practice-practice-310-main': {
    revision:6, count:24, rows:[
      ["\\cos A=\\dfrac{□^2+□^2-□^2}{2\\cdot #1\\cdot #2}|=□", [["2", "4", "3"], ["4", "2", "3"], ["3", "4", "2"], 2], "まず、底面 $ABC$ に余弦定理を使います。|$$\\cos A=\\dfrac{AB^2+AC^2-BC^2}{2AB\\cdot AC}|$AB,AC,BC$ の順に入れます。"],
      ["\\sin^2 A=1-\\Bigl(□\\Bigr)^2|=□", [["\\dfrac{11}{16}", "\\dfrac{16}{11}", "\\dfrac{11}{32}"], 4], "底面積を求めるために、余弦から正弦を求めます。"],
      ["\\sin A=\\sqrt{\\dfrac{135}{256}}=□", [7], "角 $A$ は三角形の内角なので、正の平方根をとります。"],
      ["S=\\dfrac12\\cdot □\\cdot □\\cdot □|=□", [["2", "3", "4"], ["4", "3", "2"], ["\\dfrac{3\\sqrt{15}}{16}", "\\dfrac{11}{16}", "\\dfrac{\\sqrt{15}}{16}"], 10], "底面積は $S=\\dfrac12 AB\\cdot AC\\sin A$ です。二辺と正弦を順に代入します。"],
      ["PA^2=PB^2=PC^2=□", [11], "$P$ から底面を含む平面に垂線 $PH$ を下ろします。$H$ の位置を調べるため、三つの側辺を比べます。"],
      ["AH=\\dfrac{BC}{2\\sin A}|=\\dfrac{□}{2\\cdot □}|=□", [["3", "2", "4"], ["\\dfrac{3\\sqrt{15}}{16}", "\\dfrac{11}{16}", "\\dfrac{3\\sqrt{15}}4"], 16], "直角三角形 $PAH,PBH,PCH$ は斜辺が等しく、$PH$ が共通なので合同です。したがって $AH=BH=CH$ となり、$H$ は底面の外心です。|外接円の半径は $AH$ です。正弦定理より、|$$\\dfrac{BC}{\\sin A}=\\dfrac{CA}{\\sin B}=\\dfrac{AB}{\\sin C}=2AH|角 $A$ の対辺と、求めた正弦を使います。"],
      ["PH^2=PA^2-AH^2|=□-\\Bigl(□\\Bigr)^2|=□", [["5", "\\sqrt5", "25"], ["\\dfrac8{\\sqrt{15}}", "\\dfrac{64}{15}", "\\dfrac{\\sqrt{15}}8"], 20], "直角三角形 $PAH$ に三平方の定理を使います。"],
      ["PH=□", [21]],
      ["V=\\dfrac13\\cdot □\\cdot □|=□", [["\\dfrac{3\\sqrt{15}}4", "\\dfrac{3\\sqrt{15}}{16}", "\\dfrac8{\\sqrt{15}}"], ["\\sqrt{\\dfrac{11}{15}}", "\\dfrac{11}{15}", "\\sqrt5"], 24], "三角錐の体積は $V=\\dfrac13 S\\cdot PH$ です。底面積と高さを順に代入します。"],
    ],
  },
  'math-trig-practice-practice-311-1': {
    revision:5, count:6, rows:[
      ["m=\\sqrt{3^2-\\Bigl(\\dfrac32\\Bigr)^2}=□", [["\\dfrac{3\\sqrt3}2", "\\dfrac{\\sqrt3}2", "3\\sqrt3"]], "底面 $BCD$ の重心を $G$ とします。正三角形の中線の長さを $m$ とし、一辺とその半分を使います。"],
      ["BG=□\\cdot m|=□", [["\\dfrac23", "\\dfrac13", "\\dfrac32"], 1], "重心は中線を頂点から $2:1$ に分けます。"],
      ["AG=\\sqrt{□^2-(□)^2}|=□", [["3", "\\sqrt3", "6"], ["\\sqrt3", "3", "\\dfrac{3\\sqrt3}2"], 3], "直角三角形 $ABG$ で、斜辺 $AB$ と $BG$ から高さを求めます。"],
      ["S_{BCD}=\\dfrac{\\sqrt3}4x^2|=\\dfrac{\\sqrt3}4\\cdot □^2|=□", [["3", "\\sqrt3", "6"], 4], "底面は正三角形なので、一辺 $x$ を使って面積を表します。"],
      ["V_{ABCD}=\\dfrac13 S_{BCD}\\cdot AG|=\\dfrac13\\cdot □\\cdot □|=□", [["\\dfrac{9\\sqrt3}4", "\\dfrac{3\\sqrt3}2", "\\dfrac94"], ["\\sqrt6", "\\sqrt3", "3"], 5], "三角錐の体積の公式に底面積と高さを入れます。"],
      ["V_{OBCD}=\\dfrac14 V_{ABCD}=□", [6], "$O$ と各頂点を結ぶと、底面積が等しく、高さがいずれも内接球の半径である四つの三角錐に分かれます。"],
    ],
  },
  'math-trig-practice-practice-311-2': {
    revision:5, count:6, rows:[
      ["r=□", [1], "球の中心 $O$ から面 $BCD$ までの距離が半径 $r$ です。$V_{OBCD}=\\dfrac13 S_{BCD}r$ を $r$ について解きます。"],
      ["r=\\dfrac{3\\cdot □}{□}|=□", [["\\dfrac{9\\sqrt2}{16}", "\\dfrac{9\\sqrt2}4", "\\dfrac{9\\sqrt3}4"], ["\\dfrac{9\\sqrt3}4", "\\dfrac{9\\sqrt2}4", "\\dfrac{3\\sqrt3}2"], 2], "（1）で求めた小さい三角錐の体積と底面積を入れます。"],
      ["S=4\\pi  r^2|=4\\pi \\Bigl(□\\Bigr)^2|=□", [["\\dfrac{\\sqrt6}4", "\\dfrac{\\sqrt6}2", "\\dfrac38"], 4], "球の表面積には半径の二乗を使います。"],
      ["V=\\dfrac43\\pi  r^3|=\\dfrac43\\pi \\Bigl(□\\Bigr)^3|=□", [["\\dfrac{\\sqrt6}4", "\\dfrac38", "\\dfrac{\\sqrt6}2"], 6], "球の体積には半径の三乗を使います。"],
    ],
  },
  'math-trig-practice-practice-312-1': {
    revision:5, count:8, rows:[
      ["s=\\dfrac{□}2|=□", [["18", "9", "16"], 1], "底面の半周長を $s$ とします。三辺の和を求めて半分にします。"],
      ["\\Delta=\\sqrt{□\\cdot □\\cdot □\\cdot □}|=□", [["9", "18", "5"], ["4", "5", "2"], ["3", "6", "4"], ["2", "7", "3"], 3], "ヘロンの公式で底面積を求めます。|$$\\Delta=\\sqrt{s(s-5)(s-6)(s-7)}|半周長と三つの差を順に入れます。"],
      ["r=\\dfrac{\\Delta}s|=\\dfrac{□}{□}|=□", [["6\\sqrt6", "\\sqrt6", "18"], ["9", "18", "6"], 5], "球の中心を通り底面に平行な断面では、球の大円が三角形に内接します。$\\Delta=rs$ から半径を求めます。"],
      ["r^2=\\left(\\dfrac{2\\sqrt6}3\\right)^2=□", [6], "求めた半径を二乗しておきます。"],
      ["S=4\\pi  r^2|=4\\pi \\cdot □|=□", [["\\dfrac83", "\\dfrac{2\\sqrt6}3", "\\dfrac89"], 7], "球の表面積には $r^2$ を代入します。"],
      ["V=\\dfrac43\\pi  r^3|=\\dfrac43\\pi \\cdot \\dfrac83\\cdot □|=□", [["\\dfrac{2\\sqrt6}3", "\\dfrac83", "\\dfrac{4\\sqrt6}3"], 8], "球の体積では $r^3=r^2\\cdot r$ と分け、今求めた二乗の値を使います。"],
    ],
  },
  'math-trig-practice-practice-312-2': {
    revision:5, count:4, rows:[
      ["h=2r|=2\\cdot □|=□", [["\\dfrac{2\\sqrt6}3", "\\dfrac83", "6\\sqrt6"], 1], "球が上下の底面に接するので、三角柱の高さは直径と同じです。"],
      ["L=5+6+7=□", [["18", "9", "36"]], "側面を開くと、横の長さが底面の周の長さ $L$、縦の長さが高さ $h$ の長方形になります。"],
      ["S=2\\Delta+Lh|=2\\cdot □+□\\cdot □|=□", [["6\\sqrt6", "9", "18"], ["18", "9", "36"], ["\\dfrac{4\\sqrt6}3", "\\dfrac{2\\sqrt6}3", "6\\sqrt6"], 3], "上下の底面も加えます。底面積、周の長さ、高さの順に入れます。"],
      ["V=\\Delta h|=□\\cdot □|=□", [["6\\sqrt6", "18", "36\\sqrt6"], ["\\dfrac{4\\sqrt6}3", "\\dfrac{2\\sqrt6}3", "9"], 4], "体積では、一つの底面の面積に高さを掛けます。"],
    ],
  },
  'math-trig-practice-practice-312-3': {
    revision:4, count:1, rows:[
      ["S_{\\text{球}}:S_{\\text{三角柱}}=□:□|=□", [["\\dfrac{32\\pi }3", "\\dfrac{64\\sqrt6\\pi }{27}", "36\\sqrt6"], ["36\\sqrt6", "48", "\\dfrac{32\\pi }3"], 1], "（1）と（2）の表面積を、球、三角柱の順に入れます。両方を $4/3$ で割りましょう。"],
    ],
  },
  'math-trig-practice-practice-312-4': {
    revision:4, count:2, rows:[
      ["V_{\\text{球}}:V_{\\text{三角柱}}=□:□|=□", [["\\dfrac{64\\sqrt6\\pi }{27}", "\\dfrac{32\\pi }3", "48"], ["48", "36\\sqrt6", "\\dfrac{64\\sqrt6\\pi }{27}"], 1], "体積も球、三角柱の順に並べます。両方に $\\dfrac{27}{8\\sqrt6}$ を掛けて簡単にします。"],
      ["\\dfrac{V_{\\text{三角柱}}}{S_{\\text{三角柱}}}=□", [["\\dfrac{r}3", "r", "\\dfrac{2r}3"]], "球の中心と三角柱の各頂点を結ぶと、高さがすべて $r$ の錐体に分かれます。各面を底面とする錐体の体積を足し、表面積 $S$ で割ります。"],
    ],
  },
  'math-trig-practice-practice-313-main': {
    revision:6, count:13, rows:[
      ["\\tan45^\\circ=□", [1], "まず、地点 $B$ からの仰角を使います。"],
      ["BH=\\dfrac{PH}{\\tan45^\\circ}|=\\dfrac{□}{□}|=□", [["50", "45", "30"], ["1", "\\dfrac1{\\sqrt3}", "\\sqrt3"], 2], "高さ $PH$ と $\\tan45^\\circ$ の値を入れて、水平距離を求めます。"],
      ["\\tan30^\\circ=\\dfrac{50}{□}", [3], "次に、地点 $A$ からの仰角を使います。"],
      ["\\tan30^\\circ=□", [4]],
      ["AH=□\\div □|=□", [["50", "30", "45"], ["\\dfrac1{\\sqrt3}", "\\sqrt3", "1"], 6], "$AH$ について解き、塔の高さと正接の値を順に入れます。"],
      ["$AH$ と $BH$ の間の角は【】です。", [7], "水平面上の三角形 $AHB$ に注目します。"],
      ["AB^2=(□)^2+□^2|-2\\cdot #1\\cdot #2\\cos □", [["50\\sqrt3", "50", "\\dfrac{50}{\\sqrt3}"], ["50", "50\\sqrt3", "100"], ["30^\\circ", "45^\\circ", "60^\\circ"]], "水平面上の $\\triangle AHB$ に余弦定理を使います。|$$AB^2=AH^2+BH^2-2AH\\cdot BH\\cos\\angle  BHA|$AH,BH$ と地上の角を順に入れます。"],
      ["AB^2=□-□|=□", [8, 9, 11], "平方の和と余弦を含む項をそれぞれ計算します。"],
      ["AB=\\sqrt{2500}=□\\,\\mathrm{m}", [13]],
    ],
  },
  'math-trig-practice-practice-314-main': {
    revision:5, count:8, rows:[
      ["AH=BH=\\dfrac{h}{\\tan45^\\circ}|=\\dfrac{h}{□}|=□", [["1", "\\sqrt3", "\\dfrac1{\\sqrt3}"], 1], "山頂 $D$ の真下を $H$、高さを $h$ とします。仰角の正接は高さを水平距離で割った値です。"],
      ["CH=\\dfrac{h}{\\tan30^\\circ}|=\\dfrac{h}{□}|=□", [["\\dfrac1{\\sqrt3}", "\\sqrt3", "1"], 2], "地点 $C$ からの仰角を使います。"],
      ["\\cos\\angle  BAH=\\dfrac{□^2+□^2-#2^2}{2\\cdot #1\\cdot #2}|=□", [["100", "200", "50"], ["h", "\\sqrt3h", "2h"], 3], "$A$ から見て $B,C$ は同じ方向なので、$\\angle  BAH=\\angle  CAH$ です。$\\triangle ABH$ で余弦定理を使います。|$$\\cos\\angle  BAH=\\dfrac{AB^2+AH^2-BH^2}{2AB\\cdot AH}|$AB,AH,BH$ を順に入れます。"],
      ["AC=AB+BC=□", [["200", "100", "300"]], "次は $\\triangle ACH$ に必要な距離と、対辺の平方を求めます。"],
      ["CH^2=(\\sqrt3h)^2=□", [["3h^2", "\\sqrt3h^2", "9h^2"]]],
      ["\\cos\\angle  CAH=\\dfrac{□^2+□^2-□}{2\\cdot #1\\cdot #2}|=□", [["200", "100", "50"], ["h", "2h", "\\sqrt3h"], ["3h^2", "9h^2", "h^2"], 4], "先ほどと同様に $AC,AH$ と $CH^2$ を用います。"],
      ["2h^2=□", [5], "二つの余弦を等しくおき、両辺に $400h$ を掛けます。|$$20000=40000-2h^2"],
      ["h^2=□", [6]],
      ["h=\\sqrt{10000}=□\\,\\mathrm{m}", [8]],
    ],
  },
  'math-trig-practice-example-48-main': {
    revision:5, count:6, rows:[
      ["2\\pi \\cdot □\\cdot \\dfrac{x}{360}=2\\pi \\cdot □", [["3", "1", "2"], ["1", "3", "2"]], "展開した扇形の半径は母線の長さです。中心角を $x^\\circ$ とすると、弧の長さは底面の円周に等しくなります。母線、底面の半径の順に入れます。"],
      ["x=360\\cdot \\dfrac13=□", [2], "底面の半径と母線の比を使って中心角を求めます。"],
      ["(AA')^2=□^2+#1^2-2\\cdot #1^2\\cdot (□)|=□", [["3", "1", "6"], ["-\\dfrac12", "\\dfrac12", "\\dfrac{\\sqrt3}2"], 4], "展開図で $A$ と $A'$ を結ぶ線分が最短です。二辺がどちらも母線の長さ $l$ なので、余弦定理より、|$$(AA')^2=l^2+l^2-2l^2\\cos x^\\circ|母線の長さと中心角の余弦を入れます。"],
      ["AA'=\\sqrt{27}=□", [6]],
    ],
  },
  'math-trig-practice-practice-315-main': {
    revision:5, count:10, rows:[
      ["OB=\\sqrt{□^2+(□)^2}|=□", [["4", "2", "2\\sqrt5"], ["2\\sqrt5", "4", "\\sqrt5"], 2], "円錐の高さと底面の半径は直角三角形の二辺です。三平方の定理に、半径、高さの順で代入します。"],
      ["OP=\\dfrac{OB}2=□", [3], "$P$ は母線 $OB$ の中点です。"],
      ["360^\\circ\\cdot \\dfrac{□}{□}|=□", [["4", "6", "3"], ["6", "4", "3"], 4], "展開した扇形の弧の長さは底面の円周です。中心角は、底面の半径と母線の長さの比を使って求めます。"],
      ["\\angle  AOP=\\dfrac{240^\\circ}2=□", [5], "$A,B$ は底面の直径の両端なので、対応する弧は扇形の弧の半分です。"],
      ["AP^2=□^2+□^2|-2\\cdot #1\\cdot #2\\cdot (□)|=36+9+□|=□", [["6", "4", "3"], ["3", "6", "4"], 6, ["18", "-18", "36"], 8], "展開図で $A$ と $P$ を結ぶ線分が最短です。余弦定理より、|$$AP^2=OA^2+OP^2-2OA\\cdot OP\\cos\\angle  AOP|$OA,OP$ と $\\angle  AOP$ の余弦を順に入れます。"],
      ["AP=\\sqrt{63}=□", [10]],
    ],
  },
  'math-trig-practice-exercise-26-1': {
    revision:5, count:6, rows:[
      ["\\cos\\theta=□", [1], "$s=\\sin\\theta$ とおき、与えられた和から $\\cos\\theta$ を表します。"],
      ["2s^2-s+□=1", [2], "これを $\\sin^2\\theta+\\cos^2\\theta=1$ に代入します。|$$s^2+\\left(\\dfrac12-s\\right)^2=1|括弧を展開すると、"],
      ["8s^2-4s-□=0", [["3", "1", "4"]], "両辺を $4$ 倍し、すべて左辺に移します。"],
      ["D=(□)^2-4\\cdot □\\cdot (□)|=□", [["-4", "4", "-3"], ["8", "4", "2"], ["-3", "3", "-4"], 4], "二次方程式 $as^2+bs+c=0$ の解の公式を使います。|$$s=\\dfrac{-b\\pm \\sqrt{b^2-4ac}}{2a}|まず、根号の中に $b,a,c$ の順で、符号も含めて代入します。"],
      ["s=\\dfrac{□\\pm \\sqrt{112}}{□}|=□", [["4", "-4", "8"], ["16", "8", "4"], 5], "分子の $-b$ と分母の $2a$ を計算して、根号を簡単にします。"],
      ["\\sin\\theta=□", [6], "$0^\\circ\\le \\theta\\le 180^\\circ$ では $\\sin\\theta\\ge 0$ です。この範囲に合う解を選びます。"],
    ],
  },
  'math-trig-practice-exercise-26-2': {
    revision:4, count:2, rows:[
      ["\\cos\\theta=\\dfrac12-\\sin\\theta|=\\dfrac12-□|=□", [["\\dfrac{1+\\sqrt7}4", "\\dfrac{1-\\sqrt7}4", "\\dfrac{1+\\sqrt7}2"], 2], "和の条件から $\\cos\\theta$ を表し、（1）の結果を代入します。"],
    ],
  },
  'math-trig-practice-exercise-26-3': {
    revision:4, count:5, rows:[
      ["\\tan\\theta=\\dfrac{\\sin\\theta}{\\cos\\theta}|=\\dfrac{□}{□}|=□", [["\\dfrac{1+\\sqrt7}4", "\\dfrac{1-\\sqrt7}4", "\\dfrac{1+\\sqrt7}2"], ["\\dfrac{1-\\sqrt7}4", "\\dfrac{1+\\sqrt7}4", "\\dfrac{\\sqrt7-1}4"], 2], "（1）、（2）で求めた正弦と余弦の比をとります。"],
      ["分母を有理化するために、分子と分母に【】を掛けます。", [3]],
      ["(1-\\sqrt7)(1+\\sqrt7)=□", [4], "和と差の積の公式で分母を計算します。"],
      ["\\tan\\theta=\\dfrac{(1+\\sqrt7)^2}{-6}=\\dfrac{8+2\\sqrt7}{-6}=□", [5], "分子も展開して約分します。"],
    ],
  },
  'math-trig-practice-exercise-27-1': {
    revision:4, count:5, rows:[
      ["4(□)-4t-1=0", [["1-t^2", "1+t^2", "(1-t)^2"]], "$t=\\cos\\theta$ とおきます。正弦と余弦の二乗の関係を使って、左辺を $t$ だけの式にします。"],
      ["(2t-1)(□)=0", [2], "展開して両辺に $-1$ を掛けると $4t^2+4t-3=0$ です。左辺を因数分解します。"],
      ["2t-1=0\\quad\\Rightarrow\\quad t=□", [3], "それぞれの因数を $0$ とおきます。"],
      ["2t+3=0\\quad\\Rightarrow\\quad t=□", [4]],
      ["\\theta=□", [5], "$-1\\le \\cos\\theta\\le 1$ なので、$t=-\\dfrac32$ は除きます。$\\cos\\theta=\\dfrac12$ を満たす角を求めましょう。"],
    ],
  },
  'math-trig-practice-exercise-27-2': {
    revision:5, count:8, rows:[
      ["3(1-\\sin\\theta)=2(□)", [1], "正弦と余弦の二乗の関係を使い、右辺も $\\sin\\theta$ で表します。"],
      ["2\\sin^2\\theta-3\\sin\\theta+□=0", [["1", "5", "-1"]], "ここで $1-\\sin\\theta$ で割ると、$\\sin\\theta=1$ の場合が抜けてしまいます。展開して一方の辺にまとめます。"],
      ["(□)(□)=0", [["2\\sin\\theta-1", "2\\sin\\theta+1", "2\\sin\\theta-2"], ["\\sin\\theta-1", "\\sin\\theta+1", "\\sin\\theta-2"]], "左辺を因数分解します。$\\sin\\theta$ の係数が $2$ の因数を先に書きます。"],
      ["2\\sin\\theta-1=0\\quad\\Rightarrow\\quad\\sin\\theta=□", [4], "それぞれの因数が $0$ になる場合を分けます。"],
      ["\\sin\\theta-1=0\\quad\\Rightarrow\\quad\\sin\\theta=□", [5]],
      ["\\theta=□", [6], "上半円で高さが $\\dfrac12$ の点は二つあります。まず鋭角を求めます。"],
      ["\\theta=180^\\circ-30^\\circ=□", [7], "もう一つはその補角です。"],
      ["\\theta=□", [8], "高さが $1$ の点は上半円の頂点だけです。"],
    ],
  },
  'math-trig-practice-exercise-28-1': {
    revision:11, count:8, rows:[
      ["AB=□\\,\\mathrm{m}", [1], "車は毎秒 $10\\,\\mathrm{m}$ で走り、$A$ から $B$ まで $10$ 秒かかりました。"],
      ["\\angle APB=□", [2], "$B$ での $60^\\circ$ は、$\\triangle ABP$ の外角です。$\\angle BAP=30^\\circ$ のとき、$\\angle APB$ は何度ですか。"],
      ["BP=□\\,\\mathrm{m}", [3], "$\\angle BAP$ と $\\angle APB$ が等しいので、それぞれの角の向かい側にある辺を比べましょう。"],
      ["PQ=BP\\tan\\angle  PBQ|=□\\tan □|=□\\,\\mathrm{m}", [["100", "50", "10"], ["45^\\circ", "60^\\circ", "30^\\circ"], 4], "横から見た直角三角形 $BPQ$ で、$BP$ と仰角を使います。"],
      ["BC=BP\\cos\\angle  CBP|=□\\cos □|=□\\,\\mathrm{m}", [["100", "50", "10"], ["60^\\circ", "30^\\circ", "45^\\circ"], 5], "$P$ から道路に垂線を下ろし、その足を $C$ とします。真上から見た $\\triangle BCP$ で斜辺 $BP$ と $\\angle  CBP$ を使います。"],
      ["□\\div □|=□\\,\\text{秒}", [["50", "100", "10"], ["10", "50", "100"], 6], "かかった時間は、$BC$ の長さを車の速さで割って求めます。"],
      ["BQ=\\sqrt{BP^2+PQ^2}|=\\sqrt{□^2+#1^2}|=□\\,\\mathrm{m}", [["100", "50", "10"], 7], "横から見た $\\triangle BPQ$ で三平方の定理を使います。$BP=PQ$ なので、同じ長さを二度使います。"],
      ["\\cos\\alpha =\\dfrac{BC}{BQ}|=\\dfrac{□}{□}|=□", [["50", "100", "100\\sqrt2"], ["100\\sqrt2", "100", "50"], 8], "道路は $CP$ と鉛直方向の両方に垂直なので、$BC\\perp CQ$ です。直角三角形 $BCQ$ で、$BC$ と $BQ$ を順に入れます。"],
    ],
  },
  'math-trig-practice-exercise-29-1': {
    revision:4, count:2, rows:[
      ["2R=2\\cdot □|=□", [["15", "10", "30"], 1], "正弦定理で $BC$ と角 $A$ を結びます。|$$\\dfrac{BC}{\\sin A}=\\dfrac{CA}{\\sin B}=\\dfrac{AB}{\\sin C}=2R|まず、外接円の直径を求めます。"],
      ["\\sin A=\\dfrac{BC}{2R}|=\\dfrac{□}{□}|=□", [["10", "15", "30"], ["30", "15", "10"], 2], "角 $A$ の対辺と外接円の直径を代入します。"],
    ],
  },
  'math-trig-practice-exercise-29-2': {
    revision:5, count:9, rows:[
      ["\\sin B=\\sqrt{1-\\Bigl(□\\Bigr)^2}|=□", [["\\dfrac35", "\\dfrac45", "\\dfrac53"], 2], "角 $B$ は三角形の内角です。与えられた余弦を使い、正の平方根をとります。"],
      ["AC=2R\\sin B|=□\\cdot □|=□", [["30", "15", "10"], ["\\dfrac45", "\\dfrac35", "\\dfrac13"], 4], "（1）と同じ正弦定理を使います。直径と $\\sin B$ を順に入れます。"],
      ["□^2=x^2+□^2|-2x\\cdot #2\\cdot □", [["24", "30", "10"], ["10", "24", "15"], ["\\dfrac35", "\\dfrac45", "\\dfrac13"]], "$AB=x$ とおきます。角 $B$ の対辺は $AC$ なので、余弦定理より、|$$AC^2=x^2+BC^2-2x\\cdot BC\\cos B|$AC,BC,\\cos B$ の順に代入します。"],
      ["x^2-□x-□=0", [["12", "6", "16"], ["476", "576", "676"]], "すべての項を右辺に集めて整理します。"],
      ["(x-□)^2=476+#1^2|=□", [["6", "12", "3"], 7], "平方完成のため、一次の係数の半分を二乗して両辺に加えます。"],
      ["x=6\\pm \\sqrt{512}=□", [8]],
      ["AB=□", [9], "$AB$ は辺の長さなので、正の解を選びます。"],
    ],
  },
  'math-trig-practice-exercise-29-3': {
    revision:4, count:3, rows:[
      ["\\dfrac12 AB\\cdot AC=\\dfrac12\\cdot (□)\\cdot □|=□", [["6+16\\sqrt2", "16\\sqrt2-6", "24"], ["24", "10", "30"], 1], "二辺とその間の角から面積を求めます。$S=\\dfrac12 AB\\cdot AC\\sin A$ に、まず（2）の $AB,AC$ を順に入れます。"],
      ["S=12(6+16\\sqrt2)\\cdot □|=□", [2, 3], "（1）の $\\sin A$ を掛けます。"],
    ],
  },
  'math-trig-practice-exercise-29-4': {
    revision:5, count:4, rows:[
      ["s=\\dfrac{□+□+(□)}2|=□", [["10", "15", "24"], ["24", "10", "30"], ["6+16\\sqrt2", "16\\sqrt2-6", "6+8\\sqrt2"], 1], "まず、三辺 $BC,AC,AB$ の順で代入し、半周長を求めます。"],
      ["r=\\dfrac{S}s|=\\dfrac{□}{□}", [["24+64\\sqrt2", "20+8\\sqrt2", "6+16\\sqrt2"], ["20+8\\sqrt2", "24+64\\sqrt2", "40+16\\sqrt2"]], "面積と半周長の関係 $S=rs$ より、（3）の面積を半周長で割ります。"],
      ["分母を有理化するために分子と分母に【】を掛けます。", [3], "分子と分母を $4$ で割ると、分母は $5+2\\sqrt2$ です。"],
      ["r=\\dfrac{(6+16\\sqrt2)(5-2\\sqrt2)}{25-8}|=\\dfrac{□}{17}|=□", [["68\\sqrt2-34", "68\\sqrt2+34", "92\\sqrt2-34"], 4], "分母には平方差の公式を使い、分子は展開して同類項をまとめます。"],
    ],
  },
  'math-trig-practice-exercise-30-main': {
    revision:5, count:12, rows:[
      ["V=□", [1], "球の中心と各頂点を結ぶと、高さがすべて $r$ の四つの三角錐に分かれます。表面積を $S$ とすると、"],
      ["S_{ABC}=\\dfrac12\\cdot □^2|=□", [["6", "6\\sqrt2", "3"], 3], "三平方の定理の逆より、$AB,AC,AD$ は互いに垂直です。直角三角形 $ABC$ の二つの直角辺は同じ長さです。"],
      ["V=\\dfrac13 S_{ABC}\\cdot AD|=\\dfrac13\\cdot □\\cdot □|=□", [["18", "36", "18\\sqrt3"], ["6", "6\\sqrt2", "3"], 5], "底面を $\\triangle ABC$ とすると、高さは $AD$ です。三角錐の体積の公式に代入します。"],
      ["S_{BCD}=\\dfrac{\\sqrt3}4(□)^2|=□", [["6\\sqrt2", "6", "\\sqrt6"], 7], "残る面 $BCD$ は正三角形です。面積の公式に一辺の長さを入れます。"],
      ["S=3\\cdot □+□|=□", [["18", "18\\sqrt3", "36"], ["18\\sqrt3", "18", "36\\sqrt3"], 9], "面 $ABC$ と合同な面はほかに二つあります。同じ面積の三面と残る一面を足します。"],
      ["r=\\dfrac{3V}S|=\\dfrac{3\\cdot □}{□}", [["36", "18", "108"], ["18(3+\\sqrt3)", "18(1+\\sqrt3)", "18\\sqrt3"]], "最初の式を $r$ について解き、体積と表面積を順に入れます。"],
      ["r=\\dfrac6{3+\\sqrt3}\\cdot \\dfrac{□}{#1}|=□", [["3-\\sqrt3", "3+\\sqrt3", "1-\\sqrt3"], 12], "約分すると分母は $3+\\sqrt3$ です。平方差の公式を使って有理化しましょう。"],
    ],
  },
  'math-trig-practice-exercise-31-main': {
    revision:5, count:11, rows:[
      ["$0^\\circ\\le \\theta\\le 180^\\circ$ での $t$ の範囲は【】です。", [1], "$t=\\cos\\theta$ とおきます。"],
      ["\\sin^2\\theta=□", [2], "正弦と余弦の二乗の関係を使います。"],
      ["y=4(1-t^2)+4t+3|=□", [4], "この式をもとの式に代入して整理します。"],
      ["y=-4\\left(t-□\\right)^2+8", [5], "平方完成して、放物線の頂点を調べます。"],
      ["-1\\,□\\,\\dfrac12\\,#1\\,1", [["<", ">", "="]], "放物線は上に凸です。頂点の $t$ 座標が定義域に入るか確かめます。"],
      ["\\theta=□", [7], "頂点は区間内にあるので、そこで最大値 $8$ をとります。$t=\\cos\\theta$ に戻します。"],
      ["y(1)=□", [8], "最小値を求めるために、区間の両端での値を比べます。"],
      ["y(-1)=□", [9]],
      ["t=□", [10], "小さい方が最小値です。そのときの $t$ は、"],
      ["\\theta=□", [11], "$t=\\cos\\theta$ に戻すと、"],
    ],
  },
  'math-trig-practice-exercise-32-3': {
    revision:4, count:7, rows:[
      ["\\sin\\theta\\cos\\theta=□", [1], "$\\triangle ABC$ の面積は $\\dfrac12\\sin\\theta\\cos\\theta=\\dfrac29$ なので、"],
      ["\\ell=(\\cos\\theta-\\sin\\theta)(□)", [2], "二つの周長を引くと、共通の辺 $CD$ が消えます。|$$\\ell=\\cos^2\\theta-\\sin^2\\theta+\\cos\\theta-\\sin\\theta|平方差の公式を使い、共通因数をくくると、"],
      ["(\\cos\\theta-\\sin\\theta)^2=1-2\\cdot □|=□", [["\\dfrac49", "\\dfrac29", "\\dfrac89"], 3], "和と差をそれぞれ二乗します。$\\cos^2\\theta+\\sin^2\\theta=1$ なので、積 $\\sin\\theta\\cos\\theta$ の値を入れれば計算できます。"],
      ["(\\cos\\theta+\\sin\\theta)^2=1+2\\cdot \\dfrac49=□", [4], "和の二乗では、同じ積を足します。"],
      ["\\cos\\theta-\\sin\\theta=□", [5], "$0^\\circ<\\theta<45^\\circ$ では $\\cos\\theta>\\sin\\theta>0$ です。どちらも正の平方根をとります。"],
      ["\\cos\\theta+\\sin\\theta=□", [6]],
      ["\\ell=□\\Bigl(□+1\\Bigr)|=□", [["\\dfrac13", "\\dfrac19", "\\dfrac{\\sqrt{17}}3"], ["\\dfrac{\\sqrt{17}}3", "\\dfrac13", "\\dfrac{17}9"], 7], "求めた差と和を、因数分解した式に順に戻します。"],
    ],
  },
  'math-trig-practice-exercise-33-1': {
    revision:4, count:4, ending:"したがって、整数の角度に限ると $34^\\circ\\le \\alpha \\le 49^\\circ$ です。角度を整数に限らないときの条件は $\\dfrac23<\\tan\\alpha <\\dfrac76$ です。", rows:[
      ["HQ=□", [1], "上から見て、ボールの進路とゴール線との交点を $Q$ とします。$PH=15$ より、"],
      ["10+7.5=□\\,\\mathrm{m}", [["17.5", "15", "12.5"]], "近い柱までの距離にゴールの幅を足すと、遠い柱までの距離が分かります。"],
      ["□<15\\tan\\alpha <□", [["10", "7.5", "15"], ["17.5", "15", "10"]], "柱に当たる場合は含みません。$HQ$ が二つの距離の間になる条件を表します。"],
      ["条件を満たす最小の整数の角度は【】です。", [3], "各辺を $15$ で割ると $\\dfrac23<\\tan\\alpha <\\dfrac76$ です。正接はこの範囲で単調に増えるので、三角比の表で境界の両側を調べます。|$$\\tan33^\\circ\\approx0.6494<\\dfrac23<0.6745\\approx\\tan34^\\circ"],
      ["最大の整数の角度は【】です。", [4], "$$\\tan49^\\circ≈1.1504<\\dfrac76<1.1918≈\\tan50^\\circ"],
    ],
  },
  'math-trig-practice-exercise-33-2': {
    revision:4, count:4, rows:[
      ["HQ=PH\\tan\\alpha |=□\\tan □|=□", [["15", "10", "17.5"], ["45^\\circ", "30^\\circ", "60^\\circ"], 1], "まず、真上から見た図で、垂線の長さ $PH$ と射角 $\\alpha $ を使います。"],
      ["d=\\dfrac{PH}{\\cos\\alpha }|=\\dfrac{□}{\\cos □}|=□", [["15", "10", "17.5"], ["45^\\circ", "30^\\circ", "60^\\circ"], 2], "$10<15<17.5$ なので、左右の柱の間を通ります。水平距離 $d$ は直角三角形の斜辺です。"],
      ["h=d\\tan\\beta |=□\\tan □|=□", [["15\\sqrt2", "15", "10"], ["30^\\circ", "45^\\circ", "60^\\circ"], 3], "次に、横から見た図で、水平距離 $d$ と仰角 $\\beta $ を使います。"],
      ["h\\,□\\,2.5", [4], "ゴールの高さ $2.5$ m と比べます。"],
    ],
  },
  'math-trig-practice-exercise-34-1': {
    revision:11, count:16, rows:[
      ["最短経路を表す線分は【】です。", [1], "正四面体の表面を展開します。展開図では、出発点と到着点を結ぶ直線が最短です。"],
      ["A_2A_1=2\\cdot □|=□", [["4", "2", "6"], 2], "三角形 $A_2A_1M$ の辺の長さを調べます。正三角形の一辺は $4$、$M$ は $AD$ の中点です。"],
      ["A_1M=□+\\dfrac{#1}2|=□", [["4", "8", "6"], 3]],
      ["$\\triangle A_2BP$ と $\\triangle A_2A_1M$ の相似比は【】です。", [4], "$BP$ と $A_1M$ は平行なので、対応する辺の比を使います。"],
      ["BP=□\\cdot □|=□", [["6", "8", "4"], ["\\dfrac12", "2", "\\dfrac23"], 6], "対応する辺 $A_1M$ に相似比を掛けます。"],
      ["S_{ABP}=\\dfrac12\\cdot □\\cdot □\\cdot \\sin □|=□", [["4", "3", "6"], ["3", "6", "8"], ["60^\\circ", "30^\\circ", "120^\\circ"], 8], "$\\triangle ABP$ では $\\angle  ABP=60^\\circ$ です。面積の公式 $S_{ABP}=\\dfrac12 AB\\cdot BP\\sin\\angle  ABP$ を使います。"],
      ["\\angle A_2A_1M=□", [9], "次に、最短経路の長さを余弦定理で求めます。"],
      ["A_2M^2=□^2+□^2|-2\\cdot #1\\cdot #2\\cdot □|=□", [["8", "6", "4"], ["6", "8", "3"], 10, 11], "展開図で、二辺とその間の角が分かるので余弦定理を使います。|$$A_2M^2=A_2A_1^2+A_1M^2-2A_2A_1\\cdot A_1M\\cos\\angle  A_2A_1M|$A_2A_1,A_1M$ の長さと余弦の値を順に代入します。"],
      ["A_2M=\\sqrt{52}=□", [13]],
      ["$\\triangle A_1A_2M$ で、その角の対辺は【】です。", [14], "最後に、展開図で $\\angle  BAP$ に対応する角に注目します。"],
      ["\\cos\\angle  BAP=\\dfrac{□+□-□}{2\\cdot □\\cdot □}|=□", [["64", "8", "36"], ["52", "36", "64"], ["36", "6", "52"], ["8", "64", "6"], ["2\\sqrt{13}", "52", "6"], 16], "今度は $A_2$ の角を求めます。分子には $A_2A_1,A_2M,A_1M$ の平方を、分母には角をはさむ二辺の長さを入れます。"],
    ],
  },
}
