import test from 'node:test';
import assert from 'node:assert/strict';
import {simulate,config,compare,csv,DEFAULTS} from './engine-v1.mjs';
test('every transfer reconciles each agent and monthly balances independently',()=>{
 const r=simulate({months:24},{ledger:true});const cash=Object.fromEntries(r.initial.map(a=>[a.id,a.cash]));
 for(let month=1;month<=24;month++){
  const row=r.rows[month-1];assert.deepEqual(row.opening,cash);
  for(const tx of r.ledger.filter(t=>t.month===month)){assert.ok(Number.isSafeInteger(tx.cents)&&tx.cents>0);cash[tx.from]-=tx.cents;cash[tx.to]+=tx.cents;assert.ok(cash[tx.from]>=0);}
  assert.deepEqual(cash,row.balances);
  const revenue=r.ledger.filter(t=>t.month===month&&['consumption','governmentPurchase','export'].includes(t.type)).reduce((s,t)=>s+t.cents,0);
  assert.equal(Math.round(row.gdp*100),revenue);
 }
 for(const a of r.agents)assert.equal(a.cash,cash[a.id]);
});
test('same seed reproduces complete output; different seeds change initial economy',()=>{
 assert.deepEqual(simulate({months:12,seed:17}),simulate({months:12,seed:17}));
 assert.notDeepEqual(simulate({months:12,seed:17}).initial,simulate({months:12,seed:18}).initial);
});
test('baseline comparison is exactly zero across paired seeds',()=>{const c=compare({months:12});assert.equal(c.mean,0);assert.equal(c.min,0);assert.equal(c.max,0);});
test('energy collapse starts at specified month, and removes exports at -100%',()=>{
 const b=simulate({months:36}),s=simulate({months:36,energyShock:-100,shockMonth:25});
 assert.deepEqual(s.rows.slice(0,24),b.rows.slice(0,24));assert.equal(s.rows[24].exports,0);assert.ok(b.rows[24].exports>0);
});
test('all policy controls have observable effects',()=>{
 const base=simulate({months:36});
 for(const [key,value]of Object.entries({incomeTax:40,profitTax:50,transfer:300,spending:50000,energyShock:-50,importShare:60,interest:20,productivity:1.5}))assert.notDeepEqual(simulate({months:36,[key]:value}).rows,base.rows,key);
});
test('50-year stress runs conserve cash and loans at boundaries and across seeds',()=>{
 for(const seed of [1,29,4294967295])for(const changes of [{},{incomeTax:60,profitTax:60,transfer:1000,spending:80000,interest:25,energyShock:-100,shockMonth:1},{incomeTax:0,profitTax:0,transfer:0,spending:0,importShare:80,productivity:0.5},{energyShock:100,shockMonth:1,productivity:2,importShare:0}]){
 const r=simulate({months:600,seed,...changes});assert.equal(r.rows.length,600);assert.equal(r.audit.cashError,0);assert.equal(r.audit.loanError,0);for(const row of r.rows)for(const [k,v] of Object.entries(row))if(typeof v==='number')assert.ok(Number.isFinite(v),k);
 assert.equal(r.agents.find(a=>a.kind==='bank').loans,r.agents.reduce((s,a)=>s+a.debt,0));
 }
});
test('reject invalid input and export numeric columns',()=>{
 for(const bad of [{months:NaN},{seed:0},{months:12.5},{energyShock:-101},{transfer:'100'},{productivity:Infinity}])assert.throws(()=>config(bad));
 const r=simulate({months:12});const lines=csv(r.rows).split('\n');assert.equal(lines.length,13);assert.ok(!lines[0].includes('flows'));assert.equal(DEFAULTS.seed,2026);
});

