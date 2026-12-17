'use strict';
function reconcile(orders,allocations){
const map=new Map(),seen=new Set(),unmatched=[];
function key(r){if(typeof r.project!=='string'||!r.project.trim()||typeof r.change!=='string'||!r.change.trim())throw Error('Missing key');return JSON.stringify([r.project.trim(),r.change.trim()]);}
function cents(n){if(!Number.isSafeInteger(n)||n<0)throw Error('Invalid cents');return n;}
function add(a,b){const n=a+b;if(!Number.isSafeInteger(n))throw Error('Amount overflow');return n;}
for(const r of orders){const k=key(r);if(map.has(k))throw Error('Duplicate change order');map.set(k,{project:r.project,change:r.change,approved:cents(r.approved),billed:0});}
for(const r of allocations){const k=key(r);if(typeof r.line!=='string'||!r.line.trim()||seen.has(r.line.trim()))throw Error('Invalid or duplicate allocation ID');seen.add(r.line.trim());const amount=cents(r.amount);if(!map.has(k)){unmatched.push({...r});continue;}const o=map.get(k);o.billed=add(o.billed,amount);}
const rows=[...map.values()].map(r=>({...r,gap:Math.max(0,r.approved-r.billed),status:r.billed===r.approved?'matched':r.billed>r.approved?'overallocated':r.billed===0?'unmatched approval':'partially allocated'}));
return {rows,unmatched,potentialGap:rows.reduce((s,r)=>add(s,r.gap),0)};
}
module.exports={reconcile};
