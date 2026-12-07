import { createHash } from 'node:crypto'

const segmenter = new Intl.Segmenter('zh', {granularity:'word'})
const functionWords = new Set('的 了 在 和 与 也 又 就 才 都 但 却 而 若 即 并 或 因此 于是 其实 反而 不过 所以 然而 的确 the a an of to in is was and or but if as for on with so yet that this it not can would'.split(' '))
const punctuation = [...'，。！？；：、,.!?;:—…']
const tokens = text => Array.from(segmenter.segment(text.toLowerCase().normalize('NFKC'))).filter(x=>x.isWordLike).map(x=>x.segment)
const mean = numbers => numbers.reduce((a,b)=>a+b,0)/Math.max(1,numbers.length)
const hash = text => createHash('sha256').update(text).digest('hex').slice(0,24)

export function features(text) {
  const words = tokens(text)
  const masked = words.map(word=>functionWords.has(word)?word:'*')
  const result = {}
  const counts = new Map()
  for (const word of masked) counts.set(word,(counts.get(word)||0)+1)
  for (const word of functionWords) result['word:'+word]=(counts.get(word)||0)/Math.max(1,words.length)
  for (const mark of punctuation) result['mark:'+mark]=(text.split(mark).length-1)/Math.max(1,words.length)
  const lengths = text.split(/[。！？.!?\n]+/u).map(s=>tokens(s).length).filter(Boolean)
  const average = mean(lengths)
  result.sentenceMean = Math.log1p(average)
  result.sentenceSpread = Math.log1p(Math.sqrt(mean(lengths.map(n=>(n-average)**2))))
  for (const [i,n] of [8,20,40].entries()) result['sentenceBelow:'+i]=mean(lengths.map(x=>Number(x<n)))
  result.paragraphMean = Math.log1p(mean(text.split(/\n\s*\n/u).map(s=>tokens(s).length).filter(Boolean)))
  const pairs = new Map()
  for (let i=1;i<masked.length;i++) {
    if (masked[i-1]==='*' && masked[i]==='*') continue
    const key = masked[i-1]+' '+masked[i]
    pairs.set(key,(pairs.get(key)||0)+1)
  }
  for (const [key,count] of pairs) result['pair:'+key]=count/Math.max(1,words.length-1)
  for (const [key,count] of pairs) {
    if (count<2) continue
    const [left,right]=key.split(' ')
    const pmi=Math.log2(count*words.length/(counts.get(left)*counts.get(right)))
    if (pmi>0) result['pmi:'+key]=pmi*count/Math.max(1,words.length-1)
  }
  return result
}

function distance(vector, dimensions) {
  return mean(dimensions.map(({key,center,scale,weight})=>Math.abs((vector[key]||0)-center)/scale*weight))
}

export function auc(positive, negative) {
  if (!positive.length || !negative.length) return null
  return mean(positive.map(value=>mean(negative.map(other=>value>other?1:value===other?0.5:0))))
}

export function partition(rows) {
  const unique = [...new Set(rows.map(text=>text.normalize('NFKC').trim()).filter(Boolean))]
  unique.sort((a,b)=>hash(a).localeCompare(hash(b)))
  const count = unique.length>=5 ? Math.floor(unique.length/5) : 0
  return {train:unique.slice(count),holdout:unique.slice(0,count)}
}

export function buildStyle(own, contrast = []) {
  const positive = partition(own)
  const ownSet = new Set(own.map(text=>text.normalize('NFKC').trim()))
  const negative = partition(contrast.filter(text=>!ownSet.has(text.normalize('NFKC').trim())))
  const train = positive.train.map(features)
  const holdout = positive.holdout.map(features)
  const other = negative.train.map(features)
  const keys = [...new Set(train.flatMap(Object.keys))]
  const dimensions = keys.map(key=>{
    const values = train.map(row=>row[key]||0)
    const center = mean(values)
    const spread = Math.sqrt(mean(values.map(value=>(value-center)**2)))
    const baseline = other.length ? mean(other.map(row=>row[key]||0)) : center
    const scale = Math.max(spread, key.startsWith('sentence')||key.startsWith('paragraph') ? 0.1 : 0.01)
    const contrastWeight = Math.min(2, Math.abs(center-baseline)/scale)
    return {key,center,scale,weight:1+contrastWeight}
  }).filter(d=>d.center>0)
  dimensions.sort((a,b)=>b.weight-a.weight || b.center-a.center)
  const retained = dimensions.slice(0,80)
  const calibration = holdout.map(row=>distance(row,retained))
  return {
    version:1,
    dimensions:retained,
    range:calibration.length?{min:Math.min(...calibration),max:Math.max(...calibration)}:null,
    validationDistances:calibration,
    counts:{training:train.length,validation:holdout.length,contrast:negative.train.length,contrastValidation:negative.holdout.length},
    authorVsOtherAuc:auc(calibration.map(d=>-d),negative.holdout.map(text=>-distance(features(text),retained)))
  }
}

export function fingerprints(text) {
  const words = tokens(text)
  const result = new Set()
  for (let i=0;i<=words.length-12;i++) result.add(hash(words.slice(i,i+12).join(' ')))
  return result
}

export function scoreStyle(text, style, reference, strength=1) {
  const grams = fingerprints(text)
  const overlap = reference?.size && grams.size ? [...grams].filter(gram=>reference.has(gram)).length/grams.size : null
  const delta = style ? distance(features(text),style.dimensions) : null
  const range = style?.range
  const deviation = range ? Math.max(range.min-delta,delta-range.max,0) : (delta ?? 0)
  return {delta,overlap,deviation,rank:strength*deviation+4*(overlap??0)}
}

export function styleTargets(style, text) {
  const vector = text ? features(text) : null
  return style?.dimensions.map(({key,center,scale,weight})=>({
    key,target:center,tolerance:scale,actual:vector?(vector[key]||0):null,
    priority:vector ? weight*Math.abs((vector[key]||0)-center)/scale : weight
  })).sort((a,b)=>b.priority-a.priority).slice(0,8)
}
