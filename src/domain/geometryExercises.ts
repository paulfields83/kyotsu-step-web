// Only split 4STEP source exercises need navigation. Each part retains its
// original route, answer endpoint and independently restorable progress.
const partsById = new Map<string, string[]>()
const splitExercises: Record<string, string> = {
  'math-trig-practice-practice-238': '1 2',
  'math-trig-practice-practice-239': '1 2 3',
  'math-trig-practice-practice-240': '1 2 3',
  'math-trig-practice-practice-241': '1 2 3',
  'math-trig-practice-practice-245': '1 2 3 4 5',
  'math-trig-practice-practice-248': '1 2',
  'math-trig-practice-practice-249': '1 2 3 4 5 6',
  'math-trig-practice-practice-250': '1 2 3',
  'math-trig-practice-practice-252': '1 2 3',
  'math-trig-practice-practice-253': '1 2',
  'math-trig-practice-practice-256': '1 2 3',
  'math-trig-practice-practice-257': '1 2 3',
  'math-trig-practice-practice-258': '1 2 3 4 5 6',
  'math-trig-practice-practice-260': '1 2 3',
  'math-trig-practice-practice-261': '1 2',
  'math-trig-practice-practice-262': '1 2 3',
  'math-trig-practice-practice-263': '1 2',
  'math-trig-practice-practice-265': '1 2 3',
  'math-trig-practice-practice-266': '1 2 3 4 5 6',
  'math-trig-practice-practice-268': '1 2 3',
  'math-trig-practice-example-39': '1 2',
  'math-trig-practice-practice-269': '1 2 3 4 5 6 7 8 9',
  'math-trig-practice-practice-270': '1 2 3',
  'math-trig-practice-practice-271': '1 2 3',
  'math-trig-practice-practice-272': '1 2',
  'math-trig-practice-practice-273': '1 2',
  'math-trig-practice-practice-274': '1 2',
  'math-trig-practice-practice-276': '1 2 3',
  'math-trig-practice-practice-280': '1 2 3 4',
  'math-trig-practice-practice-281': '1 2',
  'math-trig-practice-practice-283': '1 2',
  'math-trig-practice-practice-284': '1 2 3',
  'math-trig-practice-practice-286': '1 2',
  'math-trig-practice-practice-287': 'am ad',
  'math-trig-practice-practice-290': '1 2',
  'math-trig-practice-example-43': '1 2',
  'math-trig-practice-practice-291': '1 2',
  'math-trig-practice-practice-292': '1 2 3',
  'math-trig-practice-practice-293': '1 2 3 4',
  'math-trig-practice-practice-294': '1 2',
  'math-trig-practice-practice-295': '1 2',
  'math-trig-practice-practice-296': '1 2',
  'math-trig-practice-practice-297': '1 2',
  'math-trig-practice-example-45': '1 2',
  'math-trig-practice-practice-299': '1 2',
  'math-trig-practice-practice-300': 'inscribed circumscribed',
  'math-trig-practice-practice-301': 'inscribed circumscribed',
  'math-trig-practice-practice-302': '1 2',
  'math-trig-practice-practice-305': '1 2',
  'math-trig-practice-practice-307': '1 2 3',
  'math-trig-practice-example-47': '1 2 3',
  'math-trig-practice-practice-308': '1 2 3 4',
  'math-trig-practice-practice-311': '1 2',
  'math-trig-practice-practice-312': '1 2 3 4',
  'math-trig-practice-exercise-26': '1 2 3',
  'math-trig-practice-exercise-27': '1 2',
  'math-trig-practice-exercise-29': '1 2 3 4',
  'math-trig-practice-exercise-32': '1 2 3',
  'math-trig-practice-exercise-33': '1 2',
  'math-geo-practice-practice-150': '1 2 3 4',
  'math-geo-practice-practice-151': '1 2',
  'math-geo-practice-practice-182': '1 2',
  'math-geo-practice-practice-183': '1 2 3',
  'math-geo-practice-practice-184': '1 2',
  'math-geo-practice-practice-185': '1 2 3',
  'math-geo-practice-practice-186': '1 2 3',
  'math-geo-practice-practice-190': '1 2',
  'math-geo-practice-practice-194': '1 2',
  'math-geo-practice-practice-197': '1 2 3',
  'math-geo-practice-practice-195': '1 2',
  'math-geo-practice-practice-198': '1 2 3',
  'math-geo-practice-practice-200': '1 2 3',
  'math-geo-practice-practice-201': '1 2 3',
  'math-geo-practice-practice-203': '1 2 3',
  'math-geo-practice-practice-207': '1 2 3 4 5',
  'math-geo-practice-practice-209': '1 2 3',
  'math-geo-practice-practice-210': '1 2 3',
  'math-geo-practice-practice-214': '1 2',
  'math-geo-practice-practice-216': '1 2',
  'math-geo-practice-practice-217': '1 2',
  'math-geo-practice-practice-222': '1 2',
  'math-geo-practice-practice-223': '1 2 3',
  'math-geo-practice-practice-224': '1 2',
  'math-geo-practice-practice-225': '1 2 3',
  'math-geo-practice-practice-226': '1 2 3 4',
  'math-geo-practice-practice-228': '1 2 3 4',
  'math-geo-practice-practice-230': '1 2',
  'math-geo-practice-practice-231': '1 2 3 4',
  'math-geo-practice-practice-232': '1 2 3',
  'math-geo-practice-practice-233': '1 2',
  'math-geo-practice-example-30': '1 2',
  'math-geo-practice-practice-234': '1 2',
  'math-geo-practice-exercise-12': '1 2 3',
  'math-geo-practice-exercise-16': '1 2',
  'math-geo-practice-exercise-18': '1 2',
  'math-geo-practice-exercise-19': '1 2',
}
for (const [base, suffixes] of Object.entries(splitExercises)) {
  const ids = suffixes.split(' ').map(suffix => base + '-' + suffix)
  for (const id of ids) partsById.set(id, ids)
}

