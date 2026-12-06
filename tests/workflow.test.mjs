import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'

test('三级路由、长篇定位和人格跨目录迁移', t => {
  const dir = mkdtempSync(join(tmpdir(), 'novilict-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const file = join(dir, 'source.txt')
  const run = (script, ...args) => execFileSync(process.execPath, ['scripts/' + script + '.ts', ...args], {encoding:'utf8', stdio:['ignore','pipe','pipe']})
  const read = (action, ...args) => JSON.parse(run('read', action, file, ...args))
  writeFileSync(file, '第一章 雨\n桥上落雨。')
  assert.equal(read('analyze').tier, 'short')
  writeFileSync(file, '桥上落雨。'.repeat(1200))
  const medium = read('analyze')
  assert.equal(medium.tier, 'medium')
  assert.equal(medium.characters[0][1], 1200)
  assert.ok(medium.terms[0].contexts.length === 3)
  writeFileSync(file, '第一章 雨\r\n' + '桥上落雨。'.repeat(200000) + '\r\n第二章 晴\r\n她收起旧伞。')
  const long = read('analyze')
  assert.equal(long.tier, 'long')
  assert.equal(long.samples.length, 12)
  assert.ok(JSON.stringify(long).length < 20000)
  assert.equal(read('index', String(long.blocks - 1)).entries[0].title, '第二章 晴')
  const last = read('read', String(long.blocks - 1))
  assert.ok(last.text.includes('旧伞'))
  assert.equal(read('find','旧伞').hits[0].matchAt, last.at + last.text.indexOf('旧伞'))
  const profile = { schema:1, id:'rain', revision:'1', scope:'雨景', rules:[{when:'开场',write:'先写动作',check:'开场有动作',evidence:'测试位置 0'}] }
  const candidate = join(dir,'candidate.json'), exported = join(dir,'export.json')
  const first = join(dir,'first'), second = join(dir,'second')
  writeFileSync(candidate, JSON.stringify(profile))
  run('persona','import',candidate,first)
  run('persona','export',first,exported)
  run('persona','import',exported,second)
  assert.deepEqual(JSON.parse(readFileSync(exported,'utf8')), profile)
  assert.equal(readFileSync(join(first,'SKILL.md'),'utf8'), readFileSync(join(second,'SKILL.md'),'utf8'))
  assert.throws(() => run('persona','import',candidate,first))
  const perspective = { notice:'何时才知道？', reasoning:'比较决策当时和事后能取得的证据。', source:'未署名，归属待查。', evidence:'测试样本 at 1 与 at 20。', limit:'适用于信息不对称的争议。' }
  profile.perspectives = [perspective]
  writeFileSync(candidate, JSON.stringify(profile))
  const third = join(dir, 'third'), fourth = join(dir, 'fourth'), transfer = join(dir, 'transfer.json')
  run('persona','import',candidate,third)
  run('persona','export',third,transfer)
  run('persona','import',transfer,fourth)
  assert.deepEqual(JSON.parse(readFileSync(transfer,'utf8')), profile)
  const restoredSkill = readFileSync(join(fourth,'SKILL.md'),'utf8')
  for (const field of Object.values(perspective)) assert.ok(restoredSkill.includes(field))
  delete perspective.source
  writeFileSync(candidate, JSON.stringify(profile))
  assert.throws(() => run('persona','import',candidate,join(dir,'invalid')))
})
