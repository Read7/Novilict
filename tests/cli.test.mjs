import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { specialists, root } from '../scripts/runtime.mjs'

const fixtureRunner = `
import fs from 'node:fs'
const r=JSON.parse(fs.readFileSync(0,'utf8')), d=r.data
fs.appendFileSync(process.env.TRACE,JSON.stringify({stage:r.stage,search:r.search,title:d.title})+'\\n')
let result
switch(r.stage) {
case 'reception':
  result={id:d.action==='write'?'film':d.title.includes('报告')?'government-report':d.title.includes('电影')?'film':'novel-short',chapters:2}
  break
case 'clerk':
  result={terms:['桥'],blocks:[1]};break
case 'specialist':
  if (!r.search) throw Error('专家须可检索')
  if (d.report.tier==='long' && (d.evidence.fullText || !d.evidence.hits[0].hits.length)) throw Error('长篇快查无效')
  if (d.report.tier==='medium' && !d.evidence.fullText.endsWith('尾证据')) throw Error('中篇漏读')
  result='观察 '+d.sample;break
case 'profiler':
  if (d.notes.length!==3) throw Error('样本未合并')
  result={schema:1,id:'demo',displayName:'测试',revision:'1',scope:'混合文体',rules:[{when:'开头',write:'从事实切入',check:'核对事实',evidence:'样本 1 at 0'}]};break
case 'material-reader':
  if (!d.materials.every(m=>/^material-[0-9]+[.]txt$/.test(m.path) && fs.existsSync(m.path))) throw Error('素材须从任务目录相对定位')
  if ('persona' in d || !d.materials.length) throw Error('素材分析职责混入人格')
  result='本次材料的事实';break
case 'outline': result='两章提纲';break
case 'writer':
  if(d.chapter===2 && !d.state) throw Error('缺少连续性')
  result='草稿'+d.chapter;break
case 'editor':
  if(process.env.FAIL_EDIT) { console.error('模拟审稿失败');process.exit(1) }
  result='定稿'+d.chapter;break
case 'fidelity':
  if (d.attempt || !d.text) throw Error('事实检查缺稿')
  result={ok:!process.env.REJECT_EDIT || !d.text.startsWith('定稿'),issues:[]};break
case 'continuity': result='知道秘密的人和时间';break
default: throw Error(r.stage)
}
console.log(typeof result==='string'?result:JSON.stringify(result))
`
test('CLI 混合目录学习、分派、移库写作与失败隔离', t=>{
  const dir=mkdtempSync(join(tmpdir(),'novilict-cli-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const input=join(dir,'稿 件'), store=join(dir,'数据'), runner=join(dir,'backend.mjs'), trace=join(dir,'trace')
  mkdirSync(input);mkdirSync(join(input,'分组'))
  writeFileSync(join(input,'报告.txt'),'本年度工作总结及下一步安排。')
  writeFileSync(join(input,'分组','电影.md'),'镜头。'.repeat(800)+'尾证据')
  writeFileSync(join(input,'长篇.txt'),'第一章 桥\n'+'过桥。'.repeat(30000))
  writeFileSync(runner,fixtureRunner)
  const env={...process.env,NOVILICT_DATA_DIR:store,NOVILICT_RUNNER:runner,TRACE:trace}
  function run(args,ok=true) {
    const p=spawnSync(process.execPath,[join(root,'bin/novilict.mjs'),...args],{env,encoding:'utf8',cwd:dir})
    assert.equal(p.status,ok?0:1,p.stderr)
    return p.stdout
  }
  for (const a of specialists) assert.ok(existsSync(join(root,a.skill)),a.id)
  assert.equal(new Set(specialists.map(a=>a.id)).size,specialists.length)
  run(['learn',input,'--name','tester'])
  const learn=join(store,'learning',readdirSync(join(store,'learning'))[0])
  const routes=[1,2,3].map(i=>JSON.parse(readFileSync(join(learn,String(i),'route.json'))))
  assert.deepEqual(routes.map(r=>r.specialist).sort(),['film','government-report','novel-long'])
  run(['learn',input,'--name','tester'])
  assert.match(run(['persona','list']),/tester@2/)
  const pack=join(dir,'portable.json')
  run(['persona','export','tester',pack])
  env.NOVILICT_DATA_DIR=join(dir,'fresh')
  run(['persona','import',pack]);run(['persona','import',pack],false)
  run(['write','--persona','tester','--material',join(input,'报告.txt'),'--type','长篇小说','--chapters','2'])
  const products=join(env.NOVILICT_DATA_DIR,'products')
  const product=readdirSync(products)[0]
  assert.equal(readFileSync(join(products,product),'utf8'),'定稿1\n\n定稿2')
  assert.equal(existsSync(join(env.NOVILICT_DATA_DIR,'learning')),false)
  env.FAIL_EDIT='yes'
  run(['write','--persona','tester','--prompt','写一段'],false)
  assert.deepEqual(readdirSync(products),[product])
  delete env.FAIL_EDIT
  env.REJECT_EDIT='yes'
  run(['write','--persona','tester','--prompt','写一段影评','--style-candidates','2'])
  const controlled=readdirSync(products).find(p=>p!==product)
  assert.equal(readFileSync(join(products,controlled),'utf8'),'草稿1')
  const evaluated=JSON.parse(run(['style-eval','tester','film',join(input,'分组','电影.md'),join(products,controlled)]))
  assert.equal(evaluated.human.length,1)
  assert.equal(evaluated.generated.length,1)
  const stages=readFileSync(trace,'utf8').trim().split('\n').map(s=>JSON.parse(s).stage)
  assert.ok(stages.includes('clerk') && stages.includes('continuity'))
})
