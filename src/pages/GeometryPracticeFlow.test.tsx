// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import type { PublicPracticeQuestion } from '../domain/practice'
import { progressKey, rowProgress } from '../domain/geometryDirectory'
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
  vi.clearAllMocks()
})

function makePart(majorUnit: string, subcategory: string, base: string) {
  const q = (part:string):PublicPracticeQuestion => ({
    schemaVersion:'1.0',questionId:base+'-'+part,revision:1,status:'published',majorUnit,subcategory,
    subject:'math-1a',course:'math-i',problemType:'practice',title:'テスト問題',difficulty:'standard',
    source:{type:'original',label:'test'},stem:[],
    solutionSteps:['a','b'].map(id => ({id,dependsOn:[],basis:[],purpose:'',operation:'',content:[],blankIds:[id]})),
    blanks:['a','b'].map(id => ({id,stepId:id,prompt:'【1】',answerType:'single-choice',
      formulaTemplate:'x=□',options:[{id:'x',label:'11'},{id:'y',label:'22'}]})),
    interaction:{reveal:'sequential',options:'inline-expand',substituteCorrectAnswer:true,lockFutureSteps:true},
  })
  return q
}

it.each([
  ['geometry-measurement','acute-ratios','math-trig-practice-practice-239','三角比の基礎'],
  ['geometric-properties','theme-1','math-geo-practice-practice-150','三角形の辺の比'],
])('locks each choice, advances on a mistake and resumes the correct part in %s', async (majorUnit,subcategory,base,heading) => {
  vi.stubGlobal('scrollTo',vi.fn())
  const q = makePart(majorUnit, subcategory, base)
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
  const part = (i:number) => screen.findByRole('region',{name:'小問 '+i})
  const option = async (i:number,id:string,value:string) => {
    const panel = await waitFor(()=> {
      const p=document.getElementById('practice-options-'+base+'-'+i+'-'+id)
      if (!p) throw Error('Waiting for '+id)
      return p
    })
    fireEvent.click(within(panel).getByText(value))
  }
  const first = await part(1)
  expect(screen.getAllByRole('region',{name:/小問/})).toHaveLength(1)
  expect(screen.queryByRole('navigation',{name:'小問'})).toBeNull()
  expect(document.querySelectorAll('.tr-options')).toHaveLength(1)
  await option(1,'a','22')
  await within(first).findByTestId('practice-blank-resolved-a')
  expect(within(first).getByTestId('practice-blank-resolved-a').textContent).toContain('11')
  expect(first.querySelector('.tr-record')?.textContent).toMatch(/22.*11/)
  expect(practiceRepository.submitAnswer).toHaveBeenCalledTimes(1)
  expect(screen.queryByRole('region',{name:'小問 2'})).toBeNull()
  await option(1,'b','22')
  await within(first).findByTestId('practice-blank-resolved-b')
  expect(first.querySelector('.tr-options')).toBeNull()
  expect((await part(2)).querySelector('.tr-options')).toBeTruthy()
  expect(screen.queryByRole('region',{name:'小問 3'})).toBeNull()
  expect(screen.queryByText('この問題は完了しました。')).toBeNull()
  expect(screen.queryByText('次の小問へ')).toBeNull()
  await option(2,'a','22')
  await within(await part(2)).findByTestId('practice-blank-resolved-a')
  fireEvent.click(screen.getByRole('link',{name:/問題一覧へ/}))
  const resume=await screen.findByRole('link',{name:/続きから/})
  expect(resume.getAttribute('href')).toContain(base+'-2')
  fireEvent.click(resume)
  expect((await part(1)).querySelectorAll('.tr-record')).toHaveLength(2)
  expect((await part(2)).querySelectorAll('.tr-record')).toHaveLength(1)
  await option(2,'b','11')
  for(let i=3;i<=catalog.length;i++){
    await option(i,'a','11')
    await option(i,'b','11')
  }
  await screen.findByText('この問題は完了しました。')
  expect(practiceRepository.submitAnswer).toHaveBeenCalledTimes(catalog.length*2)
  expect(document.querySelectorAll('.tr-options')).toHaveLength(0)
  fireEvent.click(screen.getByRole('button',{name:'この問題を最初から'}))
  expect(document.querySelectorAll('.tr-record')).toHaveLength(0)
  expect(screen.getAllByRole('region',{name:/小問/})).toHaveLength(1)
  expect(document.querySelectorAll('.tr-options')).toHaveLength(1)
})

