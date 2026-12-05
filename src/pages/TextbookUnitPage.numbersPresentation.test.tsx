// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import { TextbookUnitSchema } from '../domain/textbookSchema'
import { textbookRepository } from '../repositories/textbookRepository'
import { useAppStore } from '../stores/useAppStore'
import { TextbookUnitPage } from './TextbookUnitPage'

vi.mock('../repositories/textbookRepository', () => ({
  textbookRepository: { getById: vi.fn(), listPublished: vi.fn(), submitAnswer: vi.fn() },
}))
afterEach(cleanup)

it('keeps sentence emphasis and typeset math in a guidance bubble without revealing later content', async () => {
  const unit = TextbookUnitSchema.parse({
    schemaVersion: '1.0', unitId: 'math-numbers-expressions-n01', revision: 8,
    status: 'published', subject: 'math-1a', title: '式の見方',
    source: { type: 'reference', label: 'test' }, objectives: ['符号を読む'],
    sections: [{
      id: 'lesson', number: '01', title: '式の見方', figures: [],
      items: [{ id: 'first-hole', label: '1', prompt: '係数を選ぼう。', answerType: 'text', choices: ['-1', '1'] }],
      readingFlow: [
        { id: 'topic', type: 'topic', text: '1 符号を読む' },
        { id: 'guidance', type: 'dialogue', speaker: 'teacher', text: '符号も数の部分に含めて考える。', parts: [
          { type: 'text', text: '符号も数の部分に含めて考える。', emphasis: 'strong' },
          { type: 'math', latex: '-x^2', emphasis: 'strong' },
        ] },
        { id: 'condition', type: 'paragraph', parts: [
          { type: 'text', text: '項の符号も一緒に動かす。', emphasis: 'strong' },
        ] },
        { id: 'question', type: 'paragraph', parts: [{ type: 'choice', itemId: 'first-hole' }] },
        { id: 'later-guidance', type: 'dialogue', speaker: 'teacher', text: '回答後にだけ確認する内容。' },
      ],
    }],
  })
  useAppStore.setState({ textbookProgress: {} })
  vi.mocked(textbookRepository.getById).mockResolvedValue({
    ...unit,
    sections: unit.sections.map(section => ({
      ...section, items: section.items.map(item => ({ ...item, choices: item.choices ?? [] })),
    })),
  })
  const { container } = render(
    <MemoryRouter initialEntries={['/learning/textbook/math-numbers-expressions-n01']}>
      <Routes><Route path="/learning/textbook/:unitId" element={<TextbookUnitPage />} /></Routes>
    </MemoryRouter>,
  )
  const bubble = await screen.findByTestId('textbook-dialogue-guidance')
  expect(bubble.classList.contains('reading-dialogue--numbers')).toBe(true)
  expect(bubble.getAttribute('data-speaker')).toBe('teacher')
  expect(bubble.querySelector('.reading-dialogue__speaker')?.textContent).toBe('先生')
  expect(bubble.querySelector('strong.reading-emphasis')?.textContent).toBe('符号も数の部分に含めて考える。')
  expect(bubble.querySelector('.katex')).not.toBeNull()
  expect(bubble.querySelector('annotation')?.textContent).toBe('\\boldsymbol{-x^2}')
  expect(container.querySelectorAll('strong.reading-emphasis')).toHaveLength(2)
  expect(screen.queryByTestId('textbook-dialogue-later-guidance')).toBeNull()
  expect(screen.getByTestId('inline-choice-panel-first-hole')).toBeTruthy()
})
