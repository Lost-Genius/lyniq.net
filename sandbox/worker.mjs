import {createSimulation,compare} from './engine.mjs';
let scenario,baseline,id,runId,status='idle',timer,delay=25,started=0,waiting=false;
const post=data=>self.postMessage({id,runId,...data});
function save(next){clearTimeout(timer);status=next;waiting=true;post({status,checkpoint:{schema:1,runId,status,scenario:scenario.snapshot(),baseline:baseline.snapshot()},result:scenario.month?{scenario:scenario.result(),baseline:baseline.result()}:null});}
function tick(){if(status!=='running'||waiting)return;try{scenario.step();baseline.step();post({progress:scenario.month,status});if(scenario.done)save('complete');else if(performance.now()-started>20000)save('paused');else if(scenario.month%12===0)save('running');else timer=setTimeout(tick,delay);}catch(e){status='error';post({error:e.message,status});}}
self.onmessage=({data})=>{try{
  if(data.kind==='run'||data.kind==='restore'){clearTimeout(timer);id=data.id;runId=data.runId;delay=data.delay??25;waiting=false;
    if(data.kind==='restore'){scenario=createSimulation({}, {ledger:true,checkpoint:data.checkpoint.scenario});baseline=createSimulation({}, {checkpoint:data.checkpoint.baseline});save(scenario.done?'complete':'paused');}
    else{scenario=createSimulation(data.parameters,{ledger:true});baseline=createSimulation({households:data.parameters.households,seed:data.parameters.seed,months:data.parameters.months});started=performance.now();status='running';save('running');}
  }else if(data.id===id){
    if(data.kind==='saved'){waiting=false;if(status==='running'){clearTimeout(timer);timer=setTimeout(tick,delay);}}
    if(data.kind==='storage-error'){status='paused';waiting=false;post({status,error:'Checkpoint could not be saved. Execution paused; export a checkpoint before closing.'});}
    if(data.kind==='pause'||data.kind==='stop')save(data.kind==='stop'?'stopped':'paused');
    if(data.kind==='resume'&&scenario&&!scenario.done){waiting=false;status='running';started=performance.now();clearTimeout(timer);timer=setTimeout(tick,delay);post({status});}
    if(data.kind==='speed')delay=data.delay;
    if(data.kind==='export')save(status==='running'?'paused':status);
    if(data.kind==='ensemble'){post({result:compare(data.parameters),status});}
  }
}catch(e){clearTimeout(timer);status='error';scenario=null;baseline=null;post({error:e.message,status});}};
