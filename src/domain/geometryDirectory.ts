import { exerciseParts } from './geometryExercises'
import type { PracticeQuestionSummary } from './practice'

type Summary = PracticeQuestionSummary
export const isGeometryId = (id: string) => /^math-(geo|trig)-practice-(practice|exercise|example)-/.test(id)
export const directoryHref = (id: string) => '/learn?geometry=' + encodeURIComponent(id)
export const sessionHref = (id: string) => '/practice/session/' + id
export const progressKey = (q: Pick<Summary,'questionId' | 'revision'>) =>
  'kyotsu-geometry-guided-practice:' + q.questionId + ':r' + q.revision

// Start a new heading at a source exercise, without sorting or renumbering it.
const starts: Record<string, [string,string]> = {
  'acute-ratios': ['三角比の基礎','三角比基础'],
  '242': ['三角比の応用','三角比应用'],
  'ratio-relations': ['三角比の相互関係','三角比的相互关系'],
  'extended-ratios': ['三角比の拡張','三角比的扩展'],
  '261': ['直線の傾きと角','直线的斜率与角'],
  '264': ['三角比の大小と式の値','三角比的大小与求值'],
  'sine-cosine-laws': ['正弦定理と外接円','正弦定理与外接圆'],
  '272': ['余弦定理と辺・角の関係','余弦定理与边角关系'],
  '280': ['三角形の辺と角を求める','求三角形的边与角'],
  'example-41': ['線分の長さと三角比','线段长度与三角比'],
  'example-43': ['辺と角の関係の証明','边角关系的证明'],
  area: ['三角形と四角形の面積','三角形与四边形的面积'],
  'example-45': ['円と多角形の面積','圆与多边形的面积'],
  spatial: ['立体の切り口と体積','立体截面与体积'],
  '311': ['立体と球・距離と展開図','立体与球、距离与展开图'],
  'theme-1': ['三角形の辺の比','三角形的边长比'],
  'theme-2': ['三角形の五心','三角形的五心'],
  'theme-3': ['チェバ・メネラウスと面積比','塞瓦定理、梅涅劳斯定理与面积比'],
  'theme-4': ['三角形の辺と角','三角形的边与角'],
  'theme-5': ['円周角と円に内接する四角形','圆周角与圆内接四边形'],
  'theme-6': ['接線と方べき','切线与圆幂'],
  '200': ['方べきの定理とその逆','圆幂定理及其逆定理'],
  'theme-7': ['2つの円','两圆的位置关系'],
  'theme-8': ['作図','作图'],
  'theme-9': ['直線と平面','直线与平面'],
  'theme-10': ['多面体','多面体'],
  review: ['章末演習','章末练习'],
}

export function directoryGroups(questions: Summary[]) {
  const groups: { id: string; title: [string,string]; items: Summary[]; offset: number }[] = []
  questions.forEach((q,i) => {
    const topic = q.questionId.includes('-exercise-') ? 'review' : q.subcategory
    const anchor = q.questionId.match(/-practice-(?:practice-)?((?:example-)?\d+)-/)?.[1]
    const split = anchor && starts[anchor] ? anchor : undefined
    if (!i || split || q.subcategory !== questions[i-1].subcategory) {
      const label = q.subcategoryLabel ?? q.subcategory
      groups.push({id: q.questionId, title: starts[split ?? topic] ?? [label,label], items: [], offset:i})
    }
    groups[groups.length-1].items.push(q)
  })
  return groups
}

export type DirectoryPosition = { open: string[]; last?: string; top?: number }
export function readPosition(key: string): DirectoryPosition | undefined {
  try {
    const value = JSON.parse(sessionStorage.getItem('geometry-list:' + key) ?? 'null')
    if (Array.isArray(value?.open)) return value
  } catch { /* Session storage may be disabled. */ }
}
export function savePosition(key: string, position: DirectoryPosition) {
  try { sessionStorage.setItem('geometry-list:' + key, JSON.stringify(position)) } catch { /* Optional. */ }
}

export type PartState = 'done' | 'started' | 'new'
export function partState(q: Summary): PartState {
  try {
    const key = progressKey(q)
    const answers = JSON.parse(localStorage.getItem(key) ?? '{}')
    const count = Object.values(answers as Record<string,{resolved?:boolean}>).filter(a => a?.resolved).length
    if (!count) return localStorage.getItem(key+':retry') ? 'started' : 'new'
    const size = Number(localStorage.getItem(key + ':size'))
    return size === count ? 'done' : 'started'
  } catch { return 'new' }
}

export function rowProgress(id: string, states: Map<string,PartState>, last?: string) {
  const parts = exerciseParts(id)
  const done = parts.filter(p => states.get(p) === 'done').length
  const started = parts.find(p => states.get(p) === 'started')
  const resume = last && parts.includes(last) && states.get(last) === 'started' ? last : started
  const target = resume ?? parts.find(p => states.get(p) !== 'done') ?? parts[0]
  return {done, target, total:parts.length, complete:done === parts.length, started:!!started || done > 0}
}
