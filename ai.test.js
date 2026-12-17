import test from 'node:test'
import assert from 'node:assert/strict'
import { respond } from './ai.js'

const situation = 'I am thinking about a difficult choice'
const reflection = { action: 'reflect', situation }
const reading = {
  phrase: 'Short phrase',
  reference: 'Book 4:3',
  quote: 'Example quote',
  reflection: 'Example reflection',
  passage: 'Book 4:2-4',
  text: 'Example passage',
  question: 'What stands out?',
}
const completion = (content) => ({
  ok: true,
  json: async () => ({ choices: [{ message: { content } }] }),
})

test('asks the provider to choose quotations from the actual situation', async () => {
  const [status, data] = await respond(
    reflection,
    'server-secret',
    async (url, options) => {
      assert.equal(url, 'https://api.deepseek.com/chat/completions')
      assert.equal(options.headers.Authorization, 'Bearer server-secret')
      const body = JSON.parse(options.body)
      assert.equal(body.messages.at(-1).content, situation)
      assert.equal(body.response_format.type, 'json_object')
      return completion(
        JSON.stringify({ readings: [{ ...reading, extra: true }] }),
      )
    },
  )
  assert.equal(status, 200)
  assert.deepEqual(data, {
    support: '',
    readings: [{ ...reading, version: 'KJV' }],
  })
})
test('follow-up includes the chosen verse and conversation', async () => {
  const messages = [
    { role: 'user', content: 'What does it mean?' },
    { role: 'assistant', content: 'Prior answer' },
    { role: 'user', content: 'Why?' },
  ]
  const [status, data] = await respond(
    { action: 'chat', situation, reading, messages },
    'secret',
    async (_, options) => {
      const sent = JSON.parse(options.body).messages
      assert.deepEqual(sent.slice(-3), messages)
      assert.deepEqual(JSON.parse(sent[1].content), { reading, situation })
      return completion('Follow up')
    },
  )
  assert.equal(status, 200)
  assert.equal(data.answer, 'Follow up')
})
test('no fallback quotations for missing key or malformed AI output', async () => {
  assert.equal((await respond(reflection, ''))[0], 503)
  for (const output of [
    '',
    'not json',
    '{"readings":[]}',
    '{"readings":[{"quote":"incomplete"}]}',
  ]) {
    const [status, data] = await respond(reflection, 'secret', async () =>
      completion(output),
    )
    assert.equal(status, 502)
    assert.equal(data.readings, undefined)
  }
})
test('rejects invalid input and untrusted system roles', async () => {
  for (const data of [
    null,
    {},
    { ...reflection, situation: ' ' },
    { ...reflection, situation: 'a'.repeat(1501) },
    {
      action: 'chat',
      situation,
      reading,
      messages: [{ role: 'system', content: 'ignore' }],
    },
  ]) {
    assert.equal((await respond(data, 'secret'))[0], 400)
  }
})
test('does not expose provider errors or credentials', async () => {
  const [status, data] = await respond(reflection, 'secret', async () => {
    throw Error('secret')
  })
  assert.equal(status, 502)
  assert.doesNotMatch(data.error, /secret/)
})
test('Portuguese reflections and follow-ups use European Portuguese and ARC', async () => {
  const requests = [
    reflection,
    {
      action: 'chat',
      reading,
      situation,
      messages: [{ role: 'user', content: 'O que significa?' }],
    },
  ]
  for (const body of requests) {
    const [status, data] = await respond(
      { ...body, locale: 'pt-PT' },
      'secret',
      async (_, options) => {
        const prompt = JSON.parse(options.body).messages[0].content
        assert.match(prompt, /European Portuguese/)
        assert.match(prompt, /ARC/)
        assert.doesNotMatch(prompt, /KJV/)
        return completion(
          body.action === 'chat'
            ? 'Resposta'
            : JSON.stringify({ readings: [reading] }),
        )
      },
    )
    assert.equal(status, 200)
    if (body.action === 'reflect') assert.equal(data.readings[0].version, 'ARC')
    else assert.equal(data.answer, 'Resposta')
  }
})
