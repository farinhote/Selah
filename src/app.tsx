import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { Icon, Logo } from './icons'
import { Art } from './art'
import { Reader } from './Reader'
import { ask, type Reading, type Result } from './api'
import { useHistory } from './history'
import './app.css'

import { LanguageButton, LanguageProvider, useLanguage } from './i18n'
const moods = [
  'Anxious',
  'Grateful',
  'Lost',
  'Lonely',
  'Tired',
  'More',
] as const
const pages = ['Home', 'Explore', 'Conversations', 'Saved'] as const
function Modal({
  children,
  close,
  thread,
}: {
  children: ReactNode
  close: () => void
  thread: boolean
}) {
  const { copy } = useLanguage()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className={thread ? 'thread' : undefined}
      aria-label={thread ? copy.chat : 'Selah'}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className={thread ? 'chat-page' : 'inside'}>
        {thread ? (
          <div className="chat-bar row">
            <span className="brand">
              <Logo />
              Selah
            </span>
            <button className="circle" onClick={close} aria-label={copy.close}>
              <Icon name="Close" />
            </button>
          </div>
        ) : (
          <button
            className="circle close"
            onClick={close}
            aria-label={copy.close}
          >
            <Icon name="Close" />
          </button>
        )}
        {children}
      </div>
    </dialog>
  )
}

