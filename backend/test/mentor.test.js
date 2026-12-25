import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createApp } from '../app.js'

async function client(t, request, env = { OPENROUTER_API_KEY: 'test-only' }) {
  const server = createApp({ request, env }).listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const url = 'http://127.0.0.1:' + server.address().port
  return async (body) => fetch(url + '/api/chat', {
    method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' },
  })
}

test('missing key returns an actionable status without calling the provider', async t => {
  const send = await client(t, () => assert.fail('unexpected call'), {})
  assert.equal((await send({ message: 'What should I study?' })).status, 503)
})

test('rejects empty messages, fake system roles, bad types and excessive payloads', async t => {
  const send = await client(t, () => assert.fail('unexpected call'))
  for (const body of [{ message: ' ' }, { message: [] }, { message: 'a'.repeat(1501) },
    { message: 'hello', history: [{ role: 'system', content: 'bad role' }] },
    { message: 'hello', history: Array(7).fill({ role: 'user', content: 'a' }) },
    { message: 'hello', context: { skills: {} } }]) {
    assert.equal((await send(body)).status, 400)
  }
  assert.equal((await send({ message: 'a'.repeat(50000) })).status, 413)
})

test('uses selected model, role context and recent messages, dropping profile identity', async t => {
  let payload
  const send = await client(t, async (_, options) => {
    payload = JSON.parse(options.body)
    return Response.json({ choices: [{ message: { content: 'Try a small project.' } }] })
  }, { OPENROUTER_API_KEY: 'test-only', OPENROUTER_MODEL: 'test-model' })
  const history = [{ role: 'user', content: 'I enjoy UI.' }, { role: 'assistant', content: 'Try Figma.' }]
  const response = await send({ message: ' Next? ', context: { name: 'Private', career: 'Designer' }, history })
  assert.deepEqual(await response.json(), { reply: 'Try a small project.' })
  assert.equal(payload.model, 'test-model')
  assert.match(payload.messages[1].content, /Designer/)
  assert.doesNotMatch(JSON.stringify(payload), /Private|test-only/)
  assert.deepEqual(payload.messages.slice(-3), [...history, { role: 'user', content: 'Next?' }])
})

test('provider errors and malformed responses produce safe messages', async t => {
  const responses = [Response.json({}, { status: 429 }), Response.json({ error: 'private details' }, { status: 403 }), Response.json({})]
  const send = await client(t, async () => responses.shift())
  for (const code of [429, 502, 502, 502]) {
    const res = await send({ message: 'Internship advice?' })
    assert.equal(res.status, code)
    assert.doesNotMatch(await res.text(), /private details|test-only/)
  }
})

test('caps provider calls within one time window', async t => {
  let calls = 0
  const send = await client(t, async () => {
    calls++
    return Response.json({ choices: [{ message: { content: 'Try this.' } }] })
  })
  for (let i = 0; i < 30; i++) assert.equal((await send({message: 'Hi'})).status, 200)
  assert.equal((await send({message: 'Hi'})).status, 429)
  assert.equal(calls, 30)
})
