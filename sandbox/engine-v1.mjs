export const VERSION = '0.1.0';
export const DEFAULTS = Object.freeze({seed:2026,months:120,incomeTax:20,profitTax:25,transfer:120,spending:18000,energyShock:0,shockMonth:25,importShare:30,interest:5,productivity:1});
export const LIMITS = {seed:[1,4294967295],months:[12,600],incomeTax:[0,60],profitTax:[0,60],transfer:[0,1000],spending:[0,80000],energyShock:[-100,100],shockMonth:[1,600],importShare:[0,80],interest:[0,25],productivity:[0.5,2]};
export function config(input={}) {
  const p={...DEFAULTS,...input};
  for(const [k,[lo,hi]] of Object.entries(LIMITS)) if(typeof p[k]!=='number'||!Number.isFinite(p[k])||p[k]<lo||p[k]>hi) throw Error(`Invalid ${k}: expected ${lo}–${hi}`);
  for(const k of ['seed','months','shockMonth']) if(!Number.isInteger(p[k])) throw Error(`${k} must be an integer`);
  return Object.fromEntries(Object.keys(DEFAULTS).map(k=>[k,p[k]]));
}
function random(seed){return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
const sum=a=>a.reduce((x,y)=>x+y,0);
const cents=x=>Math.max(0,Math.round(x*100));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function simulate(input={}, {ledger=false}={}) {
  const p=config(input),rng=random(p.seed),agents=[],entries=[],rows=[];
  const make=(id,kind,cash,extra={})=>{const a={id,kind,cash:cents(cash),debt:0,...extra};agents.push(a);return a;};
  const bank=make('bank','bank',2000000,{loans:0}),gov=make('government','government',300000),world=make('external','external',1000000000);
  const households=Array.from({length:240},(_,i)=>make(`H${i+1}`,'household',2000+rng()*4000,{propensity:0.65+rng()*0.25,employer:null}));
  const firms=Array.from({length:12},(_,i)=>make(`F${i+1}`,i<2?'energy':'domestic',90000,{price:10000,wage:85000,productivity:i<2?20:13,expected:220,sold:0,employees:0}));
  const domestic=firms.filter(f=>f.kind==='domestic');
  const initial=agents.map(a=>({...a})),initialCash=sum(agents.map(a=>a.cash));
  let month=0,flows={},loanOriginations=0,loanRepayments=0;
  function pay(from,to,amount,type){
    if(!Number.isFinite(amount)||amount<0)throw Error('Invalid transaction');
    const n=Math.min(from.cash,Math.round(amount));
    if(!Number.isSafeInteger(n))throw Error('Unsafe monetary amount');
    from.cash-=n;to.cash+=n;flows[type]=(flows[type]||0)+n;
    if(ledger&&n)entries.push({month,from:from.id,to:to.id,type,cents:n});
    return n;
  }
  function borrow(a,needed,limit){
    const n=pay(bank,a,Math.max(0,Math.min(needed,limit-a.debt,bank.cash*0.1)),'loan');
    a.debt+=n;bank.loans+=n;loanOriginations+=n;
  }
  for(month=1;month<=p.months;month++){
    flows={}; let wages=0,interestPaid=0,tax=0,exports=0,imports=0,consumption=0,purchases=0,domesticUnits=0,energyUnits=0,unmet=0;
    const opening=Object.fromEntries(agents.map(a=>[a.id,a.cash]));
    households.forEach(h=>{h.employer=null;h.income=0;});
    // Fixed draw count preserves comparable random streams across policies.
    const ordering=households.map(h=>({h,key:rng()})).sort((a,b)=>a.key-b.key).map(x=>x.h);
    let cursor=0;
    const energyPrice=10000*(month>=p.shockMonth?1+p.energyShock/100:1)*(0.97+rng()*0.06);
    for(const f of firms){
      f.revenue=0;f.cost=0;f.sold=0;
      const prod=f.productivity*p.productivity;
      const desired=f.kind==='energy'?Math.floor(16*clamp(energyPrice/10000,0,1.5)):clamp(Math.ceil(f.expected/prod),1,30);
      borrow(f,Math.max(0,desired*f.wage-f.cash),cents(150000));
      const count=Math.min(desired,Math.floor(f.cash/f.wage),households.length-cursor);
      f.employees=count;f.capacity=count*prod;
      for(let j=0;j<count;j++){
        const h=ordering[cursor++];h.employer=f.id;
        const gross=pay(f,h,f.wage,'wage');f.cost+=gross;wages+=gross;
        const paid=pay(h,gov,gross*p.incomeTax/100,'incomeTax');tax+=paid;h.income=gross-paid;
      }
      if(f.kind==='energy'){
        const revenue=pay(world,f,f.capacity*energyPrice,'export');exports+=revenue;f.revenue+=revenue;energyUnits+=energyPrice?revenue/energyPrice:0;
      }
    }
    const planned=cents(p.transfer*households.length+p.spending)+gov.debt*p.interest/1200;
    borrow(gov,Math.max(0,planned-gov.cash),cents(3000000));
    // Equal rationing of transfers if the fiscal credit ceiling binds.
    const benefit=Math.min(cents(p.transfer),Math.floor(gov.cash/households.length));
    households.forEach(h=>{h.income+=pay(gov,h,benefit,'transfer');});
    function buy(buyer,budget,type){
      let remaining=Math.min(budget,buyer.cash),spent=0;
      // Price competition with a deterministic rotating tie-break.
      const sellers=[...domestic].sort((a,b)=>a.price-b.price||((Number(a.id.slice(1))+month)%12)-((Number(b.id.slice(1))+month)%12));
      for(const f of sellers){
        const n=Math.min(remaining,Math.floor(Math.max(0,f.capacity-f.sold)*f.price));
        const paid=pay(buyer,f,n,type);f.sold+=paid/f.price;f.revenue+=paid;domesticUnits+=paid/f.price;spent+=paid;remaining-=paid;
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
        const profit=Math.max(0,a.revenue-a.cost);tax+=pay(a,gov,profit*p.profitTax/100,'profitTax');
      }
      const reserve=a.kind==='government'?cents(p.spending+p.transfer*240):a.employees*a.wage*2;
      const repay=pay(a,bank,Math.min(a.debt,Math.max(0,a.cash-reserve)*0.1),'principal');
      a.debt-=repay;bank.loans-=repay;loanRepayments+=repay;
    }
    for(const f of domestic){
      const utilization=f.capacity?f.sold/f.capacity:0;
      f.expected=0.7*f.expected+0.3*(f.sold+(utilization>0.95?f.productivity:0));
      f.price=Math.round(clamp(f.price*(utilization>0.95?1.008:utilization<0.6?0.995:1),6000,25000));
    }
    const production=sum(firms.map(f=>f.revenue)),gdp=consumption+purchases+exports-imports;
    const cashError=sum(agents.map(a=>a.cash))-initialCash,loanError=bank.loans-sum(agents.map(a=>a.debt));
    if(cashError||loanError||production!==gdp||agents.some(a=>a.cash<0||!Number.isSafeInteger(a.cash)||!Number.isSafeInteger(a.debt)))throw Error(`Accounting invariant failed at month ${month}`);
    const balances=Object.fromEntries(agents.map(a=>[a.id,a.cash]));
    const row={month,gdp:gdp/100,realOutput:(domesticUnits+energyUnits)*100,consumption:consumption/100,governmentPurchases:purchases/100,exports:exports/100,imports:imports/100,unemployment:100*(240-cursor)/240,priceIndex:sum(domestic.map(f=>f.price))/domestic.length/100,governmentDebt:gov.debt/100,householdCash:sum(households.map(h=>h.cash))/100,taxes:tax/100,wages:wages/100,interest:interestPaid/100,unmetDemand:unmet/100,cashError,loanError,gdpError:production-gdp,flows:{...flows}};
    if(ledger){row.opening=opening;row.balances=balances;}
    rows.push(row);
  }
  return {version:VERSION,parameters:p,units:'Synthetic miniature economy dollars; cash ledger in integer cents. Not national TT$ totals.',rows,agents,initial,ledger:entries,audit:{cashError:0,loanError:0,gdpError:0,monthsChecked:p.months,transactions:entries.length,loanOriginations,loanRepayments}};
}
export function csv(rows){const keys=Object.keys(rows[0]||{}).filter(k=>typeof rows[0][k]==='number');return [keys.join(','),...rows.map(r=>keys.map(k=>r[k]).join(','))].join('\n');}
export function compare(input,seeds=[11,29,47,71,97]){
  const p=config(input);
  const samples=seeds.map(seed=>{const base=simulate({...DEFAULTS,months:p.months,seed}).rows;const scenario=simulate({...p,seed}).rows;const total=r=>sum(r.map(x=>x.gdp));return {seed,gdpDifference:total(scenario)-total(base),gdpPercent:100*(total(scenario)/total(base)-1),unemploymentDifference:scenario.at(-1).unemployment-base.at(-1).unemployment};});
  const xs=samples.map(s=>s.gdpPercent);return {samples,mean:sum(xs)/xs.length,min:Math.min(...xs),max:Math.max(...xs),note:'Paired seed sensitivity range, not a confidence interval or real-world forecast.'};
}
