// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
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

  it('continues into geometry methods from a knowledge card without a second click', async () => {
    const first = unit.sections[0]
    const lesson = { id: 'trig-c01-topic', type: 'topic', text: '1.1 坂道と直角三角形' } as const
    const exercise = { id: 'trig-l-trig-q01-01-topic', type: 'topic', text: '1.2 問1 (1)', role: 'application' } as const
    vi.mocked(textbookRepository.getById).mockResolvedValue({
      ...unit,
      unitId: 'math-1a-geometry-measurement',
      sections: [{
        ...first,
        items: [{ ...first.items[0], retryOnWrong: true }, first.items[1]],
        knowledgeGroups: [{ id: 'test-ratios', title: '三角比の定義', topicIds: [lesson.id, exercise.id], practiceQuestionIds: [] }],
        readingFlow: [
          lesson,
          { ...first.readingFlow[0], id: 'trig-c01-r2-p3' },
          exercise,
          { id: 'source', type: 'note', text: '深進数学Ⅰ 教科書ガイド 問1' },
          { id: 'numbered-title', type: 'heading', text: '問1(1)' },
          first.readingFlow[1],
        ],
      }],
    })
    vi.mocked(textbookRepository.submitAnswer).mockImplementation(async (_unitId, _itemId, value) =>
      value === '正しい'
        ? { correct: true, resolved: true, correctAnswer: '正しい' }
        : { correct: false, resolved: false })

    render(
      <MemoryRouter initialEntries={['/learning/textbook/math-1a-geometry-measurement']}>
        <Routes><Route path="/learning/textbook/:unitId" element={<TextbookUnitPage />} /></Routes>
      </MemoryRouter>,
    )

    fireEvent.click(await screen.findByRole('button', { name: /三角比の定義/ }))
    const intro = await screen.findByTestId('inline-choice-panel-choice-one')
    expect(screen.getByText('同じ鋭角をもつ直角三角形では、対応する辺の比は等しい。').tagName).toBe('STRONG')
    fireEvent.click(within(intro).getByTestId('textbook-choice-choice-one-1'))
    await waitFor(() => expect(within(intro).getByTestId('textbook-choice-choice-one-1').className).toContain('reading-choice-option--wrong'))
    expect(screen.queryByRole('heading', { name: '辺の比から三角比を求める' })).toBeNull()

    fireEvent.click(within(intro).getByTestId('textbook-choice-choice-one-0'))
    expect(await screen.findByRole('heading', { name: '辺の比から三角比を求める' })).toBeTruthy()
    expect(screen.getByTestId('resolved-choice-one')).toBeTruthy()
    expect(screen.getByTestId('inline-choice-panel-choice-two')).toBeTruthy()
    expect(screen.queryByRole('button', { name: /問1/ })).toBeNull()
    expect(screen.queryByRole('heading', { name: '問1(1)' })).toBeNull()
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
