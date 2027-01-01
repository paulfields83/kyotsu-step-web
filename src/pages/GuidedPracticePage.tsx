import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { MathText } from '../components/learning/MathText'
import { ContentRenderer } from '../components/question/ContentRenderer'
import { ProgressBar } from '../components/ui/Primitives'
import type { PublicPracticeQuestion } from '../domain/practice'
import { gradeChoice, loadProgress, ProgressError, saveProof, type GuidedProgress, type ProofAction } from '../repositories/guidedProgress'
import { PracticePointFigure } from './PracticePointFigure'
import { rememberNote, recoverNote } from './practiceNote'
import { clearMeasurementDraft, measurementKey, TangentLengthTable } from './TangentLengthTable'
import type { TangentMeasurements } from '../repositories/guidedProgress'
import { StageFigureViews, HexagonConstruction } from './CircleConstruction'
import './guided-practice.css'

export function GuidedPracticePage({ question }: { question: PublicPracticeQuestion }) {
  const direct = question.nativeGuidance?.completionMode === 'direct'
  const supportsMeasurements = question.nativeGuidance?.version === 2 && question.nativeGuidance.modelCheckAfterStep !== undefined
  const [modelEpoch, setModelEpoch] = useState(0)
  const navigate = useNavigate()
  const [pendingRoute, setPendingRoute] = useState<string | null>(null)
  const [state, setState] = useState<GuidedProgress>()
  const latest = useRef<GuidedProgress | undefined>(undefined)
  const [draft, setDraft] = useState('')
  const draftRef = useRef('')
  const [busy, setBusy] = useState(false)
  const locked = useRef(false)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [unavailable, setUnavailable] = useState(false)
  const [resetPrompt, setResetPrompt] = useState(false)
  const [pendingChecks, setPendingChecks] = useState<string[] | null>(null)
  const mounted = useRef(false)

  const install = useCallback((next: GuidedProgress, replaceDraft: boolean) => {
    if (!mounted.current) return
    if (next.questionId !== question.questionId || next.revision !== question.revision) {
      throw new Error('問題の進捗と表示中の版が一致しません。')
    }
    if (direct) rememberNote(next, replaceDraft ? next.proof.draft : draftRef.current)
    latest.current = next
    setState(next)
    if (replaceDraft) { draftRef.current = next.proof.draft; setDraft(next.proof.draft) }
  }, [direct, question.questionId, question.revision])

  useEffect(() => {
    mounted.current = true
    let active = true
    setError('')
    loadProgress(question).then(next => {
      if (!active) return
      const local = direct ? recoverNote(next) : undefined
      install(next, true)
      if (local !== undefined) { draftRef.current = local; setDraft(local); rememberNote(next, local) }
    }).catch(err => {
      if (!active) return
      setUnavailable(err instanceof ProgressError && [404,405,501].includes(err.status))
      setError('演習の進捗を読み込めませんでした。')
    })
    return () => { active = false; mounted.current = false }
  }, [question, attempt, install, direct])

  const change = useCallback(async (run: (current: GuidedProgress) => Promise<GuidedProgress>, replaceDraft = false) => {
    if (locked.current || !latest.current) return
    locked.current = true
    setBusy(true)
    setError('')
    try {
      install(await run(latest.current), replaceDraft)
    } catch (err) {
      if (!mounted.current) return
      if (err instanceof ProgressError && err.status === 409) {
        try {
          const refreshed = await loadProgress(question)
          if (supportsMeasurements) {
            clearMeasurementDraft(measurementKey(question.questionId, question.revision))
            setModelEpoch(value => value + 1)
          }
          install(refreshed, true)
          setError('別の画面で進捗が変わりました。最新の状態を読み込みました。')
        } catch { setError('最新の進捗を確認できません。ページを再読み込みしてください。') }
      } else if (err instanceof ProgressError && err.status === 422) {
        setError('隣り合う点を同じ向きに選び、六本目で A に戻ってください。')
      } else { setError('保存できませんでした。接続を確認してもう一度お試しください。') }
    } finally {
      locked.current = false
      if (mounted.current) { setBusy(false); setPendingChecks(null) }
    }
  }, [install, question, supportsMeasurements])

  const saveMeasurements = useCallback((draft: TangentMeasurements) => {
    void change(current => saveProof(current, { action: 'modelCheck', ...draft }))
  }, [change])

  const saveDraft = useCallback(() => {
    if (latest.current && draftRef.current !== latest.current.proof.draft)
      void change(current => saveProof(current, { action: 'draft', draft: draftRef.current }))
  }, [change])

  useEffect(() => {
    if (!state || state.proof.reviewOpen || busy || error || draft === state.proof.draft) return
    const timer = window.setTimeout(saveDraft, 500)
    return () => window.clearTimeout(timer)
  }, [draft, state, busy, error, saveDraft])

  useEffect(() => {
    if (!pendingRoute || !state || busy) return
    if (error) { setPendingRoute(null); return }
    if (state.proof.draft !== draftRef.current) { saveDraft(); return }
    navigate(pendingRoute)
  }, [pendingRoute, state, busy, error, saveDraft, navigate])

  const choose = (blankId: string, optionId: string) => {
    void change(current => gradeChoice(current, blankId, optionId))
  }
  const act = (action: ProofAction) => {
    void change(async current => {
      if (action.action === 'review' && current.proof.draft !== draftRef.current) {
        current = await saveProof(current, { action: 'draft', draft: draftRef.current })
        install(current, false)
      }
      return saveProof(current, action)
    }, action.action === 'reset' || action.action === 'edit')
  }
  const back = <Link to="/learn">問題一覧へ戻る</Link>
  if (!state) return <main className="page-stack" data-testid="native-loading">
    <p role="status">{unavailable ? 'この教材は現在の接続先では利用できません。' : error || '進捗を読み込んでいます…'}</p>
    {error && !unavailable && <button onClick={() => setAttempt(n => n + 1)}>再読み込み</button>}{back}
  </main>

  const blanks = question.solutionSteps.flatMap(step => step.blankIds)
  const complete = blanks.filter(id => state.answers[id]?.resolved && state.answers[id]?.correct)
  const first = blanks.find(id => !complete.includes(id))
  const visibleSteps = question.solutionSteps.filter(step => step.blankIds.some(id => complete.includes(id) || id === first))
  const currentFigure = state.stageFigure?.block ?? [...question.stem, ...visibleSteps.flatMap(step => step.content)]
    .filter(block => block.type === 'image').at(-1)
  const figureAsset = state.stageFigure?.asset ?? question.assets?.find(a => a.id === currentFigure?.assetId)
  const currentBlank = question.blanks.find(b => b.id === first)
  const hotspots = question.nativeGuidance?.hotspots?.find(h => h.blankId === first && h.assetId === currentFigure?.assetId)
  const phaseFigure = currentFigure && (direct && figureAsset
      ? <PracticePointFigure src={figureAsset.src} alt={currentFigure.alt || figureAsset.alt}
        hotspots={hotspots} blank={currentBlank} selected={first ? state.answers[first]?.selectedOptionIds ?? [] : []}
        disabled={busy} choose={choose} />
      : <ContentRenderer blocks={[currentFigure]} assets={state.stageFigure ? [state.stageFigure.asset] : question.assets} />)
  const proof = state.proof
  const criteria = state.criteria ?? []
  return <main className="page-stack native-guided" data-testid="native-exercise" data-question-id={state.questionId} data-revision={state.revision} data-version={state.version}>
    <header>{back}<h1>{question.title}</h1><ProgressBar value={complete.length} max={blanks.length} label="判断の進み具合" /></header>
    <ContentRenderer blocks={question.stem.filter(block => block.type !== 'image')} assets={question.assets} mathInText />
    {currentFigure && <div data-testid="native-figure" aria-live="polite">
      {question.nativeGuidance?.version === 3 && figureAsset
        ? <StageFigureViews key={complete.length} views={state.views} src={figureAsset.src} alt={currentFigure.alt || figureAsset.alt} />
        : phaseFigure}
    </div>}
    {visibleSteps.map((step, index) => {
      return <section className="native-step" key={step.id} data-testid={'native-step-' + step.id}>
        <h2>ステップ {index + 1}</h2>
        <ContentRenderer blocks={step.content.filter(block => block.type !== 'image')} assets={question.assets} mathInText />
        {step.blankIds.map(id => {
          const blank = question.blanks.find(item => item.id === id)
          if (!blank || (!complete.includes(id) && first !== id)) return null
          const answer = state.answers[id]
          return <fieldset key={id} disabled={busy || complete.includes(id)}>
            <legend><MathText value={blank.prompt} /></legend>
            {blank.options.map(o => <button key={o.id} className="native-choice" type="button"
              data-testid={'native-answer-' + id + '-' + o.id} aria-pressed={answer?.selectedOptionIds.includes(o.id) ?? false}
              onClick={() => choose(id, o.id)}><MathText value={o.label} /></button>)}
            {answer && <p role="status" data-testid={'native-feedback-' + id}>
              {answer.correct ? '正解。' : 'もう一度。'} <MathText value={answer.correct ? answer.explanation ?? '' : answer.wrongReason ?? ''} />
            </p>}
          </fieldset>
        })}
      </section>
    })}
    {question.nativeGuidance?.regularHexagon && state.hexagon && <HexagonConstruction plan={state.hexagon}
      busy={busy} confirmed={proof.confirmed} submit={act} />}
    {supportsMeasurements && state.modelCheck && <TangentLengthTable key={modelEpoch}
      storageKey={measurementKey(question.questionId, question.revision)} version={state.version} saved={state.modelCheck}
      busy={busy} failed={Boolean(error)} save={saveMeasurements} />}
    {direct && !first && <section className="native-step" data-testid="native-complete">
      <h2>すべての判断が終わりました</h2>
      <button data-testid="native-solution-toggle" aria-expanded={proof.solutionOpen} disabled={busy}
        onClick={() => act({action:'solution',open:!proof.solutionOpen})}>{proof.solutionOpen ? '解法を閉じる' : '解法を開く'}</button>
      {proof.solutionOpen && state.completion && <section data-testid="native-solution"><h3>解法</h3>
        {state.completion.fullExplanation && <MathText value={state.completion.fullExplanation} />}
        <ContentRenderer blocks={state.completion.completionContent ?? []}
          assets={[...(question.assets ?? []),...(state.completion.completionAssets ?? [])]} mathInText />
      </section>}
    </section>}
    {direct && <details data-testid="native-note-details" className="native-step direct-notebook">
      <summary>考え方をメモする</summary>
      <label htmlFor="direct-note">自分の式や理由</label>
      <textarea id="direct-note" data-testid="native-note" value={draft} onChange={e => {
        const value = e.target.value
        rememberNote(state, value); draftRef.current = value; setDraft(value); setError('')
      }} />
      <div className="native-actions">
        <button type="button" data-testid="native-note-save" disabled={busy || draft === proof.draft} onClick={saveDraft}>メモを保存</button>
        <span role="status">{busy ? '通信中…' : draft === proof.draft ? '保存済み' : '未保存の変更があります。'}</span>
      </div>
    </details>}
    {direct && !!question.nativeGuidance?.relatedQuestions?.length && <nav aria-label="関連する問題" className="native-actions direct-related">
      {question.nativeGuidance.relatedQuestions.map(q => {
        const path = '/practice/session/' + encodeURIComponent(q.questionId)
        return <Link key={q.questionId} data-testid={'native-related-' + q.questionId} to={path} onClick={e => {
          if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey && (busy || draftRef.current !== proof.draft)) {
            e.preventDefault(); setError(''); setPendingRoute(path)
          }
        }}>{q.title}</Link>
      })}
    </nav>}
    {!direct && !first && state.proofPrompt && <section className="native-step" data-testid="native-proof">
      <h2>自分の証明</h2><p><MathText value={state.proofPrompt} /></p>
      <label htmlFor="native-proof-draft">証明の下書き</label>
      <textarea id="native-proof-draft" data-testid="native-draft" readOnly={proof.reviewOpen || proof.confirmed}
        value={draft} onChange={e => { draftRef.current = e.target.value; setDraft(e.target.value); setError('') }}
        onBlur={e => { if (!e.relatedTarget || !e.currentTarget.parentElement?.contains(e.relatedTarget as Node)) saveDraft() }} />
      {!proof.reviewOpen && !proof.confirmed && <div className="native-actions">
        <button data-testid="native-draft-save" disabled={busy || draft === proof.draft} onClick={saveDraft}>下書きを保存</button>
        <button data-testid="native-review" disabled={busy || !draft.trim()} onClick={() => act({action:'review'})}>判定基準と照合する</button>
      </div>}
      <small role="status">{busy ? '通信中…' : draft !== proof.draft ? '未保存の変更があります。' : '保存済み'}</small>
      {proof.reviewOpen && <fieldset disabled={busy || proof.confirmed}>
        <legend>自分の証明に含まれる項目を確認する</legend>
        {criteria.map(c => <label className="native-criterion" key={c.id}><input type="checkbox" data-testid={'native-check-' + c.id}
          checked={(pendingChecks ?? proof.checked).includes(c.id)} onChange={e => {
            const checked = e.target.checked ? [...proof.checked, c.id] : proof.checked.filter(id => id !== c.id)
            setPendingChecks(checked)
            act({action:'checks', checked})
          }} /><MathText value={c.text} /></label>)}
      </fieldset>}
      {proof.reviewOpen && <div className="native-actions">
        <button data-testid="native-edit" disabled={busy} onClick={() => act({action:'edit'})}>{proof.confirmed ? '説明を書き直す' : '下書きを直す'}</button>
        {!proof.confirmed && <button data-testid="native-confirm" disabled={busy || (state.hexagon && !state.hexagon.complete) || !criteria.length || !criteria.every(c => proof.checked.includes(c.id))}
          onClick={() => act({action:'confirm'})}>自己確認を完了する</button>}</div>}
      {proof.confirmed && <button data-testid="native-solution-toggle" aria-expanded={proof.solutionOpen}
        disabled={busy} onClick={() => act({action:'solution',open:!proof.solutionOpen})}>{proof.solutionOpen ? '解説を閉じる' : '解説を読む'}</button>}
      {proof.solutionOpen && state.completion && <section data-testid="native-solution"><h3>解説</h3>
        {state.completion.fullExplanation && <MathText value={state.completion.fullExplanation} />}
        <ContentRenderer blocks={state.completion.completionContent ?? []}
          assets={[...(question.assets ?? []),...(state.completion.completionAssets ?? [])]} mathInText />
      </section>}
    </section>}
    {error && <p role="alert">{error}</p>}
    {state.version > 0 && <footer className="native-actions">
      {resetPrompt ? <><span>この問題の解答と下書きを消しますか。</span>
        <button data-testid="native-reset-confirm" disabled={busy} onClick={() => { setResetPrompt(false); if (supportsMeasurements) clearMeasurementDraft(measurementKey(question.questionId, question.revision)); act({action:'reset'}) }}>消してやり直す</button>
        <button onClick={() => setResetPrompt(false)}>戻る</button></>
        : <button data-testid="native-reset" disabled={busy} onClick={() => setResetPrompt(true)}>この問題をやり直す</button>}
    </footer>}
  </main>
}
