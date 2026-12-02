import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {simulate,DEFAULTS,VERSION} from '../sandbox/engine.mjs';
const hash=x=>createHash('sha256').update(x.toString().replace(/\r\n/g,'\n')).digest('hex');
const training=JSON.parse(await readFile('project-notes/history/train.json','utf8'));
if(training.length!==6||training.some((r,i)=>r.year!==2011+i||!(r.realGdpMillions>0)))throw Error('Training must be exactly 2011–2016');
export function annual(rows){return Array.from({length:Math.floor(rows.length/12)},(_,i)=>rows.slice(i*12,i*12+12).reduce((s,r)=>s+r.realOutput,0));}
// Calibration never loads holdout.json. Historical 2011 tax reference is held fixed.
const fixed={...DEFAULTS,months:72,seed:2026,allowance:60000,incomeTax:25,upperTax:25,profitTax:25,energyTax:35,energyShock:0};
const candidates=[];
for(const productivity of [.75,1,1.25])for(const importShare of [20,30,40]){
 const p={...fixed,productivity,importShare},pred=annual(simulate(p).rows);
 const scale=pred.reduce((s,x,i)=>s+x*training[i].realGdpMillions,0)/pred.reduce((s,x)=>s+x*x,0);
 const rmse=Math.sqrt(pred.reduce((s,x,i)=>s+(x*scale-training[i].realGdpMillions)**2,0)/6);
 candidates.push({parameters:p,scale,rmse});
}
candidates.sort((a,b)=>a.rmse-b.rmse);
const freeze={id:'retrospective-gdp-v1',modelVersion:VERSION,frozenAt:new Date().toISOString(),trainingYears:[2011,2016],trainingSha256:hash(JSON.stringify(training)),engineSha256:hash(await readFile('sandbox/engine.mjs')),taxSha256:hash(await readFile('sandbox/tax.mjs')),objective:'Minimise 2011–2016 annual real GDP RMSE over nine productivity/import-share combinations, each with a training-only least-squares national scale.',candidates,selected:candidates[0],seeds:[11,29,47,71,97],limitations:'Only GDP is fitted. Revised 2026 national T&T data; not Trinidad-only, original-vintage or blind. Annual model real output is scaled to national levels; this does not establish household realism. No observed future shocks or policies are injected.'};
await writeFile('project-notes/history/frozen.json',JSON.stringify(freeze,null,2));
console.log(JSON.stringify({id:freeze.id,selected:freeze.selected,trainingYears:freeze.trainingYears}));