it('prints the stem once and a zoomable diagram above every part without revealing previous results', async () => {
  vi.stubGlobal('scrollTo',vi.fn())
  const base='math-trig-practice-practice-245'
  const q=makePart('geometry-measurement','acute-ratios',base)
  const parts=['1','2','3','4','5'].map(q)
  const ids=parts.map(p=>p.questionId)
  for(const [i,p] of parts.entries()){
    p.stem=[{id:'stem',type:'text',text:'共通条件。辺'+i+'を求めよ。'},
      {id:'image',type:'image',assetId:'figure',alt:'共通図'}]
    p.assets=[{id:'figure',type:'image',src:'/api/'+p.questionId+'/assets/common.svg',alt:'共通図'}]
  }
  parts[1].stem.push({id:'prior',type:'text',text:'ここで使う 245 (1) の結果：前問の値'})
  vi.mocked(practiceRepository.getQuestion).mockImplementation(async id=>parts.find(p=>p.questionId===id))
  vi.mocked(practiceRepository.submitAnswer).mockImplementation(async(_q,_b,ids)=>({
    resolved:true,correct:true,selectedOptionIds:ids,correctOptionIds:ids,
  }))
  render(<MemoryRouter initialEntries={[{pathname:'/practice/session/'+ids[0],
    state:{geometryOrder:[...ids,'math-trig-practice-practice-246-main']}}]}>
    <Routes><Route path="/practice/session/:questionId" element={<PracticeSessionPage/>}/></Routes>
  </MemoryRouter>)
  await screen.findByText('共通条件。')
  expect(screen.queryByText(/前問の値/)).toBeNull()
  for (const [i,id] of ids.entries()){
    const region = await screen.findByRole('region',{name:'小問 '+(i+1)})
    expect(screen.getAllByRole('img',{name:'共通図'})).toHaveLength(i+1)
    expect(screen.getAllByText(/辺[0-4]を求めよ/)).toHaveLength(i+1)
    expect(document.querySelectorAll('.tr-options')).toHaveLength(1)
    const diagram = within(region).getByRole('img',{name:'共通図'})
    expect(diagram.getAttribute('src')).toBe('/api/'+id+'/assets/common.svg')
    expect(within(region).getByRole('button',{name:/図を拡大/})).toBeTruthy()
    for(const b of ['a','b']){
      const panel=await waitFor(()=>{
        const el=document.getElementById('practice-options-'+id+'-'+b)
        if (!el) throw Error('Missing '+id)
        return el
      })
      fireEvent.click(within(panel).getByText('11'))
    }
    if (i===0) await screen.findByText(/前問の値/)
  }
  expect(screen.getAllByRole('img',{name:'共通図'})).toHaveLength(5)
  const next=await screen.findByRole('link',{name:'次の問題へ'})
  expect(next.getAttribute('href')).toContain('246-main')
})

it('keeps a saved later part hidden until the earlier gap is finished, including deep links',async()=>{
  vi.stubGlobal('scrollTo',vi.fn())
  const make=makePart('geometry-measurement','acute-ratios','math-trig-practice-practice-239')
  const parts=['1','2','3'].map(make)
  const ids=parts.map(p=>p.questionId)
  const answer={resolved:true,correct:true,selectedOptionIds:['x'],correctOptionIds:['x'],selectedLabel:'11'}
  localStorage.setItem(progressKey(parts[0]), JSON.stringify({a:answer}))
  localStorage.setItem(progressKey(parts[2]), JSON.stringify({a:answer,b:answer}))
  expect(rowProgress(ids[0],new Map([[ids[1],'started'],[ids[2],'done']]))).toMatchObject({target:ids[0],done:0})
  vi.mocked(practiceRepository.getQuestion).mockImplementation(async id=>parts.find(q=>q.questionId===id))
  vi.mocked(practiceRepository.listQuestions).mockResolvedValue(parts)
  vi.mocked(practiceRepository.submitAnswer).mockResolvedValue(answer)
  render(<MemoryRouter initialEntries={['/practice/session/'+ids[2]]}>
    <Routes><Route path="/practice/session/:questionId" element={<PracticeSessionPage/>}/></Routes>
  </MemoryRouter>)
  await screen.findByRole('region',{name:'小問 1'})
  expect(screen.getAllByRole('region',{name:/小問/})).toHaveLength(1)
  for (const [i,b] of [[0,'b'],[1,'a'],[1,'b']] as const) {
    const panel=await waitFor(()=>{
      const el=document.getElementById('practice-options-'+ids[i]+'-'+b)
      if(!el) throw Error('Missing '+b)
      return el
    })
    expect(screen.queryByRole('region',{name:'小問 3'})).toBeNull()
    fireEvent.click(within(panel).getByText('11'))
  }
  await screen.findByText('この問題は完了しました。')
  expect(screen.getAllByRole('region',{name:/小問/})).toHaveLength(3)
  expect(practiceRepository.submitAnswer).toHaveBeenCalledTimes(3)
  expect(document.querySelectorAll('.tr-options')).toHaveLength(0)
})

