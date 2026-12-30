import type { PublicPracticeQuestion as Question } from '../domain/practice'

type Block = Question['stem'][number]

// Only for parts without a source drawing. Never borrow measurements
// from another part or show a diagram from a later solution step early.
export function supplementaryFigure(id: string) {
  if (/^math-trig-practice-(?:example-39|practice-(?:256|260|265|269))-\d+$/.test(id)) {
    return { src:'geometry-parts/semicircle.svg', alt:'原点 O を中心とする単位円の上半分。正の x 軸上の端点は A です。' }
  }
  const descriptions: Record<string,string> = {
    '261-1': '原点を通る直線 y = −x と、x 軸の正の向きから測った角 θ。',
    '270-3': '三角形 ABC で、角 A は 30 度、辺 BC は 2、辺 AC は 2√2。図は一例です。',
    '271-2': '半径 8 の円に内接する三角形 ABC。角 A は 120 度、辺 BC の長さを a とします。',
    '271-3': '半径 5 の円と長さ 5√3 の弦 BC。頂点 A の位置を考えます。',
  }
  const key = id.replace(/^math-trig-practice-practice-/,'')
  if (key !== id && descriptions[key]) return { src:'geometry-parts/' + key + '.svg', alt:descriptions[key] }
}

function clean(block: Block, index: number): Block[] {
  if (block.type === 'image') return []
  if (block.type !== 'text') return [block]
  const number = '(' + (index + 1) + ')'
  let text = block.text.replace('原図 ' + number + ' ', '図')
  // Keep references to earlier parts, such as "(1)の結果".
  if (text.startsWith(number)) text = text.slice(number.length).trim()
  if (text.startsWith('＊' + number)) text = '＊' + text.slice(number.length+1).trim()
  return text ? [{ ...block, text }] : []
}

export function exerciseLayout(questions: Question[]) {
  const stems = questions.map((q,i) => q.stem.flatMap(block => clean(block,i)))
  const first = stems.map(blocks => blocks[0]?.type === 'text' ? blocks[0].text : '')
  const shared: Block[] = []
  const header = (text: string) => shared.push({id:'common',type:'text',text})
  function split(intro: string, rest: string[]) {
    header(intro)
    stems.forEach((blocks,i) => {
      blocks.splice(0,1,...(rest[i] ? [{id:'task', type:'text' as const, text:rest[i]}] : []))
    })
  }
  // Split only at complete sentences, never inside a formula.
  const common = first[0].split('。').slice(0,-1).reduce((prefix, sentence) => {
    const candidate = prefix + sentence + '。'
    return first.every(t => t.startsWith(candidate)) ? candidate : prefix
  }, '')
  const range = '$0^\\circ\\le\\theta\\le180^\\circ$'
  const prefix = [
    '原図の直方体から三角柱を切り取った立体の辺を延長した直線について、',
    '原図の直方体を半分にした立体で、', '原図の立方体について、',
    '1辺8の立方体ABCD–EFGHからできる正四面体BDEGについて、',
  ].find(p => first.every(t => t.startsWith(p)))
  if (prefix) {
    split(prefix.replace('原図','図') + '次の問いに答えよ。',first.map(t => t.slice(prefix.length)))
  } else if (first.every(t => t.startsWith('原図の正六角柱で '))) {
    split('図の正六角柱で、次の二直線のなす角 $\\theta$（$0^\\circ\\le\\theta\\le90^\\circ$）を求めよ。',
      first.map(t => t.slice('原図の正六角柱で '.length).split(' のなす角')[0]))
  } else if (first.every(t => t.startsWith('正四面体の各辺の三等分点を通る平面で4つの角を切り取'))) {
    split('正四面体の各辺の三等分点を通る平面で4つの角を切り取る。',
      first.map(t => t.replace(/^.*切り取(?:る。|った立体の、|った立体について、)/,'')))
  } else if (first.every(t => t.startsWith('1辺5の正八面体ABCDEFの各面の重心を頂点とする立体の'))) {
    split('1辺5の正八面体 $ABCDEF$ の各面の重心を頂点とする立体を考えます。',
      first.map(t => t.split('立体の')[1]))
  } else if (first.every(t => t.startsWith('1辺5の正八面体の'))) {
    split('1辺の長さが $5$ の正八面体について、次の問いに答えよ。',first.map(t => t.slice('1辺5の正八面体の'.length)))
  } else if (first.every(t => t.startsWith('原図の線分ABを '))) {
    split('図の線分 $AB$ を次の比に内分または外分する点を記入せよ。',first.map(t => t.slice('原図の線分ABを '.length).replace('を記入せよ。','')))
  } else if (first.every(t=>t.startsWith('三角比の表を使って、$'))) {
    const inverse = first[0].includes('を満たす鋭角')
    split(inverse ? '三角比の表を使って、次の式を満たす鋭角 $\\theta$ のおよその大きさを求めよう。'
      : '三角比の表を使って、次の角の正弦、余弦、正接を求めよう。', first.map(t => '$'+t.split('$')[1]+'$'))
  } else if (common) {
    const rest = first.map(t => t.slice(common.length).trim())
    if (first.every(t=>t.endsWith('AM と AD の長さを求めよう。')) && questions.length === 2) {
      split(common.replace('AM と AD の長さを求めよう。','次の線分の長さを求めよう。'), ['$AM$', '$AD$'])
    } else split(common, rest)
  } else if (first.every(t => t.startsWith(range + ' で ') || t.startsWith(range + ' における '))) {
    split(range + ' とします。', first.map(t => t.slice(range.length).replace(/^ (で|における) /,'')))
  } else if (first.every(t => t.startsWith('空間の異なる2直線と異なる2平面について「'))) {
    split('空間の異なる2直線と異なる2平面について、次の命題は常に正しいでしょうか。',
      first.map(t => t.slice(t.indexOf('「')+1,t.lastIndexOf('」'))))
  } else if (first.every(t => t.includes('$\\sin A/13=\\sin B/8=\\sin C/7$'))) {
    split('三角形 $ABC$ で、$\\sin A/13=\\sin B/8=\\sin C/7$ とします。',
      first.map(t => t.slice(t.lastIndexOf('で')+1)))
  } else if (first.every(t => t.includes('$AB=4,BC=3,CD=1,DA=2$'))) {
    split('円に内接する四角形 $ABCD$ で、$AB=4,BC=3,CD=1,DA=2$ とします。',
      ['対角線 $AC$ を求めよ。','四角形 $ABCD$ の面積を求めよ。'])
  }
  const parts = stems.map((blocks,i) => {
    const result = (b: Block) => b.type === 'text' && b.text.startsWith('ここで使う ')
    const starred = blocks.some(b => b.type === 'text' && b.text === '＊')
    const previous = blocks.filter(result).map(b => b.type === 'text'
      ? {...b, text:b.text.replace(/^ここで使う .*?(\(\d+\)) の結果：/,'$1 の結果より、')} : b)
    const requires = previous.flatMap(b => {
      const number = b.type === 'text' && b.text.match(/^\((\d+)\)/)
      return number ? [Number(number[1])-1] : []
    })
    if (i > 0 && questions[i].questionId.startsWith('math-trig-practice-practice-268-')) requires.push(0)
    return { prompt: blocks.filter(b => !result(b) && !(b.type === 'text' && b.text === '＊')), previous, requires, starred }
  })
  return { shared, parts }
}
