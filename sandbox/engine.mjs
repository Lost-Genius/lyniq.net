import * as legacy from './engine-v2.mjs';
import {monthlyIncomeTax} from './tax.mjs';
export const VERSION = '0.3.0';
export const DEFAULTS = Object.freeze({households:10000,seed:2026,months:120,incomeTax:25,allowance:90000,upperTax:30,taxThreshold:1000000,profitTax:30,energyTax:35,transfer:1200,spending:7500000,energyShock:0,shockMonth:25,importShare:30,interest:5,productivity:1});
export const LIMITS = {households:[240,10000],seed:[1,4294967295],months:[12,600],incomeTax:[0,60],allowance:[0,200000],upperTax:[0,60],taxThreshold:[100000,2000000],profitTax:[0,60],energyTax:[0,60],transfer:[0,10000],spending:[0,33333330],energyShock:[-100,100],shockMonth:[1,600],importShare:[0,80],interest:[0,25],productivity:[0.5,2]};
export function config(input={}) {
  const p={...DEFAULTS,...input};
  for(const [k,[lo,hi]] of Object.entries(LIMITS)) if(typeof p[k]!=='number'||!Number.isFinite(p[k])||p[k]<lo||p[k]>hi) throw Error(`Invalid ${k}: expected ${lo}–${hi}`);
  for(const k of ['households','seed','months','shockMonth']) if(!Number.isInteger(p[k])) throw Error(`${k} must be an integer`);
  return Object.fromEntries(Object.keys(DEFAULTS).map(k=>[k,p[k]]));
}
function random(seed){const next=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};next.state=()=>seed>>>0;next.restore=x=>{seed=x>>>0;};return next;}
const sum=a=>a.reduce((x,y)=>x+y,0);
const cents=x=>Math.max(0,Math.round(x*100));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function createSimulation(input={}, {ledger=false,checkpoint=null}={}) {
  if(checkpoint?.version==='0.2.0')return legacy.createSimulation(input,{ledger,checkpoint});
  if(checkpoint)validateCheckpoint(checkpoint);
  const saved=checkpoint?structuredClone(checkpoint):null;
  input=saved?saved.parameters:input;
  const p=config(input),rng=random(saved?saved.rngState:p.seed),agents=[],entries=[],rows=saved?saved.rows:[];
  const scale=p.households/240,firmCount=Math.round(p.households/20),energyCount=Math.round(firmCount/6);
  const make=(id,kind,cash,extra={})=>{const a={id,kind,cash:cents(cash),debt:0,...extra};agents.push(a);return a;};
  const bank=make('bank','bank',20000000*scale,{loans:0}),gov=make('government','government',3000000*scale),world=make('external','external',10000000000*scale);
  const households=Array.from({length:p.households},(_,i)=>make(`H${i+1}`,'household',20000+rng()*40000,{propensity:0.65+rng()*0.25,employer:null}));
  const firms=Array.from({length:firmCount},(_,i)=>make(`F${i+1}`,i<energyCount?'energy':'domestic',900000,{price:100000,wage:850000,productivity:i<energyCount?20:13,expected:220,sold:0,employees:0}));
  const domestic=firms.filter(f=>f.kind==='domestic');
  let initialCash=sum(agents.map(a=>a.cash));
  if(saved){for(let i=0;i<agents.length;i++)Object.assign(agents[i],saved.agents[i]);initialCash=saved.initialCash;}
  // Initialization above uses random draws; restore the saved PRNG after reconstructing references.
  if(saved)rng.restore(saved.rngState);
  let month=saved?saved.month:0,flows={},loanOriginations=saved?saved.loanOriginations:0,loanRepayments=saved?saved.loanRepayments:0,transactionCount=saved?saved.transactionCount:0,lastOpening=null;
  function pay(from,to,amount,type){
    if(!Number.isFinite(amount)||amount<0)throw Error('Invalid transaction');
    const n=Math.min(from.cash,Math.round(amount));
    if(!Number.isSafeInteger(n))throw Error('Unsafe monetary amount');
    from.cash-=n;to.cash+=n;flows[type]=(flows[type]||0)+n;
    if(n)transactionCount++;
    if(ledger&&n)entries.push({month,from:from.id,to:to.id,type,cents:n});
    return n;
  }
  function borrow(a,needed,limit){
    const n=pay(bank,a,Math.max(0,Math.min(needed,limit-a.debt,bank.cash*0.1)),'loan');
    a.debt+=n;bank.loans+=n;loanOriginations+=n;
  }
  function step(){
    if(month>=p.months)return null;
    month++;if(ledger!=='all')entries.length=0;
    flows={}; let wages=0,interestPaid=0,tax=0,exports=0,imports=0,consumption=0,purchases=0,domesticUnits=0,energyUnits=0,unmet=0;
    const opening=ledger?Object.fromEntries(agents.map(a=>[a.id,a.cash])):null;lastOpening=opening;
    households.forEach(h=>{h.employer=null;h.income=0;});
    // Fixed draw count preserves comparable random streams across policies.
    const ordering=households.map(h=>({h,key:rng()})).sort((a,b)=>a.key-b.key).map(x=>x.h);
    let cursor=0;
    const energyPrice=100000*(month>=p.shockMonth?1+p.energyShock/100:1)*(0.97+rng()*0.06);
    for(const f of firms){
      f.revenue=0;f.cost=0;f.sold=0;
      const prod=f.productivity*p.productivity;
      const desired=f.kind==='energy'?Math.floor(16*clamp(energyPrice/100000,0,1.5)):clamp(Math.ceil(f.expected/prod),1,30);
      borrow(f,Math.max(0,desired*f.wage-f.cash),cents(1500000));
      const count=Math.min(desired,Math.floor(f.cash/f.wage),households.length-cursor);
      f.employees=count;f.capacity=count*prod;
      for(let j=0;j<count;j++){
        const h=ordering[cursor++];h.employer=f.id;
        const gross=pay(f,h,f.wage,'wage');f.cost+=gross;wages+=gross;
        const paid=pay(h,gov,monthlyIncomeTax(gross,p),'incomeTax');tax+=paid;h.income=gross-paid;
      }
      if(f.kind==='energy'){
        const revenue=pay(world,f,f.capacity*energyPrice,'export');exports+=revenue;f.revenue+=revenue;energyUnits+=energyPrice?revenue/energyPrice:0;
      }
    }
    const planned=cents(p.transfer*households.length+p.spending)+gov.debt*p.interest/1200;
    borrow(gov,Math.max(0,planned-gov.cash),cents(30000000*scale));
    // Equal rationing of transfers if the fiscal credit ceiling binds.
    const benefit=Math.min(cents(p.transfer),Math.floor(gov.cash/households.length));
    households.forEach(h=>{h.income+=pay(gov,h,benefit,'transfer');});
    const sellers=[...domestic].sort((a,b)=>a.price-b.price||((Number(a.id.slice(1))+month)%firmCount)-((Number(b.id.slice(1))+month)%firmCount));
    let sellerCursor=0;
    function buy(buyer,budget,type){
      let remaining=Math.min(budget,buyer.cash),spent=0;
      while(remaining>0&&sellerCursor<sellers.length){
        const f=sellers[sellerCursor];
        const n=Math.min(remaining,Math.floor(Math.max(0,f.capacity-f.sold)*f.price));
        const paid=pay(buyer,f,n,type);f.sold+=paid/f.price;f.revenue+=paid;domesticUnits+=paid/f.price;spent+=paid;remaining-=paid;
        if(Math.floor(Math.max(0,f.capacity-f.sold)*f.price)===0)sellerCursor++;
        else if(paid===0)break;
      }
      unmet+=remaining;return spent;
    }
    purchases=buy(gov,cents(p.spending),'governmentPurchase');
    for(const h of ordering){
      const budget=Math.min(h.cash,Math.round(h.income*h.propensity+h.cash*0.015));
      const imp=pay(h,world,budget*p.importShare/100,'import');imports+=imp;
      consumption+=imp+buy(h,budget-imp,'consumption');
    }
    for(const a of [...firms,gov]){
      const due=Math.round(a.debt*p.interest/1200);
      const paid=pay(a,bank,due,'interest');interestPaid+=paid;
      // Unpaid interest is capitalized, with a matching lender asset.
      const accrued=due-paid;a.debt+=accrued;bank.loans+=accrued;
      if(a.kind!=='government'){
        a.cost+=due;
        const profit=Math.max(0,a.revenue-a.cost);tax+=pay(a,gov,profit*(a.kind==='energy'?p.energyTax:p.profitTax)/100,'profitTax');
      }
      const reserve=a.kind==='government'?cents(p.spending+p.transfer*p.households):a.employees*a.wage*2;
      const repay=pay(a,bank,Math.min(a.debt,Math.max(0,a.cash-reserve)*0.1),'principal');
      a.debt-=repay;bank.loans-=repay;loanRepayments+=repay;
    }
    for(const f of domestic){
      const utilization=f.capacity?f.sold/f.capacity:0;
      f.expected=0.7*f.expected+0.3*(f.sold+(utilization>0.95?f.productivity:0));
      f.price=Math.round(clamp(f.price*(utilization>0.95?1.008:utilization<0.6?0.995:1),60000,250000));
    }
    const production=sum(firms.map(f=>f.revenue)),gdp=consumption+purchases+exports-imports;
    const cashError=sum(agents.map(a=>a.cash))-initialCash,loanError=bank.loans-sum(agents.map(a=>a.debt));
    if(cashError||loanError||production!==gdp||agents.some(a=>a.cash<0||!Number.isSafeInteger(a.cash)||!Number.isSafeInteger(a.debt)))throw Error(`Accounting invariant failed at month ${month}`);
    const balances=ledger==='all'?Object.fromEntries(agents.map(a=>[a.id,a.cash])):null;
    const row={month,gdp:gdp/100,realOutput:(domesticUnits+energyUnits)*1000,consumption:consumption/100,governmentPurchases:purchases/100,exports:exports/100,imports:imports/100,unemployment:100*(p.households-cursor)/p.households,priceIndex:sum(domestic.map(f=>f.price))/domestic.length/1000,governmentDebt:gov.debt/100,householdCash:sum(households.map(h=>h.cash))/100,taxes:tax/100,wages:wages/100,interest:interestPaid/100,unmetDemand:unmet/100,cashError,loanError,gdpError:production-gdp,flows:{...flows}};
    if(ledger==='all'){row.opening=opening;row.balances=balances;}
    rows.push(row);return row;
  }
  function snapshot(){return structuredClone({schema:1,version:VERSION,dataVersion:'synthetic-v3',parameters:p,month,rngState:rng.state(),initialCash,agents,rows,loanOriginations,loanRepayments,transactionCount});}
  function result(){return {version:VERSION,parameters:p,units:'Illustrative TT-dollar amounts for 10,000 model households; not national totals. Ledger in integer cents.',rows,agents,ledger:entries,lastOpening,audit:{cashError:0,loanError:0,gdpError:0,monthsChecked:month,transactions:transactionCount,retainedTransactions:entries.length,loanOriginations,loanRepayments}};}
  return {step,snapshot,result,get month(){return month;},get done(){return month>=p.months;}};
}
export function simulate(input={},options={}){const sim=createSimulation(input,options);while(!sim.done)sim.step();return sim.result();}
export function validateCheckpoint(c){
  if(c?.version==='0.2.0')return legacy.validateCheckpoint(c);
  if(!c||c.schema!==1||c.version!==VERSION||c.dataVersion!=='synthetic-v3')throw Error('Unsupported checkpoint model/data version');
  const p=config(c.parameters),count=3+p.households+Math.round(p.households/20);
  if(!Number.isInteger(c.month)||c.month<0||c.month>p.months||!Number.isInteger(c.rngState)||c.rngState<0||c.rngState>4294967295)throw Error('Invalid checkpoint clock or RNG');
  if(!Array.isArray(c.agents)||c.agents.length!==count||!Array.isArray(c.rows)||c.rows.length!==c.month)throw Error('Invalid checkpoint shape');
  const ids=new Set();for(const a of c.agents){if(typeof a.id!=='string'||ids.has(a.id)||!['bank','government','external','household','energy','domestic'].includes(a.kind))throw Error('Invalid checkpoint agent');ids.add(a.id);for(const k of ['cash','debt'])if(!Number.isSafeInteger(a[k])||a[k]<0)throw Error('Invalid checkpoint balance');for(const [k,v] of Object.entries(a))if(typeof v==='number'&&!Number.isFinite(v))throw Error('Non-finite agent state');}
  if(c.agents[0].id!=='bank'||c.agents[1].id!=='government'||c.agents[2].id!=='external'||c.agents.filter(a=>a.kind==='household').length!==p.households)throw Error('Invalid checkpoint agent ordering');
  for(let i=0;i<p.households;i++){const h=c.agents[3+i];if(h.id!=='H'+(i+1)||h.kind!=='household'||!Number.isFinite(h.propensity)||h.propensity<0.65||h.propensity>0.9)throw Error('Invalid household state');}
  for(let i=3+p.households;i<count;i++){const f=c.agents[i],index=i-3-p.households,kind=index<Math.round(Math.round(p.households/20)/6)?'energy':'domestic';if(f.id!=='F'+(index+1)||f.kind!==kind||!Number.isFinite(f.expected)||f.expected<0||!Number.isSafeInteger(f.price)||f.price<=0||!Number.isSafeInteger(f.wage)||f.wage<=0||!Number.isFinite(f.productivity)||!(f.productivity>0))throw Error('Invalid firm state');}
  for(let i=0;i<3;i++)if(c.agents[i].kind!==['bank','government','external'][i])throw Error('Invalid institutional agent');
  if(!Number.isSafeInteger(c.initialCash)||sum(c.agents.map(a=>a.cash))!==c.initialCash||c.agents[0].loans!==sum(c.agents.map(a=>a.debt)))throw Error('Checkpoint accounting mismatch');
  for(const k of ['loanOriginations','loanRepayments','transactionCount'])if(!Number.isSafeInteger(c[k])||c[k]<0)throw Error('Invalid audit totals');
  for(let i=0;i<c.rows.length;i++){const r=c.rows[i];if(r.month!==i+1||r.cashError!==0||r.loanError!==0||r.gdpError!==0)throw Error('Invalid checkpoint result history');for(const k of ['gdp','realOutput','consumption','governmentPurchases','exports','imports','unemployment','priceIndex','governmentDebt','householdCash','taxes','wages','interest','unmetDemand'])if(!Number.isFinite(r[k])||r[k]<0)throw Error('Invalid checkpoint result value');if(r.unemployment>100||!r.flows||Object.values(r.flows).some(x=>!Number.isSafeInteger(x)||x<0))throw Error('Invalid checkpoint flow history');}
  return true;
}

export function csv(rows){const keys=Object.keys(rows[0]||{}).filter(k=>typeof rows[0][k]==='number');return [keys.join(','),...rows.map(r=>keys.map(k=>r[k]).join(','))].join('\n');}
export function compare(input,seeds=[11,29,47,71,97]){
  const p=config(input);
  const samples=seeds.map(seed=>{const base=simulate({...DEFAULTS,households:p.households,months:p.months,seed}).rows;const scenario=simulate({...p,seed}).rows;const total=r=>sum(r.map(x=>x.gdp));return {seed,gdpDifference:total(scenario)-total(base),gdpPercent:100*(total(scenario)/total(base)-1),unemploymentDifference:scenario.at(-1).unemployment-base.at(-1).unemployment};});
  const xs=samples.map(s=>s.gdpPercent);return {samples,mean:sum(xs)/xs.length,min:Math.min(...xs),max:Math.max(...xs),note:'Paired seed sensitivity range, not a confidence interval or real-world forecast.'};
}