it('recovers a pending mistake and only resends the original choice on a network error', async () => {
  vi.stubGlobal('scrollTo', vi.fn())
  const question = makePart('geometric-properties', 'theme-1', 'math-geo-practice-practice-152')('main')
  const key = 'kyotsu-geometry-guided-practice:' + question.questionId + ':r1:retry'
  localStorage.setItem(key, JSON.stringify({ blank: 'a', option: 'y', reason: 'first try' }))
  vi.mocked(practiceRepository.getQuestion).mockResolvedValue(question)
  vi.mocked(practiceRepository.listQuestions).mockResolvedValue([question])
  const wrong = { resolved: true, correct: false, selectedOptionIds: ['y'], correctOptionIds: ['x'] }
  vi.mocked(practiceRepository.submitAnswer)
    .mockResolvedValueOnce(wrong).mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(wrong)
  render(<MemoryRouter initialEntries={['/practice/session/' + question.questionId]}>
    <Routes><Route path="/practice/session/:questionId" element={<PracticeSessionPage/>}/></Routes>
  </MemoryRouter>)
  await screen.findByText(/誤答を確認する（1）/)
  expect(document.getElementById('practice-options-a')).toBeNull()
  expect(localStorage.getItem(key)).toBeNull()
  const panel = document.getElementById('practice-options-b')!
  fireEvent.click(within(panel).getByText('22'))
  const resend = await screen.findByRole('button', { name: '同じ解答を再送する' })
  expect(within(panel).queryByText('11')).toBeNull()
  fireEvent.click(resend)
  await screen.findByText('この問題は完了しました。')
  expect(localStorage.getItem(key)).toBeNull()
  expect(vi.mocked(practiceRepository.submitAnswer).mock.calls).toEqual([
    [question.questionId, 'a', ['y']], [question.questionId, 'b', ['y']], [question.questionId, 'b', ['y']],
  ])
})

it('reveals the annotated diagram after both observations and prints only new feedback', async () => {
  vi.stubGlobal('scrollTo', vi.fn())
  const q = makePart('geometry-measurement', 'acute-ratios', 'math-trig-practice-practice-244')('main')
  q.assets = ['outline', 'annotated'].map(id => ({ id, type: 'image', alt: id, src: id + '.svg' }))
  q.stem = [{ id: 'outline', type: 'image', assetId: 'outline', alt: 'outline' }]
  q.blanks = ['a', 'b', 'c'].map(id => ({
    id, stepId: id, prompt: '答えは【1】です。', answerType: 'single-choice',
    options: [{ id: 'x', label: '11' }, { id: 'y', label: '22' }],
  }))
  q.solutionSteps.push({ ...q.solutionSteps[0], id: 'c', blankIds: ['c'],
    content: [{ id: 'annotated', type: 'image', assetId: 'annotated', alt: 'annotated' }] })
  vi.mocked(practiceRepository.listQuestions).mockResolvedValue([q])
  vi.mocked(practiceRepository.getQuestion).mockResolvedValue(q)
  vi.mocked(practiceRepository.submitAnswer).mockImplementation(async (_q, _b, ids) => ({
    resolved: true, correct: ids[0] === 'x', selectedOptionIds: ids, correctOptionIds: ['x'],
    explanation: '答えは 11 です。\n追加の説明です。',
  }))
  render(<MemoryRouter initialEntries={['/practice/session/' + q.questionId]}>
    <Routes><Route path="/practice/session/:questionId" element={<PracticeSessionPage/>}/></Routes>
  </MemoryRouter>)
  await screen.findByAltText('outline')
  expect(screen.queryByAltText('annotated')).toBeNull()
  fireEvent.click(screen.getByText('22'))
  await screen.findByTestId('practice-blank-resolved-a')
  expect(screen.queryByAltText('annotated')).toBeNull()
  expect(Array.from(document.querySelectorAll('.gp-result'), e => e.textContent)).toEqual(['追加の説明です。'])
  fireEvent.click(within(document.getElementById('practice-options-b')!).getByText('11'))
  await screen.findByAltText('annotated')
  expect(screen.getByAltText('outline')).toBeTruthy()
  expect(document.querySelectorAll('.gp-result')).toHaveLength(2)
})
