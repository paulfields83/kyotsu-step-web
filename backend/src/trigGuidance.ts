import type { PracticeQuestion } from './practiceSchema'

const m = String.raw
const half = m`\dfrac12`, third = m`\dfrac{\sqrt3}{2}`
const inv2 = m`\dfrac1{\sqrt2}`, inv3 = m`\dfrac1{\sqrt3}`, root = m`\sqrt3`
const deg = (n: number) => n + '^\\circ'
type Choices = [string, string, string]
type Blocks = PracticeQuestion['stem']

// These exercises replace the former combined answers with independently graded steps.
export function guideTrig(source: PracticeQuestion): PracticeQuestion {
  const match = /^math-trig-practice-(example-39-[12]|practice-269-[1-9]|practice-255-complete)$/.exec(source.questionId)
  if (!match) return source
  const key = match[1].replace(/^(example|practice)-/, '')
  const table = key === '255-complete'
  if (source.revision !== (table ? 3 : 4)) return source
  const q: PracticeQuestion = {
    ...source, revision: source.revision + 1,
    previousVersions: [...(source.previousVersions ?? []), {questionId:source.questionId, revision:source.revision}],
    refreshFeedbackOnUpgrade: 'steps-and-ending',
    solutionSteps: [], blanks: [], stem: source.stem.slice(0,1),
    completionContent: table ? source.completionContent?.filter(b => b.type === 'table') : undefined,
    assets: table ? [...(source.assets ?? [])] : [],
  }
  function figure(id: string, alt: string, dest: Blocks, name = id) {
    q.assets!.push({id, type:'image', src:'assets/gm-' + name + '.svg', alt})
    dest.push({id:id + '-block', type:'image', assetId:id, alt})
  }
  let pending: Blocks = []
  function say(text: string) {
    pending.push({type:'text', id:'guide-' + q.blanks.length + '-' + pending.length, text})
  }
  function ask(formula: string, values: Choices, hint: string) {
    const n = q.blanks.length + 1
    const id = 'unit-' + key + '-' + n, stepId = id + '-step'
    const position = (n * 7 + Math.floor(n / 3) + key.length) % 3
    const options = values.map((_,i) => {
      const value = values[(3 + i - position) % 3]
      return {id:id + '-o' + (i+1), label:'$' + value + '$', ...(position !== i ? {wrongReason:hint} : {})}
    })
    q.blanks.push({id,stepId,answerType:'single-choice',prompt:'【' + String.fromCodePoint(0x245f+n) + '】',
      ...(formula && {formulaTemplate:formula}), options, hints:[hint],
      correctOptionIds:[options[position].id], explanation:options[position].label})
    q.solutionSteps.push({id:stepId, dependsOn:n===1 ? [] : [q.solutionSteps[n-2].id],
      basis:[], purpose:hint, operation:formula || hint, blankIds:[id], content:pending})
    pending = []
  }
  if (table) {
    q.stem.push(...source.stem.filter(b => b.type === 'image'))
    say(m`単位円の上半分で、角 $\theta$ に対応する点を $P(x,y)$ とします。三角比を $x$、$y$ で表しましょう。`)
    ask(m`\sin\theta=□`, ['y','x',m`\dfrac yx`], '点 P の高さに注目しましょう。')
    ask(m`\cos\theta=□`, ['x','y',m`\dfrac yx`], '点 P の横の位置に注目しましょう。')
    ask(m`\tan\theta=□\quad(x\ne0)`,[m`\dfrac yx`,m`\dfrac xy`,'xy'],'直線 OP の傾きを考えましょう。')
    say(m`まず、点 $P$ が座標軸上にあるときの値を求めましょう。`)
    figure('unit-axes','上半円と座標軸の交点と、それぞれに対応する角。',pending)
    ask(m`\sin 0^\circ=□`,['0','1','-1'],'点 (1, 0) の y 座標を読み取ります。')
    ask(m`\tan 90^\circ=□`,[m`\text{定義されない}`,'0','1'],'分母の x が 0 のとき、割り算ができるか考えます。')
    ask(m`\cos 180^\circ=□`,['-1','1','0'],'点 (−1, 0) の x 座標を読み取ります。')
    say('次に、二つの直角三角形の辺の比を使って、鋭角の三角比を求めましょう。')
    figure('unit-triangles','辺の比が 1：√3：2 と 1：1：√2 の直角三角形。',pending)
    const sin = '対辺の長さを斜辺の長さで割ります。'
    const cos = '底辺の長さを斜辺の長さで割ります。'
    const tan = '対辺の長さを底辺の長さで割ります。'
    ask(m`\sin30^\circ=□`,[half,third,inv2],sin)
    ask(m`\tan30^\circ=□`,[inv3,root,half],tan)
    ask(m`\cos45^\circ=□`,[inv2,half,third],cos)
    ask(m`\tan45^\circ=□`,['1',inv2,root],tan)
    ask(m`\sin60^\circ=□`,[third,half,inv2],sin)
    ask(m`\cos60^\circ=□`,[half,third,inv2],cos)
    say(m`鈍角の三角比は、すでに求めた鋭角の三角比を利用して求めることができます。まず、$120^\circ$ の場合を考えましょう。`)
    ask(m`180^\circ-120^\circ=□`,[60,30,45].map(deg) as Choices,'二つの角の和は 180° です。')
    const symmetric = q.assets![1]
    pending.push({id:'reflection',type:'image',assetId:symmetric.id,alt:symmetric.alt})
    say(m`$y$ 軸に関して対称な二点では、$x$ 座標の符号だけが変わります。`)
    const height = '左右の点の高さは同じです。'
    const sign = 'x 座標の符号が変わることに注意しましょう。'
    ask(m`\sin120^\circ=\sin60^\circ=□`,[third,'-'+third,half],height)
    ask(m`\cos120^\circ=-\cos60^\circ=□`,['-'+half,half,'-'+third],sign)
    ask(m`\tan120^\circ=-\tan60^\circ=□`,['-'+root,root,'-'+inv3],sign)
    say(m`同様に、$135^\circ$ と $150^\circ$ の三角比を求めましょう。`)
    ask(m`\sin135^\circ=□`,[inv2,'-'+inv2,half],height)
    ask(m`\tan135^\circ=□`,['-1','1','-'+inv2],sign)
    ask(m`\cos150^\circ=□`,['-'+third,third,'-'+half],sign)
    ask(m`\tan150^\circ=□`,['-'+inv3,inv3,'-'+root],sign)
    return q
  }

  figure('unit-semicircle','原点 O を中心とする半径 1 の上半円。',q.stem,'unit-semicircle-outline')
  say(m`単位円の上半分で、角 $\theta$ に対応する点を $P(x,y)$ とします。`)
  function boundary(description: string) {
    figure('unit-' + key + '-lines',description,pending)
  }
  function region(description: string) {
    say(description)
    figure('unit-' + key + '-arcs','条件を満たす部分を青で示した上半円。白丸は端点を含まず、黒丸は含みます。',pending)
    say('青い部分に対応する角の範囲を読み取りましょう。白丸の点は含めず、黒丸の点は含めます。')
  }
  function angle(n: number, hint: string) {
    const others = [30,45,60,120,135,150,0,180].filter(t => t!==n && (n===0 || n===180 || (n>90)===(t>90)))
    ask(m`\theta=□`,[deg(n),deg(others[0]),deg(others[1])],hint)
  }
  function pair(lo: number) {
    say(m`右側の交点に対応する鋭角を求めましょう。`)
    angle(lo,'鋭角の sin の値を思い出しましょう。')
    say(m`左側の交点は、右側の交点と $y$ 軸に関して対称です。`)
    ask(m`\theta=180^\circ-` + deg(lo) + '=□',[deg(180-lo),deg(90+lo===180-lo?120:90+lo),deg(lo)],'二つの角の和は 180° です。')
  }
  function interval(a: number, b: number, left: boolean, right: boolean, second = false) {
    const form = (l:boolean,r:boolean) => deg(a) + (l?'\\le':'<') + '\\theta' + (r?'\\le':'<') + deg(b)
    ask(second ? m`\text{または}\quad □` : '□',[form(left,right),form(!left,right),form(left,!right)],'不等号に等号があるか、両端の点を確かめましょう。')
  }
  const slope = m`$\tan\theta$ は直線 $OP$ の傾きです。$\theta=90^\circ$ では直線が垂直になり、傾きは定義されません。`
  const positive = '右上がりの直線では、傾きが大きいほど角も大きくなります。'
  const horizontal = '上半円と水平線の交点を原点と結んだ図。'
  const vertical = '上半円と垂直な直線の交点を原点と結んだ図。'
  const tangent = '原点を通り、境界の傾きをもつ直線と上半円。'
  const reflect = 'y 軸に関して対称な点の x 座標は、符号だけが異なります。'
  switch (key) {
    case '39-1':
    case '269-1':
    case '269-2': {
      const ex = key==='39-1', middle = key==='269-1'
      const value = ex ? third : middle ? inv2 : half
      say(m`$\sin\theta$ は点 $P$ の $y$ 座標です。まず、不等号を等号に置き換えたとき、点 $P$ がどの水平線上にあるか考えましょう。`)
      ask('y=□',[value,'-'+value,ex?half:third],'等号が成り立つときの高さに注目します。')
      boundary(horizontal)
      pair(ex ? 60 : middle ? 45 : 30)
      region(middle ? '不等号が「>」なので、水平線より上の弧を選びます。交点は含めません。'
        : ex ? '求めるのは水平線より下の部分です。左右に分かれた二つの弧に注目しましょう。'
        : '水平線より下の二つの弧を選びます。等号があるので、交点も含めます。')
      if (middle) interval(45,135,false,false)
      else {
        interval(0,ex?60:30,true,!ex)
        interval(ex?120:150,180,!ex,true,true)
      }
      break
    }
    case '269-3':
    case '269-4': {
      const inclusive = key==='269-3'
      const value = inclusive ? third : inv2
      say(m`$\cos\theta$ は点 $P$ の $x$ 座標です。等号が成り立つとき、点 $P$ がどの直線上にあるか考えましょう。`)
      ask('x=□',['-'+value,value,'-'+half],'直線は y 軸の左側にあります。')
      boundary(vertical)
      say(m`交点を $y$ 軸に関して対称に移すと、$x$ 座標は $` + value + m`$ になります。対応する鋭角を $180^\circ$ から引いて、もとの角を求めましょう。`)
      angle(inclusive?150:135,reflect)
      region(inclusive ? '直線上とその左側にある点を選びます。' : '直線より左側にある点を選びます。直線上の点は含めません。')
      interval(inclusive?150:135,180,inclusive,true)
      break
    }
    case '39-2':
    case '269-5':
    case '269-6': {
      const ex = key==='39-2', high = key==='269-6'
      say(slope)
      say('まず、等号が成り立つときの直線の傾きを求めましょう。')
      ask(m`\tan\theta=□`,ex?[inv3,root,'-'+inv3]:high?[root,inv3,'-'+root]:['1','-1','0'],'不等式で等号が成り立つ値を確認します。')
      boundary(tangent)
      if(ex) {
        say(m`傾きが $0$ になるのは、点 $P$ が $x$ 軸上にあるときです。まず、右端の角を求めます。`)
        angle(0,'右端は角の始まりです。')
        say('次に、左端の角を求めます。')
        angle(180,'左端は右端から半回転した位置です。')
      }
      say('図の右上がりの直線と、$x$ 軸の正の向きとのなす角を求めましょう。')
      angle(ex?30:high?60:45,positive)
      region(positive + (ex ? m`$90^\circ<\theta<180^\circ$ では傾きは負ですが、左端では再び $0$ になります。` :
        high ? m`図の直線と同じか、それより傾きが大きい部分を選びます。$90^\circ$ は含めません。` :
          m`傾きが正で、図の直線の傾き以下になる部分を選びます。傾きが $0$ の両端は含めません。`))
      if(ex) {
        interval(0,30,true,true)
        say('左端の一点も忘れずに加えましょう。')
        ask(m`\text{または}\quad\theta=□`,[deg(180),deg(90),deg(150)],'左端では直線 OP が水平です。')
      } else if (high) interval(60,90,true,false)
      else interval(0,45,false,true)
      break
    }
    case '269-7':
      say(m`各辺を $2$ で割って、点 $P$ の高さ $\sin\theta$ の範囲を求めましょう。`)
      ask('□',[half+'<\\sin\\theta\\le'+third,half+'\\le\\sin\\theta<'+third,half+'<\\sin\\theta<'+third],'正の数で割ると、不等号の向きは変わりません。')
      boundary(horizontal)
      say(m`まず、下の水平線 $y=\dfrac12$ と上半円の交点を考えます。`)
      pair(30)
      say(m`次に、上の水平線 $y=\dfrac{\sqrt3}{2}$ についても同じように考えます。`)
      pair(60)
      region('二本の水平線の間にある弧を選びます。上の直線との交点だけを含めます。')
      interval(30,60,false,true)
      interval(120,150,true,false,true)
      break
    case '269-8':
      say(m`各辺を $-2$ で割ると、不等号の向きが逆になります。小さい順に並べて、点 $P$ の $x$ 座標の範囲を求めましょう。`)
      ask('□',['-'+third+'<\\cos\\theta\\le-'+half,'-'+third+'\\le\\cos\\theta<-'+half,half+'\\le\\cos\\theta<'+third],'負の数で割った後も、等号が付くのは同じ境界です。')
      boundary(vertical)
      say(m`$\cos\theta=x$ なので、右の直線 $x=-\dfrac12$ との交点から考えます。$y$ 軸に関して対称な点を使って、角を求めましょう。`)
      angle(120,reflect)
      say(m`次に、左の直線 $x=-\dfrac{\sqrt3}{2}$ との交点に対応する角を求めます。`)
      angle(150,reflect)
      region('二本の直線の間の弧を選びます。右の直線との交点だけを含めます。')
      interval(120,150,true,false)
      break
    case '269-9':
      say(slope)
      say(m`各辺を $\sqrt3$ で割り、傾きの範囲を求めましょう。`)
      ask('□',['-'+inv3+'<\\tan\\theta<'+root,'-'+root+'<\\tan\\theta<'+inv3,'-'+inv3+'\\le\\tan\\theta<'+root],'各辺を同じ正の数で割ります。')
      boundary(tangent)
      say(m`まず、傾きが $\sqrt3$ の直線に対応する鋭角を求めます。`)
      angle(60,positive)
      say(m`傾きが $-\dfrac1{\sqrt3}$ の直線では、傾きが $\dfrac1{\sqrt3}$ のときの鋭角を $180^\circ$ から引きます。`)
      angle(150,'補角の tan は符号が逆になります。')
      region(m`$90^\circ$ の前後で分けて考えます。右側では傾きが $\sqrt3$ より小さく、左側では $-\dfrac1{\sqrt3}$ より大きい部分を選びます。`)
      interval(0,60,true,false)
      interval(150,180,false,true,true)
      break
  }
  return q
}
