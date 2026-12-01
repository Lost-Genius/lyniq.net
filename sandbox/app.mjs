import {DEFAULTS,config,csv} from './engine.mjs';
const $=s=>document.querySelector(s),form=$('#controls'),num=(x,d=0)=>new Intl.NumberFormat('en-TT',{maximumFractionDigits:d}).format(x);
const controls=[['incomeTax','Income tax',0,60,1,'%'],['profitTax','Profit tax',0,60,1,'%'],['transfer','Monthly transfer / household',0,1000,10,'$'],['spending','Monthly public purchases',0,80000,1000,'$'],['energyShock','Energy export price shock',-100,100,5,'%'],['shockMonth','Shock starts at month',1,600,1,''],['importShare','Import share of spending',0,80,1,'%'],['interest','Annual loan interest',0,25,0.5,'%'],['productivity','Productivity multiplier',0.5,2,0.05,'×']];
$('#sliders').innerHTML=controls.map(([k,label,min,max,step,unit])=>`<label>${label}<output id="${k}-value"></output><input type="range" name="${k}" aria-label="${label}" min="${min}" max="${max}" step="${step}" value="${DEFAULTS[k]}" data-unit="${unit}"></label>`).join('');
function labels(){for(const [k,,,,,unit]of controls)$(`#${k}-value`).textContent=`${form.elements[k].value}${unit}`;}
function set(p){for(const k of Object.keys(DEFAULTS))form.elements[k].value=p[k];labels();}
function get(){return config(Object.fromEntries(Object.keys(DEFAULTS).map(k=>[k,Number(form.elements[k].value)])));}
const presets={baseline:{},energy:{energyShock:-50},transfer:{transfer:300},austerity:{spending:14400},productivity:{productivity:1.25}};
$('#preset').onchange=e=>{if(e.target.value!=='custom')set({...DEFAULTS,...presets[e.target.value],seed:Number(form.elements.seed.value)||2026,months:Number(form.elements.months.value)});};
form.oninput=e=>{labels();if(e.target.id!=='preset')$('#preset').value='custom';if(result)$('#status').textContent='Settings changed · run to update results';};
$('#reset').onclick=()=>{set(DEFAULTS);$('#preset').value='baseline';$('#status').textContent='Controls reset · run to update results';};
let result,baseline,request=0,busy=false;
const worker=new Worker(new URL('./worker.mjs',import.meta.url),{type:'module'});
function state(on){busy=on;for(const id of ['run','ensemble','csv','json','save'])$(`#${id}`).disabled=on||(!result&&id!=='run');}
worker.onerror=e=>{state(false);$('#status').textContent=`Simulation worker failed: ${e.message||'reload to retry'}`;};
worker.onmessage=({data})=>{if(data.id!==request)return;state(false);if(data.error){$('#status').textContent=data.error;return;}
  if(data.result.samples){const r=data.result;$('#sensitivity').textContent=`Five paired seeds (11, 29, 47, 71, 97): cumulative nominal GDP difference averages ${num(r.mean,2)}%; range ${num(r.min,2)}% to ${num(r.max,2)}%. ${r.note}`;$('#status').textContent='Five-seed comparison complete';return;}
  result=data.result.scenario;baseline=data.result.baseline;state(false);render();$('#status').textContent='Run complete · all accounting checks passed';
};
function run(){try{const p=get();state(true);$('#status').textContent='Running monthly agent transactions…';worker.postMessage({id:++request,kind:'run',parameters:p});}catch(e){$('#status').textContent=e.message;}}
form.onsubmit=e=>{e.preventDefault();run();};
$('#ensemble').onclick=()=>{if(!result||busy)return;state(true);$('#status').textContent='Running five paired comparisons…';worker.postMessage({id:++request,kind:'ensemble',parameters:result.parameters});};
const total=r=>r.rows.reduce((s,x)=>s+x.gdp,0);
function render(){const last=result.rows.at(-1),base=baseline.rows.at(-1),change=100*(total(result)/total(baseline)-1);
  $('#run-label').textContent=`Completed run: seed ${result.parameters.seed} · ${result.parameters.months} months · engine ${result.version}. Controls may be edited independently of these results.`;
  $('#metrics').innerHTML=[['Final monthly GDP',`$${num(last.gdp)}`,`${num(100*(last.gdp/base.gdp-1),1)}% vs baseline`],['Final unemployment',`${num(last.unemployment,1)}%`,`${num(last.unemployment-base.unemployment,1)} percentage points vs baseline`],['Government debt',`$${num(last.governmentDebt)}`,'End-of-run stock · model dollars']].map(([a,b,c])=>`<div class="metric"><p>${a}</p><strong>${b}</strong><span>${c}</span></div>`).join('');
  $('#audit').innerHTML=[['Cash conservation','0 cents residual'],['Debt / lender assets','0 cents residual'],['GDP identity','0 cents residual'],['Months checked',num(result.audit.monthsChecked)],['Transfers recorded',num(result.ledger.length)]].map(([a,b])=>`<div class="check"><span>${a}</span><span>${b}</span></div>`).join('');
  $('#finding').textContent=`Under these assumptions, cumulative nominal model GDP is ${num(Math.abs(change),2)}% ${change<0?'below':'above'} the same-seed baseline over ${result.parameters.months/12} years. This is a model comparison, not evidence of the effect on T&T's economy.`;
  $('#sensitivity').textContent='Test whether the comparison changes with the random seed.';
  $('#month').max=result.rows.length;$('#month').value=result.rows.length;monthDetail();agents();chart();
}
function chart(){const rows=result.rows,bs=baseline.rows;const max=Math.max(...rows.map(x=>x.gdp),...bs.map(x=>x.gdp))*1.1||1;const x=i=>65+i/(rows.length-1)*760,y=v=>245-v/max*215;
  const path=rs=>rs.map((r,i)=>`${i?'L':'M'}${x(i).toFixed(2)},${y(r.gdp).toFixed(2)}`).join(' ');
  $('#chart').innerHTML=`<title>Monthly nominal model GDP, scenario compared to baseline</title>${[0,.25,.5,.75,1].map(t=>`<line x1="65" x2="825" y1="${y(t*max)}" y2="${y(t*max)}" stroke="#303737"/><text x="55" y="${y(t*max)+4}" text-anchor="end">${num(t*max/1000)}k</text>`).join('')}<path d="${path(bs)}" stroke="#8d9caa" stroke-width="2" fill="none" stroke-dasharray="5 4"/><path d="${path(rows)}" stroke="#d4f27a" stroke-width="2.5" fill="none"/><text x="65" y="275">Month 1</text><text x="825" y="275" text-anchor="end">Month ${rows.length}</text>`;
  $('#chart-summary').textContent=`Scenario GDP starts at $${num(rows[0].gdp)} and ends at $${num(rows.at(-1).gdp)} per month. Baseline ends at $${num(bs.at(-1).gdp)}. Full monthly series is available as CSV.`;
}
function agents(){if(!result)return;const sector=$('#sector').value;$('#agents').innerHTML=result.agents.filter(a=>sector==='all'||a.kind===sector).slice(0,20).map(a=>`<tr><td>${a.id}</td><td>${a.kind}</td><td>$${num(a.cash/100,2)}</td><td>$${num(a.debt/100,2)}</td></tr>`).join('');}
$('#sector').onchange=agents;
function monthDetail(){if(!result)return;const r=result.rows[Number($('#month').value)-1];$('#month-label').textContent=r.month;$('#month-detail').innerHTML=`<div class="table-wrap"><table><caption>Month ${r.month} flows · model dollars</caption><tbody>${[['Household consumption',r.consumption],['Government purchases',r.governmentPurchases],['Exports',r.exports],['Imports (subtract)',r.imports],['GDP',r.gdp],['Real output at initial prices',r.realOutput],['Unemployment (%)',r.unemployment],['Unfilled domestic spending',r.unmetDemand]].map(([k,v])=>`<tr><th>${k}</th><td>${num(v,2)}</td></tr>`).join('')}</tbody></table></div>`;}
$('#month').oninput=monthDetail;
function download(name,body,type){const url=URL.createObjectURL(new Blob([body],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('#csv').onclick=()=>result&&download(`tt-sandbox-${result.parameters.seed}.csv`,csv(result.rows),'text/csv');
$('#json').onclick=()=>result&&download(`tt-sandbox-audit-${result.parameters.seed}.json`,JSON.stringify(result),'application/json');
$('#save').onclick=()=>{try{download('tt-sandbox-settings.json',JSON.stringify({version:'0.1.0',parameters:get()},null,2),'application/json');}catch(e){$('#status').textContent=e.message;}};
$('#load').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>20000)throw Error('Settings file is too large. Choose a saved settings file.');const data=JSON.parse(await f.text());const p=config(data.parameters);if(![60,120,240,600].includes(p.months))throw Error('Choose a 5, 10, 20 or 50 year configuration');set(p);$('#preset').value='custom';$('#status').textContent='Settings loaded · run to calculate results';}catch(e){$('#status').textContent=`Could not load settings: ${e.message}`;}finally{e.target.value='';}};
function route(){const id=['home','sandbox','method','evidence'].includes(location.hash.slice(1))?location.hash.slice(1):'home';document.querySelectorAll('main>section').forEach(s=>s.hidden=s.id!==id);document.querySelectorAll('nav a').forEach(a=>a.setAttribute('aria-current',a.hash===`#${id}`?'page':'false'));document.title=`${id==='home'?'Lyniq · Economic experiments':id==='sandbox'?'T&T Economic Sandbox · Lyniq':id==='method'?'Methodology · Lyniq':'Evidence · Lyniq'}`;window.scrollTo(0,0);if(id==='sandbox'&&!result&&!busy)run();}
window.addEventListener('hashchange',route);set(DEFAULTS);state(false);route();
fetch('./findings.json').then(r=>{if(!r.ok)throw Error();return r.json();}).then(d=>{const host=$('#published-findings');host.replaceChildren();const h=document.createElement('p');h.textContent=`Engine ${d.version}. Reproduced ${d.generatedAt}. ${d.validation}`;host.append(h);for(const f of d.findings){const box=document.createElement('article');box.className='panel';const title=document.createElement('h3');title.textContent=f.title;const p=document.createElement('p');p.textContent=f.text;box.append(title,p);host.append(box);}}).catch(()=>{});

