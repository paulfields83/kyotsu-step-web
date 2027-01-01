import type { GuidedProgress } from '../repositories/guidedProgress'

function key(progress: GuidedProgress) {
  return ['math-plane-note-pending', localStorage.getItem('math-plane-proto-student-v1'), progress.questionId, progress.revision].join(':')
}

// Keep keystrokes until the server confirms this same student's note and revision.
export function rememberNote(progress: GuidedProgress, text: string) {
  try {
    if (text === progress.proof.draft) sessionStorage.removeItem(key(progress))
    else sessionStorage.setItem(key(progress), JSON.stringify({version: progress.version, text}))
  } catch { /* The server-side save remains available if browser storage is disabled. */ }
}

export function recoverNote(progress: GuidedProgress): string | undefined {
  try {
    const raw = sessionStorage.getItem(key(progress))
    if (!raw) return
    const pending = JSON.parse(raw)
    if (pending.version === progress.version && typeof pending.text === 'string') return pending.text
    sessionStorage.removeItem(key(progress))
  } catch { /* Unreadable transient state is never promoted to a saved answer. */ }
}