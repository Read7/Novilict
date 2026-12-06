import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

const config = JSON.parse(readFileSync(new URL('../config/analysis.json', import.meta.url), 'utf8'))
const [action, file, arg, pageArg] = process.argv.slice(2)
if (!file || !['analyze', 'find', 'read', 'index'].includes(action)) {
  throw Error('用法: node scripts/read.ts analyze|index|read|find 文件 [参数]')
}
const source = readFileSync(file, 'utf8').replace(/^\uFEFF/u, '').replace(/\r\n?/g, '\n')
const length = source.replace(/\s/gu, '').length
if (!length) throw Error('文本为空')
const tier = length <= config.shortMax ? 'short' : length <= config.mediumMax ? 'medium' : 'long'
const sections = [{ at: 0, title: '开头' }]
const heading = /^(?:[ \t]*(?:第[零〇一二三四五六七八九十百千万两\d]+[章回卷节部]|chapter\s+\d+|#{1,6}\s+)[^\n]{0,75})$/gimu
for (const match of source.matchAll(heading)) {
  if (match.index === 0) sections[0].title = match[0].trim()
  else sections.push({ at: match.index, title: match[0].trim() })
}
// Fixed-size blocks also index manuscripts without recognizable headings.
const blocks: { at: number, end: number, section: number }[] = []
for (const [section, entry] of sections.entries()) {
  const end = sections[section + 1]?.at ?? source.length
  for (let at = entry.at; at < end; at += config.blockSize) {
    blocks.push({ at, end: Math.min(end, at + config.blockSize), section })
  }
}
function sample(at: number, end: number) {
  return { at, text: source.slice(at, end) }
}
function integer(value: string | undefined, fallback?: number) {
  if (value === undefined && fallback !== undefined) return fallback
  if (!value || !/^\d+$/.test(value) || !Number.isSafeInteger(Number(value))) throw Error('位置必须是非负整数')
  return Number(value)
}
function spread(size: number, limit: number) {
  const count = Math.min(size, limit)
  return Array.from({ length: count }, (_, i) => Math.round(i * (size - 1) / Math.max(1, count - 1)))
}
function frequencies() {
  const chars = new Map<string, number>()
  const words = new Map<string, number>()
  for (const char of source) {
    if (/\p{L}/u.test(char)) chars.set(char, (chars.get(char) ?? 0) + 1)
  }
  const segmenter = new Intl.Segmenter('zh', { granularity: 'word' })
  function* tokens() {
    for (const block of blocks) {
      for (const item of segmenter.segment(source.slice(block.at, block.end))) {
        if (item.isWordLike) yield { word: item.segment, at: block.at + item.index }
      }
    }
  }
  for (const { word } of tokens()) words.set(word, (words.get(word) ?? 0) + 1)
  const top = (counts: Map<string, number>) => [...counts].sort((a,b) => b[1] - a[1]).slice(0, config.topTerms)
  const terms = top(words).map(([word, count]) => ({ word, count, contexts: [] as ReturnType<typeof sample>[] }))
  const selected = new Map(terms.map(term => [term.word, { term, seen: 0, chosen: spread(term.count, 3) }]))
  for (const { word, at } of tokens()) {
    const state = selected.get(word)
    if (state && state.chosen.includes(state.seen++)) state.term.contexts.push(sample(Math.max(0, at - 20), at + word.length + 20))
  }
  return { characters: top(chars), terms }
}
function report() {
  const meta = { version: 1, sha256: createHash('sha256').update(source).digest('hex'), length, tier, sections: sections.length, blocks: blocks.length }
  if (action === 'index') {
    const start = integer(arg, 0)
    return { ...meta, entries: blocks.slice(start, start + 40).map((b,i) => ({ id: start+i, ...b, title: sections[b.section].title })) }
  }
  if (action === 'read') {
    const b = blocks[integer(arg)]
    if (!b) throw Error('块号超出范围')
    return { ...b, ...sample(b.at, b.end) }
  }
  if (action === 'find') {
    if (!arg) throw Error('需要检索词')
    const hits = []
    let pos = integer(pageArg, 0)
    while (hits.length < 8) {
      const at = source.indexOf(arg, pos)
      if (at < 0) break
      hits.push({ matchAt: at, ...sample(Math.max(0, at - 65), at + Math.min(arg.length, 65) + 65) })
      pos = at + arg.length
    }
    return { hits, next: source.indexOf(arg, pos) < 0 ? null : pos }
  }
  if (tier === 'short') return { ...meta, samples: [sample(0, source.length)] }
  const limit = tier === 'medium' ? config.mediumSamples : config.longSamples
  const positions = spread(Math.max(1, source.length - config.sampleWidth + 1), limit)
  return { ...meta, ...frequencies(), samples: positions.map(at => sample(at, at + config.sampleWidth)) }
}
const output = JSON.stringify(report(), null, 2)
if (action === 'analyze' && arg) writeFileSync(arg, output, { flag: 'wx' })
else console.log(output)
