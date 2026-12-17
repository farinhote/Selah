import { useLanguage } from './i18n'
import { useEffect, useState } from 'react'
import type { Message, Result } from './api'

export type Thread = {
  id: string
  updated: number
  situation: string
  result: Result
  index: number
  messages: Message[][]
}

const key = 'selah.conversations'

function load(): Thread[] {
  const data = JSON.parse(localStorage.getItem(key) || '[]')
  if (!Array.isArray(data)) throw Error('Invalid conversation history')
  return data.filter(
    (t) => t?.id && t.result?.readings?.[t.index] && Array.isArray(t.messages),
  )
}

export function useHistory() {
  const [threads, setThreads] = useState<Thread[]>([])
  const [current, setCurrent] = useState<Thread>()
  const { copy } = useLanguage()
  const [warningKey, setWarning] = useState<
    '' | 'historyError' | 'saveError' | 'deleteError'
  >('')
  const warning = warningKey && copy[warningKey]

  useEffect(() => {
    function refresh() {
      try {
        setThreads(load())
      } catch {
        setWarning('historyError')
      }
    }
    refresh()
    window.addEventListener('storage', refresh)
    return () => window.removeEventListener('storage', refresh)
  }, [])

  useEffect(() => {
    // Opening a bookmark alone should not create a conversation.
    if (
      !current ||
      (!current.situation && !current.messages.some((m) => m.length))
    )
      return
    try {
      const next = [current, ...load().filter((t) => t.id !== current.id)].sort(
        (a, b) => b.updated - a.updated,
      )
      localStorage.setItem(key, JSON.stringify(next))
      setThreads(next)
      setWarning('')
    } catch {
      setWarning('saveError')
    }
  }, [current])

  function start(situation: string, result: Result) {
    setCurrent({
      id: crypto.getRandomValues(new Uint32Array(4)).join('-'),
      updated: Date.now(),
      situation,
      result,
      index: 0,
      messages: result.readings.map(() => []),
    })
  }

  function record(index: number, messages: Message[]) {
    const updated = Date.now()
    setCurrent(
      (t) =>
        t && {
          ...t,
          updated,
          messages: t.messages.map((list, i) =>
            i === index ? messages : list,
          ),
        },
    )
  }

  function remove(id: string) {
    if (!window.confirm(copy.confirm)) return
    try {
      const next = load().filter((t) => t.id !== id)
      localStorage.setItem(key, JSON.stringify(next))
      setThreads(next)
      setWarning('')
    } catch {
      setWarning('deleteError')
    }
  }

  return { threads, current, setCurrent, start, record, remove, warning }
}
