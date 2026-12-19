import { test } from 'node:test'
import assert from 'node:assert/strict'
import { planLocalPack } from '../src/core/local-pack'
import { makePack } from '../src/core/exchange'
import type { Term } from '../src/core/types'
const mk = (id: string, en: string, zh: string, page=1): Term => ({
  id,en,zh,page,ipa:'',definition:'',example:'',translation:'',collocations:[],
  parts:[],related:[],aliases:[],subjects:['anatomy'],difficulty:'基础',
})
test('local corrections keep IDs, personal notes and other fields; repeated import is a no-op', () => {
  const old = { ...mk('alpha', 'old', '旧义'), note: 'personal', example: 'my own example' }
  const next = mk('alpha', 'fixed', '正确')
  const pack = { ...makePack([next,mk('beta','another','新词')]), corrections:[{ id:old.id,en:old.en,zh:old.zh,page:old.page }] }
  const planned = planLocalPack([old], pack)
  assert.equal(planned.fixed,1); assert.equal(planned.added,1)
  assert.deepEqual(planned.terms[0],{ ...old,en:next.en,zh:next.zh })
  assert.deepEqual(planLocalPack(planned.terms,pack), { terms:[],added:0,fixed:0,linked:0,enriched:0,skipped:0 })
})
test('local corrections protect user-edited meanings and duplicate terms', () => {
  const old = mk('alpha','old','旧义')
  const pack = { ...makePack([mk('alpha','fixed','正确')]), corrections:[{ id:old.id,en:old.en,zh:old.zh,page:old.page }] }
  assert.equal(planLocalPack([{...old,zh:'用户释义'}],pack).skipped,1)
  assert.equal(planLocalPack([old,mk('custom','fixed','正确')],pack).skipped,1)
  assert.deepEqual(planLocalPack([old],makePack([mk('alpha','third','另一释义')])).terms,[])
})

test('same word across book chapters shares one card and retains user notes', () => {
  const old = { ...mk('alpha','acetabulum','髋臼',376), note:'retained' }
  const next = { ...old, note:undefined, sourcePages:[5,7] }
  const result = planLocalPack([old],makePack([next]))
  assert.equal(result.added,0)
  assert.equal(result.linked,1)
  assert.deepEqual(result.terms[0],{ ...old, sourcePages:[5,7] })
  assert.deepEqual(planLocalPack(result.terms,makePack([next])).terms,[])
  assert.deepEqual(planLocalPack([{...old,zh:'我的释义'}],makePack([next])).terms,[])
})


test('a verified original abbreviation is added without replacing personal aliases or notes', () => {
  const old = { ...mk('pcr','polymerase chain reaction','聚合酶连锁反应',522), aliases:['my mnemonic'], note:'personal' }
  const next = { ...old, aliases:['PCR'], note:undefined }
  const pack = makePack([next])
  const first = planLocalPack([old], pack)
  assert.deepEqual(first.terms[0], {...old, aliases:['my mnemonic','PCR']})
  assert.equal(planLocalPack(first.terms,pack).terms.length,0)
  assert.equal(planLocalPack([{...old,zh:'自己的译名'}],pack).terms.length,0)
})

test('new enrichment fills gaps while preserving fields previously edited by a learner', () => {
  const old = { ...mk('alpha', 'alpha', '测试'), note: '个人笔记', example: 'My original example.' }
  const next = { ...old, note: undefined, example: 'Official example.', ipa: '/æl.fə/', collocations: ['alpha example'] }
  const plan = planLocalPack([old], makePack([next]))
  assert.equal(plan.enriched, 1)
  assert.deepEqual(plan.terms, [{ ...old, ipa: next.ipa, collocations: next.collocations }])
})
