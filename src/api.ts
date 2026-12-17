import { translations, type Locale } from './i18n'
export type Reading = {
  version?: 'ARC' | 'KJV'
  phrase: string
  reference: string
  quote: string
  reflection: string
  passage: string
  text: string
  question: string
}
export type Message = { role: 'assistant' | 'user'; content: string }
export type Result = { readings: Reading[]; support: string }
export async function ask<T>(
  locale: Locale,
  body: object,
  signal?: AbortSignal,
): Promise<T> {
  const copy = translations[locale]
  let response
  try {
    response = await fetch('/api', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, locale }),
      signal,
    })
    if (response.ok) return await response.json()
  } catch {
    throw Error(copy.failed)
  }
  throw Error(response.status === 503 ? copy.unavailable : copy.failed)
}
