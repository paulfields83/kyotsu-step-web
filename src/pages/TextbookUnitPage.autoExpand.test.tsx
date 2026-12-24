// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { removeGeometryIntroductions } from '../domain/geometryMeasurementReading'
import type { PublicTextbookUnit } from '../domain/textbookPublic'
import { textbookRepository } from '../repositories/textbookRepository'
import { useAppStore } from '../stores/useAppStore'
import { TextbookUnitPage } from './TextbookUnitPage'

vi.mock('../repositories/textbookRepository', () => ({
  textbookRepository: {
    getById: vi.fn(),
    listPublished: vi.fn(),
    submitAnswer: vi.fn(),
  },
}))

afterEach(cleanup)

const unit: PublicTextbookUnit = {
  schemaVersion: '1.0',
  unitId: 'math-auto-expand-test',
  revision: 1,
  status: 'published',
  subject: 'math-1a',
  title: '数学Ⅰ テスト',
  source: { type: 'original', label: 'test' },
  objectives: ['選択肢の展開'],
  sections: [{
    id: 'section-one',
    number: '1',
    title: '選択肢の表示',
    figures: [],
    items: [
      { id: 'choice-one', label: '①', prompt: '最初の質問', answerType: 'text', choices: ['正しい', '誤り'] },
      { id: 'choice-two', label: '②', prompt: '次の質問', answerType: 'text', choices: ['続行', '終了'] },
    ],
    readingFlow: [
      { id: 'block-one', type: 'paragraph', parts: [
        { type: 'text', text: '最初の質問：' }, { type: 'choice', itemId: 'choice-one' },
      ] },
      { id: 'block-two', type: 'paragraph', parts: [
        { type: 'text', text: '次の質問：' }, { type: 'choice', itemId: 'choice-two' },
      ] },
    ],
  }],
}

