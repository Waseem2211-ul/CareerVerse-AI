import test from 'node:test'
import assert from 'node:assert/strict'
import { catalogue, rankCareers, scoreCareer, skills, interests } from '../src/utils/recommend.js'
import { generateRoadmap } from '../src/utils/roadmap.js'
import { restore, empty } from '../src/utils/storage.js'

const profile = {
  name: 'Example', interests: ['AI & ML'], skills: ['React', 'Python', 'APIs', 'JavaScript'],
  style: 'Creative', hours: 5, level: 'Beginner',
}

test('ranks using the same points as the displayed report', () => {
  const results = rankCareers(profile)
  assert.equal(results[0].title, 'AI Application Developer')
  assert.equal(results[0].score, 92)
  assert.deepEqual(results[0].gaps, ['LLM Evaluation'])
  assert.deepEqual(results[0].points, { interest: 50, skills: 32, style: 10 })
  assert.deepEqual(rankCareers({ ...profile, skills: [...profile.skills,'React'] }), results)
  for (const [i, role] of results.entries()) {
    if (i) assert.ok(role.score <= results[i-1].score)
    assert.equal(role.score, Object.values(role.points).reduce((a,b) => a+b, 0))
    assert.equal(role.score, scoreCareer(role,profile).score)
  }
})

test('beginners can choose an interest without claiming skills', () => {
  assert.deepEqual(rankCareers(null), [])
  assert.deepEqual(rankCareers({ ...profile, interests: [] }), [])
  const design = rankCareers({ ...profile, interests: ['Design'], skills: [] })
  assert.deepEqual(design.map(c => c.title), ['UI/UX Designer'])
  assert.equal(design[0].score, 60)
  assert.equal(design[0].gaps.length, 4)
})

test('every role is reachable with a complete match, a unique project and a check', () => {
  assert.equal(new Set(catalogue.map(c => c.project)).size, catalogue.length)
  assert.equal(new Set(catalogue.map(c => c.id)).size, catalogue.length)
  for (const c of catalogue) {
    assert.ok(c.project && c.check && c.skills.every(s => skills.includes(s)))
    assert.ok(interests.includes(c.interest))
    const practice = generateRoadmap(c, null)
    assert.ok(practice.every(task => task.detail?.length > 20))
    const full = { ...profile, skills: c.skills, style: c.style, interests: [c.interest] }
    const first = rankCareers(full)[0]
    assert.equal(first.id, c.id)
    assert.equal(first.score, 100)
    assert.equal(generateRoadmap(c,full)[0].detail, c.project)
    assert.equal(generateRoadmap(c,full)[1].detail, c.check)
  }
})

test('pace changes the deadlines while task identifiers stay stable', () => {
  const role = catalogue[0]
  const plan = generateRoadmap(role,profile)
  const faster = generateRoadmap(role,{ ...profile, hours: 12 })
  assert.ok(plan.at(-1).week > faster.at(-1).week)
  assert.deepEqual(plan.map(t => t.id), faster.map(t => t.id))
  assert.ok(!plan.some(t => t.id === 'skill-Python'))
  assert.ok(plan.every((t,i) => !i || t.week >= plan[i-1].week))
})

test('saved state survives a reload and handles invalid browser data', () => {
  const data = { profile, goal: 23, progress: { 23: ['build'], 2: ['share'] } }
  assert.deepEqual(restore(JSON.stringify(data)), data)
  assert.deepEqual(restore('bad json'), empty)
  assert.deepEqual(restore('{"profile":{"name":"x"},"goal":800}'), empty)
  assert.deepEqual(restore('{"progress":{"1":false}}'), empty)
})
