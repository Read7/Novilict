import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, mkdirSync, realpathSync, statSync, writeFileSync } from 'node:fs'
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { homedir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { randomUUID } from 'node:crypto'

export const root = fileURLToPath(new URL('../', import.meta.url))
const packaged = root.split(sep).includes('node_modules')
function canonical(path) {
  if (existsSync(path)) return realpathSync(path)
  if (dirname(path) === path) throw Error('资料库所在的磁盘或共享目录不可访问：'+path)
  return join(canonical(dirname(path)),basename(path))
}
export const home = resolve(process.env.NOVILICT_DATA_DIR || join(homedir(),'.novilict'))
const location = relative(realpathSync(root),canonical(home))
if (!isAbsolute(location) && location !== '..' && !location.startsWith('..'+sep)) {
  throw Error('私人资料库必须位于工具仓库外，请调整 NOVILICT_DATA_DIR')
}
export const library = join(home, 'personas')
export const products = join(home, 'products')
export const read = path => readFileSync(path, 'utf8').replace(/^\uFEFF/, '')
export const json = path => JSON.parse(read(path))
export const save = (path, value) => writeFileSync(path, JSON.stringify(value, null, 2), { flag:'wx' })
export const asset = path => read(join(root, path))
export const workflow = json(join(root,'workflows/novilict.json'))
export const specialists = json(join(root,workflow.specialists))
export function createJob(kind) {
  const id = kind + '-' + randomUUID()
  const folder = join(home, kind === 'learn' ? 'learning' : 'jobs', id)
  mkdirSync(folder, { recursive:true })
  return { id, folder }
}
export function script(name, args) {
  const source = join(root,'scripts',name+'.ts')
  // Node disables native TypeScript loading within node_modules. Stdin keeps the same CLI arguments.
  const argv = packaged ? ['--input-type=module-typescript','-',...args] : [source,...args]
  const result = spawnSync(process.execPath, argv, { cwd:dirname(source), input:packaged ? read(source) : undefined,
    encoding:'utf8', windowsHide:true, maxBuffer:16*1024*1024 })
  if (result.error || result.status !== 0) throw Error(result.error?.message || result.stderr.trim())
  return result.stdout
}
export function filesAt(input) {
  const start = realpathSync(input)
  const base = existsSync(home) ? realpathSync(home) : home
  const files = []
  function visit(path) {
    if (statSync(path).isFile()) {
      if (/\.(md|txt|markdown)$/i.test(path)) files.push(path)
      return
    }
    for (const e of readdirSync(path,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))) {
      const next = join(path,e.name)
      if (e.name.startsWith('.') || e.name === 'node_modules' || next === base || e.isSymbolicLink()) continue
      if (e.isDirectory() || e.isFile()) visit(next)
    }
  }
  visit(start)
  if (!files.length) throw Error('未找到 UTF-8 .md 或 .txt 文件：'+input)
  return files
}
export function profiles() {
  if (!existsSync(library)) return []
  return readdirSync(library,{withFileTypes:true}).filter(e=>e.isDirectory() && existsSync(join(library,e.name,'persona.json')) && existsSync(join(library,e.name,'SKILL.md')))
    .map(e=>({path:join(library,e.name), data:json(join(library,e.name,'persona.json'))}))
}
export function profile(name) {
  const matches = profiles().filter(p=>[p.data.id,p.data.displayName,p.data.id+'@'+p.data.revision].includes(name))
  if (!matches.length) throw Error('找不到人格：'+name)
  if (new Set(matches.map(p=>p.data.id)).size > 1) throw Error('名称重名，请使用人格 ID')
  const numeric = matches.filter(p=>/^\d+$/.test(p.data.revision))
  return (numeric.length ? numeric : matches).sort((a,b)=>String(b.data.revision).localeCompare(String(a.data.revision),'en',{numeric:true}))[0]
}
export function install(input) {
  const path = statSync(input).isDirectory() ? join(input,'persona.json') : input
  const data = json(path)
  if (typeof data.id !== 'string' || !/^[a-z][a-z0-9-]{0,62}$/.test(data.id) || typeof data.revision !== 'string' || !data.revision.trim()) throw Error('人格 ID 或修订号无效')
  // Encode any legacy revision without allowing path separators or dot segments.
  const version = /^[0-9]+$/.test(data.revision) ? data.revision : 'v_'+Buffer.from(data.revision).toString('base64url')
  const dest = join(library,data.id+'-'+version)
  if (existsSync(dest)) throw Error('人格版本已存在：'+dest)
  script('persona',['import',resolve(path),dest])
  return dest
}
export function codexPath() {
  if (process.env.NOVILICT_CODEX) return process.env.NOVILICT_CODEX
  if (process.platform === 'win32' && process.env.LOCALAPPDATA) {
    const bundled = join(process.env.LOCALAPPDATA,'Programs','OpenAI','Codex','bin','codex.exe')
    if (existsSync(bundled)) return bundled
  }
  return 'codex'
}
export function invoke(job, stage, instructions, payload, search=false) {
  const request = { stage, instructions, data:payload, search }
  const external = process.env.NOVILICT_RUNNER
  let command = external || codexPath()
  let args = []
  if (external && /\.[cm]?js$/i.test(external)) {
    command = process.execPath
    args = [resolve(external)]
  }
  const responsePath = join(job.folder, stage+'-'+randomUUID()+'.txt')
  if (!external) args = ['-c','web_search="'+(search?'live':'disabled')+'"','exec','--ephemeral','--skip-git-repo-check','-s','read-only','-o',responsePath,'-']
  const result = spawnSync(command,args,{cwd:job.folder,input:JSON.stringify(request),encoding:'utf8',windowsHide:true,maxBuffer:32*1024*1024})
  const response = external ? result.stdout : existsSync(responsePath) ? read(responsePath) : ''
  if (result.error || result.status !== 0 || !response?.trim()) {
    const errors = (result.stderr || '').split(/\r?\n/).filter(line=>/^(error|fatal|warning):/i.test(line))
    const detail = result.error?.message || errors.at(-1) || (external ? result.stderr?.trim().slice(-300) : '') || '模型没有返回内容，请检查 CLI 登录状态与网络'
    throw Error(stage+' 失败。'+detail)
  }
  return response.trim()
}
export function object(text) {
  return JSON.parse(text.trim().replace(/^\x60\x60\x60(?:json)?\s*/i,'').replace(/\s*\x60\x60\x60$/,''))
}
export function role(key) {return asset(workflow[key])}
export function complete(message) {console.log((process.stdout.isTTY?'\x07':'')+'完成 · '+message)}