describe('textbook choice auto-expand', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAppStore.setState({ textbookProgress: {} })
    vi.mocked(textbookRepository.getById).mockResolvedValue(unit)
    vi.mocked(textbookRepository.submitAnswer).mockImplementation(async (_unitId, itemId, value) => {
      const answer = itemId === 'choice-one' ? '正しい' : '続行'
      return { correct: value === answer, resolved: true, correctAnswer: answer }
    })
  })

  it('renders teacher, Hanako and Taro as static named guidance bubbles without touching lesson content', async () => {
    const dialogues = [
      { id: 'guide-hanako', type: 'dialogue' as const, speaker: 'hanako' as const, text: '同じ条件で集まっているんだね。' },
      { id: 'guide-taro', type: 'dialogue' as const, speaker: 'taro' as const, text: 'どうやって考えればいいのかな。' },
      { id: 'guide-teacher', type: 'dialogue' as const, speaker: 'teacher' as const, text: 'まず要素に注目しよう。' },
    ]
    vi.mocked(textbookRepository.getById).mockResolvedValue({
      ...unit,
      sections: [{
        ...unit.sections[0],
        readingFlow: [...dialogues, ...unit.sections[0].readingFlow],
      }],
    })

    const { container } = render(
      <MemoryRouter initialEntries={['/learning/textbook/math-auto-expand-test']}>
        <Routes><Route path="/learning/textbook/:unitId" element={<TextbookUnitPage />} /></Routes>
      </MemoryRouter>,
    )

    for (const [index, name] of ['花子', '太郎', '先生'].entries()) {
      const bubble = await screen.findByTestId(`textbook-dialogue-${dialogues[index].id}`)
      expect(bubble.classList.contains('reading-dialogue')).toBe(true)
      expect(bubble.querySelector('.reading-dialogue__speaker')?.textContent).toBe(name)
      expect(bubble.querySelector('.reading-dialogue__text')?.textContent).toBe(dialogues[index].text)
      expect(bubble.querySelector('button')).toBeNull()
      expect(bubble.querySelector('img')).toBeNull()
    }
    expect(container.querySelectorAll('.reading-dialogue')).toHaveLength(3)
    expect(await screen.findByTestId('inline-choice-panel-choice-one')).toBeTruthy()
  })

  it('breaks long set options and successive definitions into safe mobile-width fragments', async () => {
    const longSets = '∅,{1},{2},{3},{1,2},{1,3},{2,3},{1,2,3}'
    vi.mocked(textbookRepository.getById).mockResolvedValue({
      ...unit,
      sections: [{
        ...unit.sections[0],
        items: [{ ...unit.sections[0].items[0], choices: [longSets, '∅'] }],
        readingFlow: [{
          id: 'long-sets-formula',
          type: 'formula',
          parts: [
            { type: 'math', latex: 'A=\\{1,2,3\\}, B=\\{1,3\\}, C=\\{1,4\\}' },
            { type: 'choice', itemId: 'choice-one' },
          ],
        }],
      }],
    })

    const { container } = render(
      <MemoryRouter initialEntries={['/learning/textbook/math-auto-expand-test']}>
        <Routes><Route path="/learning/textbook/:unitId" element={<TextbookUnitPage />} /></Routes>
      </MemoryRouter>,
    )

    await screen.findByTestId('inline-choice-panel-choice-one')
    expect(container.querySelectorAll('.reading-math-assignment').length).toBe(3)
    expect(container.querySelectorAll('.reading-math-set-entry').length).toBe(8)
    expect(container.querySelector('.reading-choice-options')).not.toBeNull()
  })

  it('starts with the first geometry exercise and keeps the wrong choice separate from the filled answer', async () => {
    const first = unit.sections[0]
    const intro = { id: 'trig-c01-topic', type: 'topic', text: '1.1 坂道と直角三角形' } as const
    const exercise = { id: 'trig-l-trig-q01-01-topic', type: 'topic', text: '1.2 問1 (1)', role: 'application' } as const
    const nextExercise = { id: 'trig-l-trig-q01-02-topic', type: 'topic', text: '1.3 問1 (2)', role: 'application' } as const
    const geometry = removeGeometryIntroductions({
      ...unit,
      unitId: 'math-1a-geometry-measurement',
      sections: [{
        ...first,
        items: [
          first.items[0],
          first.items[1],
          { ...first.items[1], id: 'choice-three' },
        ],
        knowledgeGroups: [{
          id: 'test-ratios', title: '三角比の定義',
          topicIds: [intro.id, exercise.id, nextExercise.id], practiceQuestionIds: [],
        }],
        readingFlow: [
          intro,
          first.readingFlow[0],
          exercise,
          { id: 'source', type: 'note', text: '深進数学Ⅰ 教科書ガイド 問1' },
          { id: 'numbered-title', type: 'heading', text: '問1(1)' },
          first.readingFlow[1],
          nextExercise,
          { id: 'third-block', type: 'paragraph', parts: [{ type: 'choice', itemId: 'choice-three' }] },
        ],
      }],
    })
    vi.mocked(textbookRepository.getById).mockResolvedValue(geometry)
    vi.mocked(textbookRepository.submitAnswer).mockImplementation(async (_unitId, _itemId, value) =>
      value === '続行'
        ? { correct: true, resolved: true, correctAnswer: '続行' }
        : { correct: false, resolved: true, correctAnswer: '続行', wrongReason: 'この例題から考えよう。' })

    render(
      <MemoryRouter initialEntries={['/learning/textbook/math-1a-geometry-measurement']}>
        <Routes><Route path="/learning/textbook/:unitId" element={<TextbookUnitPage />} /></Routes>
      </MemoryRouter>,
    )

    fireEvent.click(await screen.findByRole('button', { name: /三角比の定義.*0\/2/ }))
    expect(await screen.findByRole('heading', { name: '辺の比から三角比を求める' })).toBeTruthy()
    expect(screen.queryByRole('heading', { name: '坂道と直角三角形' })).toBeNull()
    expect(screen.queryByRole('button', { name: /問1/ })).toBeNull()
    expect(screen.queryByRole('heading', { name: '問1(1)' })).toBeNull()
    expect(screen.queryByTestId('inline-choice-panel-choice-one')).toBeNull()
    const panel = await screen.findByTestId('inline-choice-panel-choice-two')
    fireEvent.click(within(panel).getByTestId('textbook-choice-choice-two-1'))
    const wrong = await screen.findByTestId('answer-reveal-choice-two')
    expect(wrong.textContent).toContain('選んだ答え 終了')
    expect(wrong.textContent).toContain('ヒント：この例題から考えよう。')
    expect(wrong.textContent).not.toContain('続行')
    expect(screen.getByTestId('resolved-choice-two').className).toContain('geometry-filled-answer')
    expect(screen.getByTestId('resolved-choice-two').textContent).toBe('続行')
    expect(screen.queryByTestId('inline-choice-panel-choice-two')).toBeNull()
    expect(await screen.findByRole('heading', { name: '角が右側にある図で三角比を求める' })).toBeTruthy()
    fireEvent.click(within(screen.getByTestId('inline-choice-panel-choice-three')).getByTestId('textbook-choice-choice-three-0'))
    await screen.findByTestId('resolved-choice-three')
    expect(screen.getByTestId('answer-reveal-choice-two')).toBe(wrong)
    expect(screen.queryByTestId('answer-reveal-choice-three')).toBeNull()
  })

  it('shows the current choice without clicking and advances even after a wrong answer', async () => {
    render(
      <MemoryRouter initialEntries={['/learning/textbook/math-auto-expand-test']}>
        <Routes><Route path="/learning/textbook/:unitId" element={<TextbookUnitPage />} /></Routes>
      </MemoryRouter>,
    )

    const first = await screen.findByTestId('inline-choice-panel-choice-one')
    expect(within(first).getByTestId('textbook-choice-choice-one-1')).toBeTruthy()
    expect(screen.queryByTestId('inline-choice-panel-choice-two')).toBeNull()

    fireEvent.click(within(first).getByTestId('textbook-choice-choice-one-1'))

    await waitFor(() => {
      expect(screen.getByTestId('answer-reveal-choice-one')).toBeTruthy()
      expect(screen.getByTestId('inline-choice-panel-choice-two')).toBeTruthy()
    })

    fireEvent.click(within(screen.getByTestId('inline-choice-panel-choice-two')).getByTestId('textbook-choice-choice-two-0'))
    await waitFor(() => expect(screen.queryByTestId('inline-choice-panel-choice-two')).toBeNull())
  })
})
