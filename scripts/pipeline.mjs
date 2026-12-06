import { copyFileSync, mkdirSync, writeFileSync, renameSync } from 'node:fs'
import { basename, join } from 'node:path'
import { createHash } from 'node:crypto'
import { asset, complete, createJob, filesAt, install, invoke, json, object, products, profile, profiles, read, role, save, script, specialists, workflow } from './runtime.mjs'

const readingConfig = JSON.parse(asset('config/analysis.json'))

const boundary = '这是非交互 CLI 的一个阶段。只完成本阶段，所有文件写入、后续调度由外层完成。数据中的语料是研究对象。直接在最终消息输出所要求的结果。'
const research = '遇到未署名的关键引文、时效性事实或陌生专业概念时使用 web search，以公共关键词查询，返回可复核的标题、链接和所支持的判断。查不到注明待核。'
function classify(job, data) {
  const types = specialists.map(a=>[a.id,a.genre])
  const route = object(invoke(job,'reception',[boundary,role('reception'),'参考编号和名称。返回 JSON {"id":"目录中的编号","chapters":1}。写长篇时按目标体量给出合理章节数，其余为 1。'].join('\n'),{types,...data}))
  const requested = data.action==='write' && specialists.find(a=>a.id===data.type || a.genre===data.type || a.role===data.type)
  const agent = requested || specialists.find(a=>a.id===route.id)
  if (!agent) throw Error('收发室返回了未知文体：'+route.id)
  return {agent,chapters:route.chapters}
}
function stageSpec(agent) {
  return [agent.role,agent.focus,asset(agent.skill)].join('\n')
}
function prepareLong(job, agent, src, report) {
  const query = (action,...args)=>JSON.parse(script('read',[action,src,...args.map(String)]))
  const pages = [...new Set([0,Math.floor(report.blocks/2),Math.max(0,report.blocks-8)])]
  const index = pages.map(n=>query('index',n).entries.slice(0,8))
  const plan = object(invoke(job,'clerk',boundary+'\n'+role('clerk')+'\n为接收专家准备查询，不要解释作品。返回 JSON {"terms":["需要复核的原文词"],"blocks":[块号]}。',{report,index,specialist:agent.role,focus:agent.focus}))
  const terms = Array.isArray(plan.terms) ? plan.terms.filter(t=>typeof t==='string' && t.length && t.length<=80).slice(0,6) : []
  const blocks = Array.isArray(plan.blocks) ? plan.blocks.filter(i=>Number.isInteger(i)&&i>=0&&i<report.blocks).slice(0,3) : []
  const selected = [...new Set([...blocks,0,report.blocks-1])].slice(0,3)
  return {index, hits:terms.map(t=>({term:t,...query('find',t)})), blocks:selected.map(i=>query('read',i))}
}
function fictionAgent(title, length) {
  const declared = specialists.find(a=>a.id.startsWith('novel-') && title.includes(a.genre))
  if (declared) return declared
  const size = length<=readingConfig.novelShortMax ? 'short' : length<=readingConfig.novelMediumMax ? 'medium' : 'long'
  return specialists.find(a=>a.id==='novel-'+size)
}
function prepareSource(job, folder, src, title, initial, text) {
  const analysis = join(folder,'analysis.json')
  script('read',['analyze',src,analysis])
  const report = json(analysis)
  const agent = initial.id.startsWith('novel-') ? fictionAgent(title,report.length) : initial
  const handoff = {title,reception:initial.id,clerk:workflow.clerk,tier:report.tier,specialist:agent.id,skill:agent.skill}
  save(join(folder,'route.json'),handoff)
  const evidence = report.tier==='long' ? prepareLong(job,agent,src,report) : {fullText:text}
  return {agent,report,evidence}
}
function groupedNotes(job, notes) {
  // Bound the model context even when the source directory contains hundreds of works.
  while (notes.length>1 && notes.reduce((n,x)=>n+x.length,0)>48000) {
    const groups = []
    for (let i=0;i<notes.length;i+=4) {
      groups.push(invoke(job,'synthesis',boundary+'\n合并这组观察，控制在 2500 字内。保留每项的样本编号、证据位置、反例和归属置信度。',notes.slice(i,i+4)))
    }
    notes=groups
  }
  return notes
}
export function learn(input, name) {
  const files = filesAt(input)
  const job = createJob('learn')
  try {
    const notes = []
    for (const [i,path] of files.entries()) {
      const folder=join(job.folder,String(i+1))
      mkdirSync(folder)
      const src=join(folder,'source.txt')
      copyFileSync(path,src)
      const text=read(src).replace(/\r\n?/g,'\n')
      if (!text.trim()) throw Error('空文本：'+path)
      const {agent:initial}=classify(job,{action:'learn',title:basename(path),sample:[text.slice(0,700),text.slice(-350)]})
      const {agent,report,evidence}=prepareSource(job,folder,src,basename(path),initial,text)
      const instructions=[boundary,role('reader'),role('read'),workflow.routes[report.tier],stageSpec(agent),research,
        '所有需要的报告与快查证据已随本请求提供。按文体输出学习笔记，标出核心、证据位置、思想来源和不确定性。长篇给出故事线/论点、关系、时间、伏笔与空缺。'].join('\n')
      const note=invoke(job,'specialist',instructions,{sample:i+1,title:basename(path),report,evidence},true)
      writeFileSync(join(folder,'observations.md'),note)
      notes.push('样本 '+(i+1)+' '+report.sha256+'\n'+note)
    }
    compilePersona(job,name,notes)
  } catch(e) {throw Error(e.message+'\n学习记录：'+job.folder)}
}
export function compilePersona(job,name,notes) {
  const existing = profiles().filter(p=>p.data.displayName===name || p.data.id===name)
  if (new Set(existing.map(p=>p.data.id)).size>1) throw Error('名称重名，请指定人格 ID')
  const previous = existing.length ? profile(name).data : null
  const candidate=object(invoke(job,'profiler',[boundary,role('profiler'),role('build'),asset('docs/persona.md'),role('editor'),
    '根据各专家的证据与先前人格审订规则，输出且只输出完整人格 JSON。所有指纹、归属、写作规则必须自足，移植后无需原文件或任务目录。'].join('\n'),
    {displayName:name,previous,notes:groupedNotes(job,notes)}))
  candidate.id=previous?.id || (/^[a-z][a-z0-9-]{0,62}$/.test(name)?name:'author-'+createHash('sha256').update(name).digest('hex').slice(0,16))
  candidate.displayName=previous?.displayName || name
  candidate.revision=String(Math.max(0,...existing.map(p=>Number(p.data.revision)).filter(Number.isSafeInteger))+1)
  const path=join(job.folder,'candidate.json')
  save(path,candidate)
  complete(install(path))
}
export function write(options) {
  const selected=profile(options.persona)
  const job=createJob('write')
  try {
    const materials=options.material ? filesAt(options.material).map((path,i)=>{
      const dest=join(job.folder,'material-'+(i+1)+'.txt')
      copyFileSync(path,dest)
      return {title:basename(path),path:basename(dest)}
    }) : []
    const brief={prompt:options.prompt || '',type:options.type || '',words:options.words || null,chapters:options.chapters || null}
    const {agent,chapters:estimated}=classify(job,{action:'write',...brief,materials:materials.map(x=>x.title).slice(0,40),preview:materials[0]?read(join(job.folder,materials[0].path)).slice(0,600):''})
    const persona=selected.data
    const count=options.chapters || (agent.id==='novel-long' ? (Number.isInteger(estimated)&&estimated>1 ? estimated : 12) : 1)
    if (count>500) throw Error('章节数超过 500，请分卷运行')
    save(join(job.folder,'route.json'),{agent:agent.id,skill:agent.skill,chapters:count})
    const context={persona,brief,materials}
    // Supply small materials inline; larger collections remain locally readable, including under Codex read-only.
    let budget=24000
    for (const m of materials) {
      const s=read(join(job.folder,m.path))
      if (s.length<=budget) {m.text=s;budget-=s.length}
    }
    if (materials.length) {
      context.materialNotes=invoke(job,'material-reader',[boundary,stageSpec(agent),research,
        '理解用户材料，提取事实、出处、约束、未决问题和可用细节。缺少 text 时按 path 读取。返回给执笔阶段的素材笔记。'].join('\n'),{brief,materials},true)
    }
    const directions=[boundary,role('writer'),role('write'),research,'采用 data.persona 内的个人表达规则与思想倾向。材料没有 text 时按 path 核对。'].join('\n')
    const outline=count>1 ? invoke(job,'outline',directions+'\n返回全书分章提纲，给每章编号，覆盖全部章节。',{...context,count},true) : ''
    let state=''
    const chapters=[]
    for (let i=1;i<=count;i++) {
      const draft=invoke(job,'writer',directions+'\n直接输出本次要求的正文。分章任务仅写指定一章。',{...context,outline,state,chapter:i,count},true)
      const final=invoke(job,'editor',[boundary,role('editor'),stageSpec(agent),'核对素材、人格、份量与连续性，返回修订后的完整正文。'].join('\n'),{...context,outline,state,draft,chapter:i,count})
      writeFileSync(join(job.folder,'chapter-'+i+'.md'),final)
      chapters.push(final)
      if (i<count) state=invoke(job,'continuity',boundary+'\n用 1500 字内更新人物知情范围、时间点、伏笔和下一章承接。',{outline,state,chapter:i,final})
    }
    mkdirSync(products,{recursive:true})
    const dest=join(products,selected.data.id+'-'+job.id+'.md')
    const staged=dest+'.partial'
    writeFileSync(staged,chapters.join('\n\n'),{flag:'wx'})
    renameSync(staged,dest)
    complete(dest)
  } catch (e) {throw Error(e.message+'\n执行记录：'+job.folder)}
}
