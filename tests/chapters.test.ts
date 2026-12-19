import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chapters, chapterForPage, chapterFromQuery, inChapter } from '../src/core/chapters'

test('original chapter order fully covers body pages with no boundary overlap', () => {
  assert.equal(chapters.length,28)
  assert.equal(chapters.filter(c=>c.part===1).length,15)
  assert.equal(chapters.filter(c=>c.part===2).length,13)
  for(let page=1;page<=804;page++){
    assert.equal(chapters.filter(c=>inChapter({page},c)).length,1)
    assert.ok(chapterForPage(page))
  }
  assert.equal(chapterForPage(131)?.number,6)
  assert.equal(chapterForPage(132)?.number,7)
  assert.equal(chapterForPage(178)?.number,8)
  assert.equal(chapterForPage(179)?.number,9)
  assert.equal(chapterForPage(804)?.number,28)
  assert.equal(chapterForPage(805),undefined)
  assert.equal(chapterFromQuery('27')?.title,'药理学')
  assert.equal(chapterFromQuery('27-foo'),undefined)
})

test('an attested repeated term shows in each original chapter without changing its main page', () => {
  const term = {page:376,sourcePages:[5,7,7]}
  assert.ok(inChapter(term,chapters[0]))
  assert.ok(inChapter(term,chapters[16]))
  assert.ok(!inChapter(term,chapters[1]))
})
