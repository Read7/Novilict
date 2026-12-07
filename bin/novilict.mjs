#!/usr/bin/env node
import { parseArgs } from 'node:util'
import { resolve } from 'node:path'
import { complete, install, profile, profiles, script, specialists } from '../scripts/runtime.mjs'
import { evaluateStyle, learn, write } from '../scripts/pipeline.mjs'

const help = `Novilict
  novilict learn <文件或目录> --name <人格名> [--contrast 同题材对照文件或目录]
  novilict write --persona <人格名或 id@版本> [--material 文件或目录] [--prompt 要求] [--type 文体] [--words 字数] [--chapters 章数]
  novilict persona list
  novilict persona import <人格 JSON 或目录>
  novilict persona export <人格> <新文件.json>
  novilict agents
  write 风格选项: --style-candidates 1–32, --style-strength 0–3, --style-genre 文体ID
  novilict style-eval <人格> <文体 ID> <独立人类样本> <生成样本>
  未安装全局命令时用 node bin/novilict.mjs 代替 novilict。`
try {
  const [cmd,...args]=process.argv.slice(2)
  if (!cmd || cmd==='--help' || cmd==='help') console.log(help)
  else if (cmd==='agents') console.log(specialists.map(a=>[a.id,a.genre,a.role].join('\t')).join('\n'))
  else if (cmd==='style-eval' && args.length===4) console.log(JSON.stringify(evaluateStyle(...args),null,2))
  else if (cmd==='persona') {
    const [action,first,second]=args
    if (action==='list' && args.length===1) console.log(profiles().map(p=>p.data.id+'@'+p.data.revision+'\t'+(p.data.displayName||p.data.id)).join('\n'))
    else if (action==='import' && args.length===2) complete(install(first))
    else if (action==='export' && args.length===3) {script('persona',['export',profile(first).path,resolve(second)]);complete(resolve(second))}
    else throw Error(help)
  } else if (cmd==='learn' || cmd==='write') {
    const keys = cmd==='learn'?['name','contrast']:['persona','material','prompt','type','words','chapters','style-candidates','style-strength','style-genre']
    const {values,positionals}=parseArgs({args,allowPositionals:true,options:Object.fromEntries(keys.map(k=>[k,{type:'string'}]))})
    if (cmd==='learn' && values.name?.trim() && positionals.length===1) learn(positionals[0],values.name,values.contrast)
    else if (cmd==='write' && !positionals.length && values.persona && (values.prompt?.trim() || values.material)) {
      for (const k of ['words','chapters']) if (values[k]!==undefined) {
        if (!/^[1-9]\d*$/.test(values[k]) || !Number.isSafeInteger(Number(values[k]))) throw Error('--'+k+' 需要正整数')
        values[k]=Number(values[k])
      }
      for (const [key,min,max] of [['style-candidates',1,32],['style-strength',0,3]]) if (values[key]!==undefined) {
        const value=Number(values[key])
        if (!values[key].trim() || !Number.isFinite(value) || value<min || value>max || (key==='style-candidates' && !Number.isInteger(value))) throw Error('--'+key+' 范围无效')
        values[key]=value
      }
      write(values)
    } else throw Error(help)
  } else throw Error(help)
} catch(e) {console.error(e.message);process.exitCode=1}
