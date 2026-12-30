import type { PracticeQuestion } from './practiceSchema'

type Blank = PracticeQuestion['blanks'][number]
type Blocks = PracticeQuestion['stem']
const r = String.raw
const difference = '(a-b)(a+b)=a^2-b^2'
const prose = (id: string, text: string): Blocks[number] => ({ id, type: 'text', text })

// Add the new calculations after the source pack's calculation expansion.
// Retain option and blank IDs for unchanged work so saved answers still apply.
function sequence(q: PracticeQuestion) {
  const blanks: Blank[] = []
  const solutionSteps: PracticeQuestion['solutionSteps'] = []
  const question: PracticeQuestion = {
    ...q, blanks, solutionSteps, revision: q.revision + 1,
    previousVersions: [...(q.previousVersions ?? []), { questionId: q.questionId, revision: q.revision }],
  }

  function add(b: Blank, form: string, purpose: string, content: Blocks = [], hints = b.hints) {
    const inline = form.includes('【')
    const answer = b.options.find(o => b.correctOptionIds.includes(o.id))!
    blanks.push({
      ...b, prompt: inline ? form : '【' + (blanks.length + 1) + '】',
      formulaTemplate: inline ? undefined : form, hints, explanation: answer.label,
    })
    solutionSteps.push({
      id: b.stepId, dependsOn: solutionSteps.length ? [solutionSteps[solutionSteps.length - 1].id] : [],
      basis: [], purpose, operation: purpose, content, blankIds: [b.id],
    })
  }

  function keep(n: number, form: string, purpose: string, content: Blocks = [], hints?: string[]) {
    const source = q.blanks[n - 1]
    const options = source.options.map(o => {
      if (!o.wrongReason) return o
      const reason = o.wrongReason
        .replace(/見よう。/g, '見ましょう。').replace(/選ぼう。/g, '選びましょう。')
        .replace(/使おう。/g, '使いましょう。').replace(/比べよう。/g, '比べましょう。')
        .replace(/確かめよう。/g, '確かめましょう。').replace(/考えよう。/g, '考えましょう。')
        .replace(/見直そう。/g, '見直しましょう。').replace(/かけよう。/g, '掛けましょう。')
        .replace(/置こう。/g, '置きましょう。').replace(/割ろう。/g, '割りましょう。')
        .replace(/引こう。/g, '引きましょう。').replace(/注目しよう。/g, '注目しましょう。')
        .replace(/計算しよう。/g, '計算しましょう。')
      return { ...o, wrongReason: reason }
    })
    add({ ...source, options }, form, purpose, content, hints)
  }

  function insert(id: string, form: string, choices: [string, string, string], purpose: string, content: Blocks = []) {
    const options = choices.map((choice, i) => ({
      id: id + '-o' + (i + 1), label: '$' + choice + '$', ...(i ? { wrongReason: purpose } : {}),
    }))
    add({ id, stepId: id + '-step', answerType: 'single-choice', options, correctOptionIds: [options[0].id],
      prompt: form, explanation: options[0].label }, form, purpose, content)
  }
  return { question, keep, insert }
}

