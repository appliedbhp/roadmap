const assert=require('node:assert/strict');
const {normalizeRoadmapResponse:n,summarizeRoadmapResponses:s}=require('./scoring');
const legacy='legacy-frequency-1-5', school='school-v3-0-3',preschool='preschool-draft-0-2',adult='adult-draft-0-2';
assert.deepEqual(n('0',legacy),{status:'not_observed',score:null});
for(const scale of [school,preschool,adult]) {
  assert.deepEqual(n('0',scale),{status:'observed',score:0});
  assert.deepEqual(n('N/O',scale),{status:'not_observed',score:null});
  assert.equal(s([0,0],scale).mean,0);
  assert.equal(s(['N/O',''],scale).mean,null);
}
assert.deepEqual(s([4,4,4,0,0],legacy),{total:12,mean:4,observedCount:3,itemCount:5,notObservedCount:2,unansweredCount:0,coverage:.6,scaleId:legacy});
assert.equal(s(['',0,0],legacy).total,null);
assert.equal(s([3,2,0,'N/O',''],school).mean,1.67);
assert.equal(s([2,2,1,0,'N/O','',2,1,0,'N/O'],preschool).mean,1.14);
assert.equal(s([5,4,'',0,''],legacy).mean,4.5);
assert.equal(s([1,2,3,4,5],legacy).mean,3);
assert.throws(()=>n(4,school));assert.throws(()=>n(3,adult));assert.throws(()=>n('oops',legacy));assert.throws(()=>n(1,'unknown'));
console.log('All rating-scale and missingness regression checks passed.');
