// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import type { PublicPracticeQuestion } from '../domain/practice'
import { PracticeSessionPage } from './PracticeSessionPage'
import { practiceRepository } from '../repositories/practiceRepository'
import { LearningHubPage } from '../redesign/pages/LearningHubPage'

vi.mock('../repositories/practiceRepository', () => ({
  practiceRepository: { getQuestion:vi.fn(),submitAnswer:vi.fn(),listCatalog:vi.fn(),listQuestions:vi.fn() },
}))
vi.mock('../repositories/textbookRepository', () => ({textbookRepository:{listPublished:async()=>[]}}))

afterEach(() => {
  cleanup()
  window.localStorage.clear()
  window.sessionStorage.clear()
  vi.unstubAllGlobals()
})

it.each([
  ['geometry-measurement','acute-ratios','math-trig-practice-practice-239','三角比の基礎'],
  ['geometric-properties','theme-1','math-geo-practice-practice-150','三角形の辺の比'],
])('keeps the current choice and part in %s', async (majorUnit,subcategory,base,heading) => {
  vi.stubGlobal('scrollTo',vi.fn())
  const q = (part:string):PublicPracticeQuestion => ({
    schemaVersion:'1.0',questionId:base+'-'+part,revision:1,status:'published',majorUnit,subcategory,
    subject:'math-1a',course:'math-i',problemType:'practice',title:'テスト問題',difficulty:'standard',
    source:{type:'original',label:'test'},stem:[],
    solutionSteps:['a','b'].map(id => ({id,dependsOn:[],basis:[],purpose:'',operation:'',content:[],blankIds:[id]})),
    blanks:['a','b'].map(id => ({id,stepId:id,prompt:'【1】',answerType:'single-choice',
      formulaTemplate:'x=□',options:[{id:'x',label:'11'},{id:'y',label:'22'}]})),
    interaction:{reveal:'sequential',options:'inline-expand',substituteCorrectAnswer:true,lockFutureSteps:true},
  })
  const catalog = ['1','2','3',...(subcategory==='theme-1'?['4']:[])].map(q)
  vi.mocked(practiceRepository.listQuestions).mockResolvedValue(catalog)
  vi.mocked(practiceRepository.listCatalog).mockResolvedValue([{
    schemaVersion:'1.0',subject:'math-1a',course:'math-i',majorUnit:{id:majorUnit,label:heading,order:1},subcategories:[],
  }])
  vi.mocked(practiceRepository.getQuestion).mockImplementation(async id => catalog.find(q => q.questionId===id))
  vi.mocked(practiceRepository.submitAnswer).mockImplementation(async(_q,_b,ids) => ({
    resolved:true, correct:ids[0]==='x',selectedOptionIds:ids,correctOptionIds:['x'],
  }))
  render(<MemoryRouter initialEntries={['/learn?geometry='+majorUnit+'/section-1']}>
    <Routes><Route path="/learn" element={<LearningHubPage/>}/>
      <Route path="/practice/session/:questionId" element={<PracticeSessionPage/>}/></Routes>
  </MemoryRouter>)
  const fold = await screen.findByRole('button',{name:new RegExp(heading)})
  fireEvent.click(fold)
  expect(screen.queryByRole('link')).toBeNull()
  fireEvent.click(fold)
  fireEvent.click(screen.getByRole('link',{name:/テスト問題/}))
  const option = async (id:string,value:string) => {
    const panel = await waitFor(()=> {
      const p=document.getElementById('practice-options-'+id)
      if (!p) throw Error('Waiting for '+id)
      return p
    })
    expect(document.querySelectorAll('.tr-options')).toHaveLength(1)
    fireEvent.click(within(panel).getByText(value))
  }
  await option('a','22')
  await screen.findByText('もう一度')
  expect(document.getElementById('practice-options-b')).toBeNull()
  await option('a','11')
  await option('b','11')
  fireEvent.click(await screen.findByRole('link',{name:'問題一覧へ戻る'}))
  const resume=await screen.findByRole('link',{name:/続きから/})
  expect(resume.getAttribute('href')).toContain(base+'-2')
  fireEvent.click(resume)
  await option('a','11')
  await screen.findByText(/誤答を確認する/)
  await waitFor(()=>expect(document.getElementById('practice-options-b')).toBeTruthy())
  fireEvent.click(screen.getByRole('link',{name:/問題一覧へ/}))
  fireEvent.click(await screen.findByRole('link',{name:/続きから/}))
  await option('b','11')
  expect((await screen.findByText('次の小問へ')).getAttribute('href')).toContain(base+'-3')
})