function App() {
  const { copy, locale } = useLanguage()
  const [page, setPage] = useState<(typeof pages)[number]>('Home')
  const [dark, setDark] = useState(false)
  const [draft, setDraft] = useState('')
  const [situation, setSituation] = useState('')
  const [panel, setPanel] = useState('')
  const [error, setError] = useState('')
  const { threads, current, setCurrent, start, record, remove, warning } =
    useHistory()
  const [saved, setSaved] = useState<Reading[]>(() => {
    try {
      const data = JSON.parse(localStorage.getItem('saved') || '[]')
      return Array.isArray(data) ? data : []
    } catch {
      return []
    }
  })
  const active = useRef<AbortController | null>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  function close() {
    active.current?.abort()
    setPanel('')
    setCurrent(undefined)
  }
  function toggle(r: Reading) {
    const next = saved.some((x) => x.reference === r.reference)
      ? saved.filter((x) => x.reference !== r.reference)
      : [r, ...saved]
    try {
      localStorage.setItem('saved', JSON.stringify(next))
      setSaved(next)
    } catch {
      window.alert(copy.storage)
    }
  }
  async function reflect(value: string) {
    if (!value.trim()) {
      input.current?.focus()
      return
    }
    const controller = new AbortController()
    active.current = controller
    setSituation(value)
    setCurrent(undefined)
    setError('')
    setPanel('reader')
    try {
      const data = await ask<Result>(
        locale,
        { action: 'reflect', situation: value.trim() },
        controller.signal,
      )
      if (!controller.signal.aborted) {
        start(value, data)
        if (value === draft) setDraft('')
      }
    } catch (e) {
      if (!controller.signal.aborted) setError((e as Error).message)
    }
  }
  function navigate(p: typeof page) {
    setPage(p)
    window.scrollTo(0, 0)
  }
  const home = page === 'Home'
  return (
    <div className={dark ? 'app dark' : 'app'}>
      <header>
        <button className="brand" onClick={() => navigate('Home')}>
          <Logo />
          Selah
        </button>
        <nav>
          {pages.map((p) => (
            <button
              key={copy[p]}
              aria-current={page === p ? 'page' : undefined}
              onClick={() => navigate(p)}
            >
              <Icon name={p === 'Conversations' ? 'Chat' : p} />
              {copy[p]}
            </button>
          ))}
        </nav>
        <div className="settings">
          <LanguageButton />
          <button
            className="circle"
            aria-label={dark ? copy.light : copy.dark}
            onClick={() => setDark(!dark)}
          >
            <Icon name={dark ? 'Grateful' : 'Moon'} size={21} />
          </button>
        </div>
      </header>
      <main>
        {home && (
          <section className="hero">
            <div className="landscape">
              <Art night={dark} />
            </div>
            <div className="intro">
              <h1>
                {copy.heading} <em>{copy.heart}</em>
              </h1>
              <p>{copy.intro}</p>
              <form
                className="composer"
                onSubmit={(e) => {
                  e.preventDefault()
                  reflect(draft)
                }}
              >
                <textarea
                  ref={input}
                  enterKeyHint="send"
                  aria-label={copy.describe}
                  maxLength={1500}
                  placeholder={copy.placeholder}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (
                      e.key === 'Enter' &&
                      !e.shiftKey &&
                      !e.nativeEvent.isComposing &&
                      e.nativeEvent.keyCode !== 229
                    ) {
                      e.preventDefault()
                      if (!e.repeat) reflect(draft)
                    }
                  }}
                />
                <div className="row">
                  <button
                    type="button"
                    className="privacy"
                    onClick={() => setPanel('privacy')}
                  >
                    <Icon name="Lock" size={16} />
                    {copy.privacy}
                  </button>
                  <button className="primary">
                    <Icon name="Spark" />
                    {copy.find}
                  </button>
                </div>
              </form>
              <div className="moods">
                {moods.map((m) => (
                  <button
                    className="pill"
                    key={m}
                    onClick={() =>
                      m === 'More'
                        ? setPanel('more')
                        : reflect(copy.moodPrompt(copy[m]))
                    }
                  >
                    <Icon name={m} />
                    {copy[m]}
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}
        <section className={'library ' + (home ? '' : 'expanded')}>
          {page === 'Conversations' ? (
            <>
              <h2>{copy.Conversations}</h2>
              <p className="history-note">{copy.historyNote}</p>
              {warning && <p role="alert">{warning}</p>}
              {threads.length === 0 && (
                <div className="empty">
                  <Icon name="Chat" size={36} />
                  <p>{copy.empty}</p>
                  <button className="primary" onClick={() => navigate('Home')}>
                    {copy.start}
                  </button>
                </div>
              )}
              {threads.map((t) => (
                <div className="history-row" key={t.id}>
                  <button
                    className="resume"
                    onClick={() => {
                      setSituation(t.situation)
                      setCurrent(t)
                      setPanel('reader')
                    }}
                  >
                    <Icon name="Chat" />
                    <span>
                      <strong>
                        {t.situation ||
                          t.messages[0]?.[0]?.content ||
                          t.result.readings[0].phrase}
                      </strong>
                      <small>
                        {t.result.readings[t.index].reference} ·{' '}
                        {new Date(t.updated).toLocaleString(locale, {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </small>
                    </span>
                    <Icon name="Next" />
                  </button>
                  <button
                    className="circle"
                    aria-label={copy.remove}
                    title={copy.remove}
                    onClick={() => remove(t.id)}
                  >
                    <Icon name="Trash" />
                  </button>
                </div>
              ))}
            </>
          ) : page === 'Saved' ? (
            <>
              <h2>{copy.savedVerses}</h2>
              {saved.length === 0 ? (
                <div className="empty">
                  <Icon name="Saved" size={36} />
                  <p>{copy.bookmark}</p>
                  <button className="primary" onClick={() => navigate('Home')}>
                    {copy.find}
                  </button>
                </div>
              ) : (
                saved.map((r) => (
                  <button
                    className="saved"
                    key={r.reference}
                    onClick={() => {
                      start('', { support: '', readings: [r] })
                      setSituation('')
                      setPanel('reader')
                    }}
                  >
                    <strong>{r.reference}</strong>
                    {r.quote}
                    <Icon name="Next" />
                  </button>
                ))
              )}
            </>
          ) : (
            <>
              <div className="row">
                <h2>{copy.byTopic}</h2>
                {home && (
                  <button className="view" onClick={() => navigate('Explore')}>
                    {copy.all} <Icon name="Arrow" size={17} />
                  </button>
                )}
              </div>
              <div className="grid">
                {copy.topics
                  .slice(0, home ? 4 : copy.topics.length)
                  .map((topic, i) => (
                    <button
                      key={topic}
                      className="topic"
                      onClick={() => reflect(copy.topicPrompt(topic))}
                    >
                      <Art index={i} night={dark} />
                      <span>{topic}</span>
                      <Icon name="Arrow" />
                    </button>
                  ))}
              </div>
            </>
          )}
        </section>
      </main>
      {panel && (
        <Modal close={close} thread={panel === 'reader'}>
          {panel === 'reader' && situation && (
            <p className="user">{situation}</p>
          )}
          {panel === 'privacy' ? (
            <>
              <h2>{copy.privacy}</h2>
              <p>{copy.privacyAI}</p>
              <p>{copy.privacyLocal}</p>
            </>
          ) : panel === 'more' ? (
            <>
              <h2>{copy.how}</h2>
              <div className="choices">
                {copy.feelings.map((m) => (
                  <button
                    className="pill"
                    key={m}
                    onClick={() => reflect(copy.moodPrompt(m))}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </>
          ) : current ? (
            <>
              {warning && <p role="alert">{warning}</p>}
              <Reader
                thread={current}
                select={(index) => setCurrent((t) => t && { ...t, index })}
                record={record}
                saved={saved}
                toggle={toggle}
              />
            </>
          ) : error ? (
            <>
              <p role="alert">{error}</p>
              <button className="pill" onClick={() => reflect(situation)}>
                {copy.retry}
              </button>
            </>
          ) : (
            <div role="status" className="waiting">
              <Icon name="Spark" /> {copy.finding}
            </div>
          )}
        </Modal>
      )}
    </div>
  )
}
createRoot(document.getElementById('root')!).render(
  <LanguageProvider>
    <App />
  </LanguageProvider>,
)
