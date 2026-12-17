import { useLanguage } from './i18n'
import { useState, useRef, useEffect } from 'react'
import { ask, type Reading, type Message } from './api'
import type { Thread } from './history'
import { Icon } from './icons'

function Reference({
  value,
  version = 'KJV',
}: {
  value: string
  version: Reading['version']
}) {
  return (
    <a
      target="_blank"
      rel="noreferrer"
      href={
        'https://www.biblegateway.com/passage/?search=' +
        encodeURIComponent(value) +
        '&version=' +
        version
      }
    >
      {value} · {version} ↗
    </a>
  )
}

function Conversation({
  reading,
  situation,
  initial,
  record,
}: {
  reading: Reading
  situation: string
  initial: Message[]
  record: (messages: Message[]) => void
}) {
  const { locale, copy } = useLanguage()
  const [messages, setMessages] = useState<Message[]>(initial)
  const request = useRef<AbortController | null>(null)
  useEffect(() => () => request.current?.abort(), [])
  const [text, setText] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (messages.length || error)
      end.current?.scrollIntoView({ block: 'nearest' })
  }, [messages, pending, error])
  async function send(content: string) {
    if (pending || !content.trim()) return
    const next: Message[] = [...messages, { role: 'user', content }]
    setMessages(next)
    setText('')
    setError('')
    setPending(true)
    const controller = new AbortController()
    request.current = controller
    try {
      const { answer } = await ask<{ answer: string }>(
        locale,
        {
          action: 'chat',
          reading,
          situation,
          messages: next.slice(-11),
        },
        controller.signal,
      )
      if (controller.signal.aborted) return
      const completed: Message[] = [
        ...next,
        { role: 'assistant', content: answer },
      ]
      setMessages(completed)
      record(completed)
    } catch (e) {
      setMessages(messages)
      setText(content)
      setError((e as Error).message)
    } finally {
      setPending(false)
    }
  }
  return (
    <div className="conversation">
      <div aria-live="polite">
        {messages.map((m, i) => (
          <p key={i} className={m.role}>
            {m.content}
          </p>
        ))}
        {pending && <p>{copy.reflecting}</p>}
        {error && <p role="alert">{error}</p>}
      </div>
      <div ref={end} className="chat-end" />
      <div className="reply">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            send(text)
          }}
        >
          <input
            aria-label={copy.ask}
            placeholder={copy.askAbout + ' ' + reading.reference + '…'}
            maxLength={1500}
            value={text}
            readOnly={pending}
            onChange={(e) => setText(e.target.value)}
          />
          <button
            className="primary"
            aria-label={copy.send}
            disabled={pending || !text.trim()}
          >
            <Icon name="Arrow" />
          </button>
        </form>
        <small>{copy.verify}</small>
      </div>
    </div>
  )
}

export function Reader({
  thread,
  select,
  record,
  saved,
  toggle,
}: {
  thread: Thread
  select: (index: number) => void
  record: (index: number, messages: Message[]) => void
  saved: Reading[]
  toggle: (r: Reading) => void
}) {
  const { copy } = useLanguage()
  const { result, situation, index } = thread
  const [expanded, setExpanded] = useState(false)
  const start = useRef(0)
  const r = result.readings[index],
    n = result.readings.length
  const marked = saved.some((item) => item.reference === r.reference)
  function move(step: number) {
    select((index + step + n) % n)
    setExpanded(false)
  }
  return (
    <>
      {result.support && <p className="support">{result.support}</p>}
      <section
        className="reading"
        onTouchStart={(e) => (start.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const d = start.current - e.changedTouches[0].clientX
          if (Math.abs(d) > 70) move(Math.sign(d))
        }}
      >
        <h2>{r.phrase}</h2>
        <blockquote>“{r.quote}”</blockquote>
        <Reference version={r.version} value={r.reference} />
      </section>
      <div className="verse-actions">
        <button
          className="pill"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          <Icon name="Book" />
          {expanded ? copy.less : copy.deeper}
        </button>
        <button
          className="circle"
          aria-label={marked ? copy.unsave : copy.save}
          onClick={() => toggle(r)}
        >
          <Icon name="Saved" filled={marked} />
        </button>
        {n > 1 && (
          <div className="pager">
            <button
              className="circle back"
              aria-label={copy.previous}
              onClick={() => move(-1)}
            >
              <Icon name="Next" />
            </button>
            {index + 1} / {n}
            <button
              className="circle"
              aria-label={copy.next}
              onClick={() => move(1)}
            >
              <Icon name="Next" />
            </button>
          </div>
        )}
      </div>
      {expanded && (
        <section className="deeper">
          <p>{r.reflection}</p>
          <Reference version={r.version} value={r.passage} />
          <blockquote>{r.text}</blockquote>
          <i>{r.question}</i>
        </section>
      )}
      {result.readings.map((item, i) => (
        <div key={i} className="chat-body" hidden={i !== index}>
          <Conversation
            reading={item}
            situation={situation}
            initial={thread.messages[i] ?? []}
            record={(messages) => record(i, messages)}
          />
        </div>
      ))}
    </>
  )
}
