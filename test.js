const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const {rank,summarize} = require('./analysis');
const stations = vm.runInNewContext(fs.readFileSync('observations.js','utf8')+';stations');
const toy = {days:[[60,150,59,149,61,151],[],[70,100]]};
const result = summarize(toy,0,6,1.5);
assert.equal(result.n,4);
assert.equal(result.rate,.5);
assert.equal(result.days[1].rate,null);
assert.equal(result.days[0].hits,1);
assert.equal(summarize(toy,3,6,1.5).rate,null);
const rows = rank(stations,0,6,1.5);
assert.equal(rows.length,7);
assert.equal(rows.reduce((n,s)=>n+s.n,0),30784);
assert.equal(rows[0].name,'Long Island');
assert.equal(rows[0].matches,1374);
for (const s of stations) {
  assert.equal(s.days.length,92);
  assert.ok(s.days.every(d=>d.length%2===0));
  for (const wind of [0,6,15]) for (const wave of [.5,1.5,5]) {
    const all = summarize(s,0,wind,wave);
    const months = [1,2,3].map(m=>summarize(s,m,wind,wave));
    for (const k of ['n','matches']) assert.equal(all[k],months.reduce((a,m)=>a+m[k],0));
    assert.ok(all.rate>=0 && all.rate<=1);
  }
}
console.log('Thresholds, missing samples, rankings and all monthly partitions passed.');