function tower(q: PracticeQuestion) {
  const { question, keep, insert } = sequence(q)
  const figure = (n: number) => q.solutionSteps[n - 1].content.filter(c => c.type === 'image')
  question.completionContent = q.completionContent?.filter(c => c.id === 'r07-ex35-1-b32')
  keep(1, '塔の高さは【①】の長さです。', '塔の根元と先端を結ぶ線分を確認しましょう。')
  keep(2, 'まず、地点 $B$ での仰角 $45^\\circ$ を含む【②】に注目します。',
    '塔の高さと、地点 $B$ から塔の根元までの水平な距離を表す辺を探しましょう。',
    [prose('tower-model', r`塔の高さを $PH=x\,\mathrm m$ とおきます。`)])
  keep(3, r`\tan45^\circ=\dfrac{PH}{□}`, '分母は地点 $B$ から塔の根元までの水平な距離です。', figure(3))
  insert('tower-near-x', r`\tan45^\circ=\dfrac{□}{BH}`, ['x', '10', '10+x'], '分子の $PH$ に塔の高さを代入します。')
  keep(4, r`\tan45^\circ=□`, '直角二等辺三角形では、直角をはさむ二辺の長さが等しくなります。')
  keep(5, 'BH=□', '分数の値が $1$ になるとき、分子と分母は等しくなります。')
  keep(6, 'AH=□', '$A$ から $H$ までの距離は、$AB$ と $BH$ の和です。', figure(6))
  keep(7, r`\tan30^\circ=\dfrac{PH}{□}`, '地点 $A$ から塔の根元までの水平な距離を分母に置きます。')
  insert('tower-far-x', r`\tan30^\circ=\dfrac{□}{AH}`, ['x', '10+x', '10'], 'どちらの地点から見ても塔の高さは同じです。')
  insert('tower-far-base', r`\tan30^\circ=\dfrac{x}{□}`, ['10+x', 'x', '10-x'], '先ほど求めた $AH$ の式を代入します。')
  keep(8, r`\tan30^\circ=□`, r`$30^\circ$ の対辺は、直角をはさむ二辺のうち短い方です。`)
  keep(9, 'x=□', '両辺に分母の $10+x$ を掛けます。')
  insert('tower-clear-denominator', '□=10+x', [r`\sqrt3 x`, '3x', r`x+\sqrt3`], r`両辺に $\sqrt3$ を掛けます。`)
  insert('tower-subtract-x', r`\sqrt3 x-□=10`, ['x', '10', r`\sqrt3 x`], '右辺に $10$ だけを残すために、両辺から同じ項を引きます。')
  insert('tower-collect-x', '□=10', [r`(\sqrt3-1)x`, r`(\sqrt3+1)x`, r`\sqrt2 x`], '左辺の二つの項を $x$ でくくります。')
  keep(11, 'x=□', '$x$ の係数で両辺を割ります。')
  keep(12, r`x=\dfrac{10}{\sqrt3-1}\times\dfrac{□}{\sqrt3+1}`, '分母の積が平方の差になる組を考えましょう。',
    [prose('tower-rationalize', '分母を有理化しましょう。')], ['$' + difference + '$'])
  insert('tower-factor-denominator', r`x=\dfrac{10}{\sqrt3-1}\times\dfrac{\sqrt3+1}{□}`,
    [r`\sqrt3+1`, r`\sqrt3-1`, r`\sqrt3`], '分数の値を変えないように、分子と分母に同じ数を掛けます。')
  keep(14, r`x=\dfrac{□}{(\sqrt3-1)(\sqrt3+1)}`, '分子では $10$ にかっこ全体を掛けます。')
  keep(15, r`x=\dfrac{10(\sqrt3+1)}{□}`, '二つの分母を掛け合わせます。')
  keep(16, r`(\sqrt3-1)(\sqrt3+1)=□`, r`$\sqrt3$ の平方から $1$ の平方を引きます。`)
  keep(17, r`\dfrac{10(\sqrt3+1)}{2}=□`, 'かっこの外の係数を約分します。')
  return question
}

