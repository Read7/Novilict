import test from 'node:test'
import assert from 'node:assert/strict'
import { auc, buildStyle, features, fingerprints, partition, scoreStyle } from '../scripts/style.mjs'

test('content masking, held-out calibration and source overlap', ()=>{
  assert.deepEqual(features('Alice and Bob, but Carol.'),features('London and Paris, but Tokyo.'))
  const own = ['Ada','Ben','Cal','Dan','Eve'].map(name=>name+' and I sat by the old tree, but did not speak.')
  const other = ['Fay','Gil','Hal','Ian','Jay'].map(name=>name+' went. The birds sang. What a day!')
  assert.equal(partition([...own,own[0]]).holdout.length,1)
  const style=buildStyle(own,[...other,own[0]])
  assert.deepEqual(style.counts,{training:4,validation:1,contrast:4,contrastValidation:1})
  assert.equal(style.authorVsOtherAuc,1)
  assert.equal(scoreStyle(own[0],style,fingerprints(own[0])).overlap,1)
  assert.equal(scoreStyle(other[0],style,null).overlap,null)
  assert.equal(auc([2,3],[2,3]),0.5)
})
