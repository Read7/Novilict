import { mkdirSync, readFileSync, writeFileSync, unlinkSync, rmdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

const [action, input, output] = process.argv.slice(2)
if (!input || !output || !['import','export'].includes(action)) {
  throw Error('用法: node scripts/persona.ts import 人格.json 新目录 | export 人格目录 新文件.json')
}
const path = action === 'import' ? input : join(input, 'persona.json')
const data = JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/u, ''))
type Perspective = {
  notice: string
  reasoning: string
  source: string
  evidence: string
  limit: string
}
function hasText(value: unknown) {
  return typeof value === 'string' && value.trim().length > 0
}
if (data?.schema !== 1 || !/^[a-z][a-z0-9-]{0,62}$/.test(typeof data.id === 'string' ? data.id : '') ||
    !hasText(data.revision) || !hasText(data.scope) || !Array.isArray(data.rules) || !data.rules.length ||
    !data.rules.every((rule: Record<string, unknown>) => rule && ['when','write','check','evidence'].every(key => hasText(rule[key])))) {
  throw Error('人格字段无效，请核对 docs/persona.md')
}
const perspectives: Perspective[] = data.perspectives === undefined ? [] : data.perspectives
if (!Array.isArray(perspectives) || !perspectives.every(p =>
    p && [p.notice, p.reasoning, p.source, p.evidence, p.limit].every(hasText))) {
  throw Error('思想倾向字段无效，请核对 docs/persona.md')
}
const json = JSON.stringify(data, null, 2) + '\n'
if (action === 'export') {
  writeFileSync(output, json, { flag: 'wx' })
} else {
  const destination = resolve(output)
  mkdirSync(dirname(destination), { recursive: true })
  mkdirSync(destination)
  const written: string[] = []
  try {
    const thoughtSection: string[] = []
    if (perspectives.length) {
      thoughtSection.push('## 思想倾向', '', '评论起稿时，先从素材中找出值得追问的细节，再选取能解释它的观点。', '')
      for (const p of perspectives) {
        thoughtSection.push('### ' + p.notice, '', p.reasoning, '', '思想来源　' + p.source,
          '', '文本依据　' + p.evidence, '', '适用边界　' + p.limit, '')
      }
      thoughtSection.push('## 表达习惯', '')
    }
    const skill = ['---', 'name: ' + data.id, 'description: 按本目录内已学习的作者人格起草或修订文本。', '---', '',
      '# 写作人格', '', data.scope, '', ...thoughtSection, ...data.rules.map((r: Record<string,string>, i: number) =>
        (i+1) + '. ' + r.when + '：' + r.write + '。复核：' + r.check),
      '', '接收本次素材与格式要求，先确定结构，再写正文。按上述条件逐条复核。证据与修订号见同目录 persona.json。', ''].join('\n')
    for (const [name, content] of [['persona.json', json], ['SKILL.md', skill]]) {
      const target = join(destination, name)
      writeFileSync(target, content, { flag: 'wx' })
      written.push(target)
    }
  } catch (error) {
    for (const target of written) unlinkSync(target)
    rmdirSync(destination)
    throw error
  }
}
