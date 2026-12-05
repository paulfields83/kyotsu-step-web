import type { EmphasisMark } from './mathSetsEmphasis'

export const geometryMeasurementEmphasis: Record<string, readonly EmphasisMark[]> = {
  'trig-c01-r2-takeaway': [
    { phrase: '同じ鋭角をもつ直角三角形では、対応する辺の比は等しい。', tone: 'condition' },
  ],
  'trig-c01-r2-p3': [{ phrase: '倍率を約分', tone: 'condition' }],
  'trig-acute-hanako': [{ phrase: '直角の向かい', tone: 'condition' }],
  'trig-acute-opposite-prompt': [{ phrase: '印をつけた角', tone: 'condition' }],
  'trig-acute-shared-angle-dialogue': [{ phrase: '頂点 A から出る二本の辺', tone: 'condition' }],
  'trig-acute-right-angle-dialogue': [{ phrase: '直角の印', tone: 'condition' }],
  'trig-acute-invariance-prompt': [{ phrase: '分子と分母に共通する因数', tone: 'condition' }],
  'trig-acute-teacher': [{ phrase: '対応する辺の比は同じ', tone: 'condition' }],
}