function tree(q: PracticeQuestion) {
  const { question, keep, insert } = sequence(q)
  const outline = { id: 'trig-244-outline', type: 'image' as const, src: 'assets/gm-acute-244-outline.svg',
    alt: '左から順に点 A、B、H が一直線上に並び、H の真上の点 P と各点を結んだ図です。' }
  question.assets = [outline, ...(q.assets ?? [])]
  question.stem = [
    prose('trig-244-problem', r`地点 $A$ から木の先端 $P$ を見上げると、仰角は $45^\circ$ でした。木に向かって水平に $4\,\mathrm m$ 進み、地点 $B$ からもう一度 $P$ を見上げると、仰角は $60^\circ$ でした。目の高さは考えずに、木の高さを求めましょう。`),
    { id: 'tree-outline', type: 'image', assetId: outline.id, alt: outline.alt },
  ]
  question.fullExplanation = r`木の高さを $x\,\mathrm m$ とすると、$BH=\dfrac{x}{\sqrt3}$ です。$PH=AH$ より、$x=4+\dfrac{x}{\sqrt3}$ となります。これを解くと $x=\dfrac{4\sqrt3}{\sqrt3-1}=2(3+\sqrt3)$ です。`
  keep(1, r`移動した距離 $4\,\mathrm m$ は、線分【①】の長さです。`, '出発した地点と移動後の地点を結びます。',
    [prose('tree-model', r`木の根元を $H$ とし、木の高さを $PH=x\,\mathrm m$ とおきます。`)])
  keep(2, r`地点 $B$ からの仰角 $60^\circ$ は【②】です。`, '頂点は $B$ です。木の根元に向かう水平な線と、先端に向かう視線でできる角を考えます。')
  insert('tree-near-height', r`\tan60^\circ=\dfrac{□}{BH}`, ['PH', 'BP', 'AH'], '分子には仰角の向かい側にある辺を置きます。',
    [...q.solutionSteps[0].content.filter(c => c.type === 'image'), prose('tree-near', '直角三角形 $BHP$ に注目しましょう。')])
  keep(3, r`\tan60^\circ=\dfrac{PH}{□}`, '分母には地点 $B$ から木の根元までの水平な距離を置きます。')
  insert('tree-near-x', r`\tan60^\circ=\dfrac{□}{BH}`, ['x', '4', '4+x'], '$PH$ に木の高さを代入します。')
  keep(4, r`\tan60^\circ=□`, r`$60^\circ$ の対辺は、直角をはさむ二辺のうち長い方です。`)
  keep(6, 'BH=□', r`$x$ を $\tan60^\circ$ の値で割ります。`)
  keep(7, 'AH=□', '$B$ は $A$ と $H$ の間にあります。')
  insert('tree-far-height', 'PH=□', [r`AH\tan45^\circ`, r`BH\tan45^\circ`, r`AH\tan60^\circ`],
    r`直角三角形 $AHP$ では、$\tan45^\circ$ は高さと水平な距離の比です。`,
    [prose('tree-far', r`次に、地点 $A$ からの仰角 $45^\circ$ を使って、木の高さ $PH$ を $AH$ で表しましょう。`)])
  keep(8, r`\tan45^\circ=□`, '直角二等辺三角形の二つの直角辺を比べましょう。')
  keep(9, 'PH=□', '$AH$ を二つの線分の長さの和で表します。')
  keep(10, 'x=□', '$AB$ の長さと、先ほど求めた $BH$ の式を代入します。')
  keep(11, '□', r`右辺の両方の項と左辺に $\sqrt3$ を掛けます。`, [prose('tree-solve', 'この方程式を解きましょう。')])
  keep(12, r`(□)x=4\sqrt3`, '両辺から $x$ を引き、左辺を $x$ でくくります。')
  keep(13, 'x=□', '$x$ の係数で両辺を割ります。')
  keep(14, r`(\sqrt3-1)(□)`, '平方の差を作るには、二つのかっこの中の符号を逆にします。',
    [prose('tree-rationalize', '分母を有理化するために、次の公式を使って分母の積を平方の差に変えましょう。'),
      { id: 'tree-difference', type: 'latex', display: 'block', latex: difference }])
  keep(15, r`(\sqrt3-1)(\sqrt3+1)=□`, r`$\sqrt3$ と $1$ をそれぞれ二乗して、差を求めます。`)
  keep(16, r`4\sqrt3(\sqrt3+1)=□`, r`かっこの中の両方の項に $\sqrt3$ を掛けます。`)
  keep(17, 'x=□', '計算した分子と分母を使って分数を作ります。')
  keep(18, r`\dfrac{4(3+\sqrt3)}{2}=□`, 'かっこの外の係数を約分します。')
  return question
}

export function reviseHeightPractice(q: PracticeQuestion): PracticeQuestion {
  if (q.questionId === 'math-trig-practice-example-35-main' && q.revision === 3) return tower(q)
  if (q.questionId === 'math-trig-practice-practice-244-main' && q.revision === 8) return tree(q)
  return q
}
