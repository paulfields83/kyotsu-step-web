import { Check, ChevronDown, ChevronRight } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { exerciseParts } from '../../domain/geometryExercises'
import { directoryGroups, partState, progressKey, readPosition, rowProgress, savePosition, sessionHref } from '../../domain/geometryDirectory'
import type { PracticeQuestionSummary } from '../../domain/practice'
import { useI18n } from '../../i18n/runtime'
import { difficultyLabel } from '../../i18n/labels'
import { practiceRepository } from '../../repositories/practiceRepository'
import './geometry-directory.css'

type Props = {
  section: string
  questions: PracticeQuestionSummary[]
  catalog: PracticeQuestionSummary[]
  returnId?: string
}

export function GeometryDirectory({section, questions, catalog, returnId}: Props) {
  const {text, language} = useI18n()
  const groups = useMemo(() => directoryGroups(questions), [questions])
  const ids = useMemo(() => questions.flatMap(q => exerciseParts(q.questionId)), [questions])
  const parts = useMemo(() => {
    const byId = new Map(catalog.map(q => [q.questionId, q]))
    return ids.flatMap(id => byId.get(id) ?? [])
  }, [catalog, ids])
  const [saved] = useState(() => readPosition(section))
  const last = returnId ?? saved?.last
  const selected = groups.find(g => g.items.some(q => exerciseParts(q.questionId).includes(last ?? '')))
  const [open, setOpen] = useState(() => new Set([...(saved?.open ?? []), (selected ?? groups[0]).id]))
  const wrap = useRef<HTMLDivElement>(null)
  const [states, setStates] = useState(() => new Map(parts.map(q => [q.questionId,partState(q)])))
  const progress = questions.map(q => rowProgress(q.questionId,states,last))
  const count = progress.filter(row => row.complete).length

  // Only older saved answers lack the question size. Read these once, not the whole bank.
  useEffect(() => {
    let cancelled = false
    async function recover() {
      for (const q of parts) {
        if (cancelled) return
        try {
          const key = progressKey(q)
          if (!localStorage.getItem(key) || localStorage.getItem(key+':size')) continue
          const full = await practiceRepository.getQuestion(q.questionId)
          if (!full || full.revision !== q.revision || cancelled) continue
          localStorage.setItem(key+':size', String(full.solutionSteps.flatMap(step => step.blankIds).length))
          const status = partState(q)
          setStates(old => new Map(old).set(q.questionId,status))
        } catch { /* Keep saved work accessible even if a lookup fails. */ }
      }
    }
    void recover()
    return () => { cancelled = true }
  }, [parts])

  useEffect(() => {
    if (returnId) savePosition(section, {open:[...open], last:returnId, top:saved?.top})
  }, [section,open,returnId,saved])

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const row = wrap.current?.querySelector<HTMLElement>('[data-last]')
      if (row) {
        const y = Math.max(80,Math.min(saved?.top ?? 165,window.innerHeight - 155))
        window.scrollTo({top:window.scrollY + row.getBoundingClientRect().top - y,behavior:'instant'})
      } else {
        wrap.current?.closest('.v2-practice-topic-page')?.scrollIntoView?.({block:'start'})
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [saved])

  function toggle(id:string) {
    const next = new Set(open)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setOpen(next)
    if (!returnId) savePosition(section,{open:[...next],last})
  }

  return <div className="geo-directory" ref={wrap}>
    <div className="gd-progress">
      <progress value={count} max={questions.length} aria-label={text('完了した問題','已完成题目')} />
      <span>{count} / {questions.length} {text('問完了','题已完成')}</span>
    </div>
    {groups.map(group => {
      const expanded = open.has(group.id)
      const finished = progress.slice(group.offset,group.offset + group.items.length).filter(p => p.complete).length
      const uniform = group.items.every(q => q.difficulty === group.items[0].difficulty)
      return <section key={group.id}>
        <button type="button" className="gd-heading" aria-expanded={expanded}
          aria-controls={'list-' + group.id} onClick={() => toggle(group.id)}>
          {expanded ? <ChevronDown size={17} /> : <ChevronRight size={17} />}
          <span>{text(...group.title)}</span>
          <small>{uniform && group.items[0].difficulty !== 'standard' && difficultyLabel(group.items[0].difficulty,language)+' · '}{finished} / {group.items.length}</small>
        </button>
        <div id={'list-'+group.id} hidden={!expanded}>
          {expanded && group.items.map((q,i) => {
            const index = group.offset+i
            const p = progress[index]
            const recent = exerciseParts(q.questionId).includes(last ?? '')
            return <Link key={q.questionId} className="gd-row" data-last={recent || undefined}
              to={sessionHref(p.target)} state={{geometryOrder:ids}}
              onClick={e => savePosition(section,{open:[...open],last:p.target,top:e.currentTarget.getBoundingClientRect().top})}>
              <span className="gd-index">{String(index+1).padStart(2,'0')}</span>
              <span className="gd-title">{q.title}</span>
              <small className="gd-detail">{!uniform && difficultyLabel(q.difficulty,language)}
                {p.total > 1 && text(' 小問 ',' 小问 ')+(p.started && !p.complete ? p.done+'/' : '')+p.total}
              </small>
              <span className={'gd-state '+(p.complete?'gd-done':p.started?'gd-started':'')}>
                {p.complete ? <><Check size={14} />{text('完了','已完成')}</> : p.started ? text('続きから','继续') : text('未着手','未开始')}
              </span>
              <ChevronRight size={16} aria-hidden="true" />
            </Link>
          })}
        </div>
      </section>
    })}
  </div>
}
