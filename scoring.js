// Roadmap rating policies: response status is separate from numeric performance.
// No cross-version comparison or conversion is implied.
const ROADMAP_SCALES = Object.freeze({
  'legacy-frequency-1-5': {min:1,max:5,legacyNA:0},
  'school-v3-0-3': {min:0,max:3},
  'preschool-draft-0-2': {min:0,max:2},
  'adult-draft-0-2': {min:0,max:2}
});
function normalizeRoadmapResponse(raw, scaleId) {
  const scale=ROADMAP_SCALES[scaleId];
  if (!scale) throw new Error('Unknown rating scale: '+scaleId);
  if (raw === '' || raw === null || raw === undefined) return {status:'unanswered',score:null};
  if (raw === 'N/O' || raw === 'N/A' || (scale.legacyNA === 0 && (raw===0 || raw==='0'))) return {status:'not_observed',score:null};
  const n=typeof raw==='string' && /^\d+$/.test(raw) ? Number(raw) : raw;
  if (!Number.isInteger(n) || n<scale.min || n>scale.max) throw new Error('Invalid rating for '+scaleId);
  return {status:'observed',score:n};
}
function summarizeRoadmapResponses(raws, scaleId) {
  const responses=raws.map(raw=>normalizeRoadmapResponse(raw,scaleId));
  const observed=responses.filter(r=>r.status==='observed');
  const count=observed.length;
  const total=count ? observed.reduce((s,r)=>s+r.score,0) : null;
  return {
    total,mean:count?Math.round(total/count*100)/100:null,
    observedCount:count,itemCount:responses.length,
    notObservedCount:responses.filter(r=>r.status==='not_observed').length,
    unansweredCount:responses.filter(r=>r.status==='unanswered').length,
    coverage:responses.length?count/responses.length:null,
    scaleId
  };
}
if (typeof module !== 'undefined' && module.exports) module.exports={ROADMAP_SCALES,normalizeRoadmapResponse,summarizeRoadmapResponses};