export function exerciseParts(id: string) {
  return partsById.get(id) ?? [id]
}

export function geometryUnit(id: string) {
  return id === 'geometry-measurement' || id === 'geometric-properties'
}

export function groupExercises<T extends { questionId: string }>(items: T[]) {
  const available = new Set(items.map(item => item.questionId))
  return items.filter(item => exerciseParts(item.questionId).find(id => available.has(id)) === item.questionId)
}

export function chapterLabel(id: string, original: string) {
  if (id === 'geometry-measurement') return '図形と計量'
  if (id === 'geometric-properties') return '図形の性質'
  return original
}

type Part = {questionId: string; subcategory: string}
export function geometryCategories<T extends Part>(id: string, rows: T[]) {
  const sections = id === 'geometry-measurement' ? [
    { title: '三角比とその拡張', topics: ['acute-ratios','ratio-relations','extended-ratios'], review: [26,27,28,31,32,33] },
    { title: '正弦定理と余弦定理', topics: ['sine-cosine-laws'], review: [29] },
    { title: '図形の計量', topics: ['area','spatial'], review: [30,34] },
  ] : [
    { title: '三角形の性質', topics: ['theme-1','theme-2','theme-3','theme-4'], review: [11,13,16] },
    { title: '円の性質と作図', topics: ['theme-5','theme-6','theme-7','theme-8'], review: [12,14,15,17] },
    { title: '空間図形', topics: ['theme-9','theme-10'], review: [18,19,20] },
  ]
  const exercises = groupExercises(rows)
  const categories = sections.map(({title, topics, review}, index) => {
    const lessons = topics.flatMap(topic => exercises.filter(q => q.subcategory === topic))
    const end = exercises.filter(q => review.includes(Number(q.questionId.match(/-exercise-(\d+)-/)?.[1])))
    return { key: id + '/section-' + (index + 1), majorLabel: chapterLabel(id, id), title, questions: [...lessons, ...end] }
  })
  // Fall back to the complete catalog if new material has no section mapping yet.
  const mapped = categories.flatMap(c => c.questions.map(q => q.questionId))
  return mapped.length === exercises.length && new Set(mapped).size === mapped.length
    ? categories.filter(c => c.questions.length > 0) : []
}
